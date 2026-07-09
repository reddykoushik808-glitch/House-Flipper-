import { Injectable } from "@nestjs/common";
import type { Requirements, Room } from "../../shared/planning.types";

@Injectable()
export class RequirementService {
  toRooms(requirements: Requirements): Array<Pick<Room, "name" | "label" | "floor">> {
    const floorMode = requirements.floors; // "Ground" | "G+1" | "G+2"
    const rooms: Array<Pick<Room, "name" | "label" | "floor">> = [
      { name: "Living Hall", label: "16'0\" x 14'0\"", floor: "Ground Floor" }
    ];

    // Add Kitchen (always on Ground Floor)
    rooms.push({ name: "Kitchen", label: "10'0\" x 10'0\"", floor: "Ground Floor" });

    // Distribute Bedrooms
    for (let index = 0; index < requirements.bedrooms; index += 1) {
      let floor: Room["floor"] = "Ground Floor";
      if (floorMode === "G+1") {
        floor = index === 0 ? "Ground Floor" : "First Floor";
      } else if (floorMode === "G+2") {
        if (index === 0) floor = "Ground Floor";
        else if (index === 1) floor = "First Floor";
        else floor = "Second Floor";
      }
      rooms.push({ name: `Bed Room ${index + 1}`, label: "12'0\" x 12'0\"", floor });
    }

    // Distribute Bathrooms (Toilets)
    for (let index = 0; index < requirements.bathrooms; index += 1) {
      let floor: Room["floor"] = "Ground Floor";
      if (floorMode === "G+1") {
        floor = index === 0 ? "Ground Floor" : "First Floor";
      } else if (floorMode === "G+2") {
        if (index === 0) floor = "Ground Floor";
        else if (index === 1) floor = "First Floor";
        else floor = "Second Floor";
      }
      rooms.push({ name: `Toilet ${index + 1}`, label: "7'0\" x 5'0\"", floor });
    }

    // Extras
    if (requirements.extras.includes("Parking")) {
      rooms.push({ name: "Parking", label: "10'0\" x 15'0\"", floor: "Ground Floor" });
    }
    if (requirements.extras.includes("Pooja Room")) {
      rooms.push({ name: "Pooja", label: "5'0\" x 6'0\"", floor: "Ground Floor" });
    }
    if (requirements.extras.includes("Balcony") && floorMode !== "Ground") {
      rooms.push({ name: "Balcony", label: "10'0\" x 4'0\"", floor: "First Floor" });
    }
    if (requirements.extras.includes("Home Office")) {
      let floor: Room["floor"] = "Ground Floor";
      if (floorMode === "G+1" || floorMode === "G+2") floor = "First Floor";
      rooms.push({ name: "Home Office", label: "10'0\" x 10'0\"", floor });
    }
    if (requirements.extras.includes("Store Room")) {
      rooms.push({ name: "Store Room", label: "8'0\" x 6'0\"", floor: "Ground Floor" });
    }
    if (requirements.extras.includes("Dining Area")) {
      rooms.push({ name: "Dining Area", label: "10'0\" x 10'0\"", floor: "Ground Floor" });
    }

    // Add Staircase if multi-floor
    if (floorMode !== "Ground") {
      rooms.push({ name: "Staircase", label: "8'0\" x 12'0\"", floor: "Ground Floor" });
      rooms.push({ name: "Staircase", label: "8'0\" x 12'0\"", floor: "First Floor" });
      if (floorMode === "G+2") {
        rooms.push({ name: "Staircase", label: "8'0\" x 12'0\"", floor: "Second Floor" });
      }
    }

    return rooms;
  }
}
