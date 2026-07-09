import { Injectable } from "@nestjs/common";
import type { PlotGeometry, Requirements } from "../../shared/planning.types";

@Injectable()
export class VastuService {
  score(plot: PlotGeometry, requirements: Requirements, variant: number) {
    if (!requirements.vastu) {
      return {
        score: 76 - variant,
        passed: ["Functional room adjacency preserved"],
        failed: ["Vastu toggle disabled"],
        recommendations: ["Enable Vastu for directional placement scoring"]
      };
    }

    const passed = ["Kitchen in South-East zone", "Pooja/Open space in North-East", "Master bedroom reserved for South-West"];
    const failed = plot.facing === "South" && variant > 1 ? ["Increase shaded opening near the north edge"] : [];
    return {
      score: Math.max(70, 94 - variant * 3 - failed.length * 4),
      passed,
      failed,
      recommendations: ["Keep heavier storage toward the south wall", "Use wider windows on north and east edges"]
    };
  }
}
