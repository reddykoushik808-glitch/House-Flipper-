import { BadRequestException, Injectable } from "@nestjs/common";
import { execSync } from "child_process";
import * as path from "path";
import type { PlanOption, PlanResponse, PlotGeometry, Requirements, Room } from "../../shared/planning.types";
import { GeometryService } from "../geometry/geometry.service";
import { RequirementService } from "../requirements/requirement.service";
import { VastuService } from "../vastu/vastu.service";

type GridCell = { col: number; row: number };

@Injectable()
export class LayoutService {
  constructor(
    private readonly geometry: GeometryService,
    private readonly requirements: RequirementService,
    private readonly vastu: VastuService
  ) {}

  generate(plot: PlotGeometry, requirements: Requirements): PlanResponse {
    if (!this.geometry.validateBoundary(plot)) {
      throw new BadRequestException("Plot boundary is too small or incomplete.");
    }

    try {
      const allSpecs = this.requirements.toRooms(requirements);
      const scriptPath = path.join(__dirname, "layout_generator.py");
      const inputData = { plot, requirements, rooms: allSpecs };
      
      const result = execSync(`python "${scriptPath}"`, {
        input: JSON.stringify(inputData),
        encoding: "utf8",
        maxBuffer: 10 * 1024 * 1024
      });
      return JSON.parse(result) as PlanResponse;
    } catch (error) {
      return {
        planA: this.makePlan("planA", 0, plot, requirements),
        planB: this.makePlan("planB", 1, plot, requirements),
        planC: this.makePlan("planC", 2, plot, requirements),
        planD: this.makePlan("planD", 3, plot, requirements)
      };
    }
  }

