import type { PlanOption, PlanResponse, PlotGeometry, Requirements } from "./types";

const roomBase = [
  { id: "living", name: "Living Hall", x: 88, y: 198, width: 210, height: 156, label: "16'0\" x 14'0\"", floor: "Ground Floor" as const },
  { id: "kitchen", name: "Kitchen", x: 92, y: 66, width: 118, height: 96, label: "10'0\" x 10'0\"", floor: "Ground Floor" as const },
  { id: "bed1", name: "Bed Room 1", x: 210, y: 66, width: 130, height: 116, label: "12'0\" x 12'0\"", floor: "Ground Floor" as const },
  { id: "bath1", name: "Toilet", x: 300, y: 190, width: 70, height: 74, label: "7'0\" x 5'0\"", floor: "Ground Floor" as const },
  { id: "parking", name: "Parking", x: 72, y: 364, width: 134, height: 104, label: "10'0\" x 15'0\"", floor: "Ground Floor" as const },
  { id: "living2", name: "Living Hall", x: 106, y: 194, width: 210, height: 176, label: "16'0\" x 14'0\"", floor: "First Floor" as const },
  { id: "bed2", name: "Bed Room 2", x: 106, y: 66, width: 120, height: 112, label: "12'0\" x 12'0\"", floor: "First Floor" as const },
  { id: "bed3", name: "Bed Room 3", x: 226, y: 66, width: 128, height: 112, label: "12'0\" x 12'0\"", floor: "First Floor" as const },
  { id: "bath2", name: "Toilet", x: 316, y: 190, width: 70, height: 74, label: "7'0\" x 5'0\"", floor: "First Floor" as const },
  { id: "balcony", name: "Balcony", x: 246, y: 370, width: 134, height: 66, label: "10'0\" x 4'0\"", floor: "First Floor" as const }
];

function makePlan(id: PlanOption["id"], index: number, plot: PlotGeometry, requirements: Requirements): PlanOption {
  const offset = index * 8;
  const rooms = roomBase.map((room) => ({ ...room, x: room.x + offset, y: room.y + (index % 2) * 6 }));
  const extras = requirements.extras.length ? requirements.extras : ["Parking", "Balcony"];
  const first = requirements.floors === "Ground" ? 0 : Math.round(plot.area * (0.72 + index * 0.02));
  const second = requirements.floors === "G+2" ? Math.round(plot.area * 0.58) : undefined;
  return {
    id,
    name: `Plan ${String.fromCharCode(65 + index)}`,
    plotArea: plot.area,
    builtUpArea: {
      ground: Math.round(plot.area * (0.8 + index * 0.015)),
      first,
      second,
      total: Math.round(plot.area * (0.8 + index * 0.015)) + first + (second ?? 0)
    },
    rooms,
    features: [`${requirements.bedrooms} Bedrooms`, `${requirements.bathrooms} Bathrooms`, ...extras],
    vastu: {
      score: requirements.vastu ? 92 - index * 3 : 76 - index,
      passed: ["Kitchen in South-East zone", "Pooja/Open space in North-East", "Master bedroom reserved for South-West"],
      failed: index === 0 ? [] : ["Increase north-side ventilation"],
      recommendations: ["Keep heavier storage toward the south wall", "Use wider windows on north and east edges"]
    }
  };
}

export function generateFallbackPlans(plot: PlotGeometry, requirements: Requirements): PlanResponse {
  return {
    planA: makePlan("planA", 0, plot, requirements),
    planB: makePlan("planB", 1, plot, requirements),
    planC: makePlan("planC", 2, plot, requirements),
    planD: makePlan("planD", 3, plot, requirements)
  };
}

export async function generatePlans(plot: PlotGeometry, requirements: Requirements): Promise<PlanResponse> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  try {
    const res = await fetch(`${base}/generate-plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plot, requirements, vastu: requirements.vastu })
    });
    if (!res.ok) throw new Error("Plan API failed");
    return (await res.json()) as PlanResponse;
  } catch {
    return generateFallbackPlans(plot, requirements);
  }
}

export async function downloadExport(kind: "pdf" | "png" | "dxf", plan: PlanOption, plot: PlotGeometry, requirements: Requirements) {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  const res = await fetch(`${base}/generate-${kind}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan, plot, requirements })
  });
  if (!res.ok) throw new Error(`Unable to generate ${kind.toUpperCase()}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `PlanMyHome-${plan.name.replace(" ", "-")}.${kind}`;
  link.click();
  URL.revokeObjectURL(url);
}
