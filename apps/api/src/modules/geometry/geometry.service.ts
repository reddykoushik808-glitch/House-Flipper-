import { Injectable } from "@nestjs/common";
import type { PlotGeometry, Point } from "../../shared/planning.types";

@Injectable()
export class GeometryService {
  polygonArea(points: Point[]) {
    const raw = points.reduce((sum, point, index) => {
      const next = points[(index + 1) % points.length] ?? point;
      return sum + point.x * next.y - next.x * point.y;
    }, 0);
    return Math.abs(raw / 2) / 100;
  }

  perimeter(points: Point[]) {
    return points.reduce((sum, point, index) => {
      const next = points[(index + 1) % points.length] ?? point;
      return sum + Math.hypot(point.x - next.x, point.y - next.y) / 10;
    }, 0);
  }

  validateBoundary(plot: PlotGeometry) {
    if (plot.points.length < 4) return false;
    if (this.polygonArea(plot.points) < 100) return false;
    return true;
  }

  roomFits(roomArea: number, plot: PlotGeometry) {
    return roomArea < plot.area * 0.42;
  }

  dimensions(points: Point[]) {
    return points.map((point, index) => {
      const next = points[(index + 1) % points.length] ?? point;
      return Number((Math.hypot(point.x - next.x, point.y - next.y) / 10).toFixed(2));
    });
  }
}