  private makePlan(id: PlanOption["id"], variant: number, plot: PlotGeometry, requirements: Requirements): PlanOption {
    const allSpecs = this.requirements.toRooms(requirements);

    // Compute buildable envelope from plot boundaries and setbacks
    const box = this.getBuildableBox(plot);

    // Grid column and row ratios for the 4 plan options
    const ratiosList: Array<{ w: [number, number, number]; h: [number, number, number] }> = [
      { w: [0.35, 0.35, 0.30], h: [0.30, 0.40, 0.30] }, // Plan A (Vastu focus)
      { w: [0.32, 0.36, 0.32], h: [0.32, 0.36, 0.32] }, // Plan B (Compact)
      { w: [0.30, 0.40, 0.30], h: [0.25, 0.50, 0.25] }, // Plan C (Luxury / Large Living)
      { w: [0.35, 0.30, 0.35], h: [0.35, 0.30, 0.35] }  // Plan D (Alternative)
    ];
    const ratios = ratiosList[variant] ?? { w: [0.33, 0.34, 0.33], h: [0.33, 0.34, 0.33] };

    // Calculate grid partition coordinates
    const colX = [
      box.minX,
      box.minX + Math.round(box.width * ratios.w[0]),
      box.minX + Math.round(box.width * (ratios.w[0] + ratios.w[1])),
      box.maxX
    ];
    const rowY = [
      box.minY,
      box.minY + Math.round(box.height * ratios.h[0]),
      box.minY + Math.round(box.height * (ratios.h[0] + ratios.h[1])),
      box.maxY
    ];

    const floors = Array.from(new Set(allSpecs.map(r => r.floor)));
    const rooms: Room[] = [];

    // Lay out rooms floor by floor
    floors.forEach(floor => {
      const floorSpecs = allSpecs.filter(r => r.floor === floor);
      if (floorSpecs.length === 0) return;

      // Initialize grid allocations
      const grid: Array<[string | null, string | null, string | null]> = [
        [null, null, null],
        [null, null, null],
        [null, null, null]
      ];

      const roomRanges = new Map<string, { startCol: number; endCol: number; startRow: number; endRow: number }>();

      // Priority ordering for room placement
      const sortedSpecs = [...floorSpecs].sort((a, b) => {
        const priority = (name: string) => {
          if (name.includes("Living")) return 1;
          if (name.includes("Parking")) return 2;
          if (name.includes("Kitchen")) return 3;
          if (name.includes("Bed Room")) return 4;
          return 5;
        };
        return priority(a.name) - priority(b.name);
      });

      // Place each room in its best available grid cell
      sortedSpecs.forEach((spec, idx) => {
        const roomId = `${id}-${floor.replace(/\s+/g, "")}-${idx}`;
        const pref = this.getPreferredCell(spec.name, variant, plot.facing);

        // Find a free cell starting at the preferred cell
        let col = pref.col;
        let row = pref.row;

        const cellVal = grid[col] ? grid[col]![row] : null;
        if (cellVal !== null) {
          // Look at neighbors
          const neighbors = [
            { c: col - 1, r: row }, { c: col + 1, r: row },
            { c: col, r: row - 1 }, { c: col, r: row + 1 },
            { c: col - 1, r: row - 1 }, { c: col + 1, r: row - 1 },
            { c: col - 1, r: row + 1 }, { c: col + 1, r: row + 1 }
          ];
          let found = false;
          for (const n of neighbors) {
            if (n.c >= 0 && n.c < 3 && n.r >= 0 && n.r < 3 && grid[n.c]![n.r] === null) {
              col = n.c;
              row = n.r;
              found = true;
              break;
            }
          }

          if (!found) {
            // Find any empty cell
            for (let c = 0; c < 3; c++) {
              for (let r = 0; r < 3; r++) {
                if (grid[c]![r] === null) {
                  col = c;
                  row = r;
                  found = true;
                  break;
                }
              }
              if (found) break;
            }
          }
        }

        // Assign to grid cell
        grid[col]![row] = roomId;
        roomRanges.set(roomId, { startCol: col, endCol: col, startRow: row, endRow: row });
      });

      // Grow rooms to absorb adjacent empty grid cells to prevent dead space
      for (let step = 0; step < 4; step++) {
        for (let c = 0; c < 3; c++) {
          for (let r = 0; r < 3; r++) {
            if (grid[c]![r] === null) {
              // Try to find a neighbor room to grow
              for (const [rId, range] of roomRanges.entries()) {
                // Grow right
                if (range.endCol === c - 1 && range.startRow <= r && range.endRow >= r) {
                  let clear = true;
                  for (let checkR = range.startRow; checkR <= range.endRow; checkR++) {
                    if (grid[c]![checkR] !== null && grid[c]![checkR] !== rId) clear = false;
                  }
                  if (clear) {
                    for (let checkR = range.startRow; checkR <= range.endRow; checkR++) {
                      grid[c]![checkR] = rId;
                    }
                    range.endCol = c;
                    break;
                  }
                }
                // Grow left
                if (range.startCol === c + 1 && range.startRow <= r && range.endRow >= r) {
                  let clear = true;
                  for (let checkR = range.startRow; checkR <= range.endRow; checkR++) {
                    if (grid[c]![checkR] !== null && grid[c]![checkR] !== rId) clear = false;
                  }
                  if (clear) {
                    for (let checkR = range.startRow; checkR <= range.endRow; checkR++) {
                      grid[c]![checkR] = rId;
                    }
                    range.startCol = c;
                    break;
                  }
                }
                // Grow down
                if (range.endRow === r - 1 && range.startCol <= c && range.endCol >= c) {
                  let clear = true;
                  for (let checkC = range.startCol; checkC <= range.endCol; checkC++) {
                    if (grid[checkC]![r] !== null && grid[checkC]![r] !== rId) clear = false;
                  }
                  if (clear) {
                    for (let checkC = range.startCol; checkC <= range.endCol; checkC++) {
                      grid[checkC]![r] = rId;
                    }
                    range.endRow = r;
                    break;
                  }
                }
                // Grow up
                if (range.startRow === r + 1 && range.startCol <= c && range.endCol >= c) {
                  let clear = true;
                  for (let checkC = range.startCol; checkC <= range.endCol; checkC++) {
                    if (grid[checkC]![r] !== null && grid[checkC]![r] !== rId) clear = false;
                  }
                  if (clear) {
                    for (let checkC = range.startCol; checkC <= range.endCol; checkC++) {
                      grid[checkC]![r] = rId;
                    }
                    range.startRow = r;
                    break;
                  }
                }
              }
            }
          }
        }
      }

      // Map room ranges to final layout coordinates and dynamic labels
      roomRanges.forEach((range, rId) => {
        const spec = sortedSpecs.find((_, idx) => `${id}-${floor.replace(/\s+/g, "")}-${idx}` === rId);
        if (!spec) return;

        const x = colX[range.startCol]!;
        const y = rowY[range.startRow]!;
        const width = colX[range.endCol + 1]! - x;
        const height = rowY[range.endRow + 1]! - y;

        // Convert dimensions to feet (10 pixels = 1 foot)
        const wFt = Math.round(width / 10);
        const hFt = Math.round(height / 10);

        rooms.push({
          id: rId,
          name: spec.name,
          label: `${wFt}'0" x ${hFt}'0"`,
          floor: floor as Room["floor"],
          x,
          y,
          width,
          height
        });
      });
    });

    const ground = Math.round(box.width * box.height * 0.01 * (0.8 + variant * 0.015));
    const first = requirements.floors === "Ground" ? 0 : Math.round(box.width * box.height * 0.01 * (0.72 + variant * 0.02));
    const second = requirements.floors === "G+2" ? Math.round(box.width * box.height * 0.01 * 0.58) : undefined;

    return {
      id,
      name: `Plan ${String.fromCharCode(65 + variant)}`,
      plotArea: plot.area,
      builtUpArea: { ground, first, second, total: ground + first + (second ?? 0) },
      rooms,
      features: [`${requirements.bedrooms} Bedrooms`, `${requirements.bathrooms} Bathrooms`, ...requirements.extras],
      vastu: this.vastu.score(plot, requirements, variant)
    };
  }

