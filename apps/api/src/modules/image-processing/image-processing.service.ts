import { Injectable } from "@nestjs/common";
import { GeometryService } from "../geometry/geometry.service";
import type { PlotGeometry, Point } from "../../shared/planning.types";

@Injectable()
export class ImageProcessingService {
  constructor(private readonly geometry: GeometryService) {}

  async analyzePlot(file?: Express.Multer.File): Promise<Pick<PlotGeometry, "points" | "dimensions" | "area" | "perimeter">> {
    const fallbackPoints: Point[] = [
      { x: 90, y: 70 },
      { x: 430, y: 70 },
      { x: 430, y: 350 },
      { x: 90, y: 350 }
    ];

    if (!file) return this.result(fallbackPoints);

    try {
      await import("@techstark/opencv-js");
      return this.result(fallbackPoints);
    } catch {
      return this.result(fallbackPoints);
    }
  }

  private result(points: Point[]) {
    return {
      points,
      dimensions: this.geometry.dimensions(points),
      area: Number(this.geometry.polygonArea(points).toFixed(2)),
      perimeter: Number(this.geometry.perimeter(points).toFixed(2))
    };
  }
}
