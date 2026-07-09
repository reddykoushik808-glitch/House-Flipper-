export type Direction = "North" | "South" | "East" | "West";

export type Point = { x: number; y: number };

export type PlotGeometry = {
  points: Point[];
  dimensions: number[];
  area: number;
  perimeter: number;
  facing: Direction;
  setbacks: { front: number; back: number; left: number; right: number };
};

export type Requirements = {
  bedrooms: number;
  bathrooms: number;
  floors: "Ground" | "G+1" | "G+2";
  extras: string[];
  vastu: boolean;
};

export type Room = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  floor: "Ground Floor" | "First Floor" | "Second Floor";
};

export type PlanOption = {
  id: "planA" | "planB" | "planC" | "planD";
  name: string;
  plotArea: number;
  builtUpArea: { ground: number; first: number; second?: number; total: number };
  rooms: Room[];
  features: string[];
  vastu: {
    score: number;
    passed: string[];
    failed: string[];
    recommendations: string[];
  };
};

export type PlanResponse = {
  planA: PlanOption;
  planB: PlanOption;
  planC: PlanOption;
  planD: PlanOption;
};

export type PlanningSession = {
  plot: PlotGeometry;
  requirements: Requirements;
  plans?: PlanResponse;
};