  private getBuildableBox(plot: PlotGeometry) {
    const minX = Math.min(...plot.points.map(p => p.x));
    const maxX = Math.max(...plot.points.map(p => p.x));
    const minY = Math.min(...plot.points.map(p => p.y));
    const maxY = Math.max(...plot.points.map(p => p.y));

    const leftSetback = plot.setbacks.left * 10;
    const rightSetback = plot.setbacks.right * 10;
    const frontSetback = plot.setbacks.front * 10;
    const backSetback = plot.setbacks.back * 10;

    let allowedMinX = minX;
    let allowedMaxX = maxX;
    let allowedMinY = minY;
    let allowedMaxY = maxY;

    if (plot.facing === "North") {
      allowedMinY += frontSetback;
      allowedMaxY -= backSetback;
      allowedMinX += leftSetback;
      allowedMaxX -= rightSetback;
    } else if (plot.facing === "South") {
      allowedMinY += backSetback;
      allowedMaxY -= frontSetback;
      allowedMinX += leftSetback;
      allowedMaxX -= rightSetback;
    } else if (plot.facing === "East") {
      allowedMinX += backSetback;
      allowedMaxX -= frontSetback;
      allowedMinY += leftSetback;
      allowedMaxY -= rightSetback;
    } else if (plot.facing === "West") {
      allowedMinX += frontSetback;
      allowedMaxX -= backSetback;
      allowedMinY += leftSetback;
      allowedMaxY -= rightSetback;
    }

    // Fallback safeguard to maintain minimum buildable envelope
    if (allowedMaxX - allowedMinX < 120) {
      allowedMinX = minX + 20;
      allowedMaxX = maxX - 20;
    }
    if (allowedMaxY - allowedMinY < 120) {
      allowedMinY = minY + 20;
      allowedMaxY = maxY - 20;
    }

    return {
      minX: allowedMinX,
      maxX: allowedMaxX,
      minY: allowedMinY,
      maxY: allowedMaxY,
      width: allowedMaxX - allowedMinX,
      height: allowedMaxY - allowedMinY
    };
  }

  private getPreferredCell(roomName: string, variant: number, facing: string): GridCell {
    let col = 1;
    let row = 1;

    if (roomName.includes("Kitchen")) {
      if (variant === 0 || variant === 2) {
        col = 2; row = 2; // South-East (ideal Vastu)
      } else if (variant === 1) {
        col = 2; row = 0; // North-East
      } else {
        col = 0; row = 2; // South-West
      }
    } else if (roomName.includes("Pooja")) {
      if (variant === 0 || variant === 2) {
        col = 2; row = 0; // North-East (ideal Vastu)
      } else if (variant === 1) {
        col = 1; row = 0; // North
      } else {
        col = 0; row = 0; // North-West
      }
    } else if (roomName.includes("Bed Room 1")) {
      if (variant === 0 || variant === 2) {
        col = 0; row = 2; // South-West (ideal Vastu Master Bed)
      } else if (variant === 1) {
        col = 0; row = 0; // North-West
      } else {
        col = 2; row = 2; // South-East
      }
    } else if (roomName.includes("Bed Room 2")) {
      if (variant === 0 || variant === 2) {
        col = 0; row = 0; // North-West (ideal Vastu Guest Bed)
      } else if (variant === 1) {
        col = 2; row = 2; // South-East
      } else {
        col = 2; row = 0; // North-East
      }
    } else if (roomName.includes("Bed Room 3")) {
      col = 2; row = 0; // North-East
    } else if (roomName.includes("Bed Room 4")) {
      col = 0; row = 0; // North-West
    } else if (roomName.includes("Toilet 1")) {
      col = 0; row = 1; // West
    } else if (roomName.includes("Toilet 2")) {
      col = 0; row = 0; // North-West
    } else if (roomName.includes("Toilet 3")) {
      col = 2; row = 1; // East
    } else if (roomName.includes("Toilet")) {
      col = 0; row = 1; // West
    } else if (roomName.includes("Parking")) {
      // Front entrance depending on facing
      if (facing === "North") { col = 0; row = 0; }
      else if (facing === "South") { col = 0; row = 2; }
      else if (facing === "East") { col = 2; row = 0; }
      else { col = 0; row = 0; }
    } else if (roomName.includes("Balcony")) {
      col = 2; row = 0; // North-East
    } else if (roomName.includes("Home Office")) {
      col = 2; row = 1; // East
    } else if (roomName.includes("Store Room")) {
      col = 0; row = 1; // West
    } else if (roomName.includes("Staircase")) {
      col = 0; row = 0; // NW
    } else if (roomName.includes("Dining Area")) {
      col = 1; row = 2; // South
    } else if (roomName.includes("Living")) {
      col = 1; row = 1; // Center
    }

    return { col, row };
  }
}
