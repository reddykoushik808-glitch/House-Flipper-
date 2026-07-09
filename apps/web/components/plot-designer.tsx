"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Eraser, MousePointer2, PenLine, Redo2, RotateCcw, Upload, Undo2 } from "lucide-react";
import { Circle, Group, Layer, Line, Stage, Text } from "react-konva";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Direction, PlotGeometry, Point } from "@/lib/types";

const defaultPoints: Point[] = [
  { x: 90, y: 70 },
  { x: 430, y: 70 },
  { x: 430, y: 340 },
  { x: 310, y: 448 },
  { x: 90, y: 448 }
];

function snap(value: number) {
  return Math.round(value / 10) * 10;
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y) / 10;
}

function area(points: Point[]) {
  const raw = points.reduce((sum, p, index) => {
    const next = points[(index + 1) % points.length] ?? p;
    return sum + p.x * next.y - next.x * p.y;
  }, 0);
  return Math.abs(raw / 2) / 100;
}

function perimeter(points: Point[]) {
  return points.reduce((sum, p, index) => sum + distance(p, points[(index + 1) % points.length] ?? p), 0);
}

export function PlotDesigner({ onContinue }: { onContinue: (plot: PlotGeometry) => void }) {
  const [mode, setMode] = useState<"draw" | "upload">("draw");
  const [uploading, setUploading] = useState(false);
  const [uploadName, setUploadName] = useState<string | null>(null);
  const [tool, setTool] = useState<"select" | "line" | "rectangle">("select");
  const [points, setPoints] = useState<Point[]>(defaultPoints);
  const [history, setHistory] = useState<Point[][]>([]);
  const [future, setFuture] = useState<Point[][]>([]);
  const [facing, setFacing] = useState<Direction>("North");
  const [setbacks, setSetbacks] = useState({ front: 10, back: 5, left: 5, right: 5 });

  const details = useMemo(() => {
    const dimensions = points.map((p, index) => Number(distance(p, points[(index + 1) % points.length] ?? p).toFixed(2)));
    return { dimensions, area: Number(area(points).toFixed(2)), perimeter: Number(perimeter(points).toFixed(2)) };
  }, [points]);

  const setbacksPolygonPoints = useMemo(() => {
    const minX = Math.min(...points.map((p) => p.x));
    const maxX = Math.max(...points.map((p) => p.x));
    const minY = Math.min(...points.map((p) => p.y));
    const maxY = Math.max(...points.map((p) => p.y));

    const leftSetback = setbacks.left * 10;
    const rightSetback = setbacks.right * 10;
    const frontSetback = setbacks.front * 10;
    const backSetback = setbacks.back * 10;

    let allowedMinX = minX;
    let allowedMaxX = maxX;
    let allowedMinY = minY;
    let allowedMaxY = maxY;

    if (facing === "North") {
      allowedMinY += frontSetback;
      allowedMaxY -= backSetback;
      allowedMinX += leftSetback;
      allowedMaxX -= rightSetback;
    } else if (facing === "South") {
      allowedMinY += backSetback;
      allowedMaxY -= frontSetback;
      allowedMinX += leftSetback;
      allowedMaxX -= rightSetback;
    } else if (facing === "East") {
      allowedMinX += backSetback;
      allowedMaxX -= frontSetback;
      allowedMinY += leftSetback;
      allowedMaxY -= rightSetback;
    } else if (facing === "West") {
      allowedMinX += frontSetback;
      allowedMaxX -= backSetback;
      allowedMinY += leftSetback;
      allowedMaxY -= rightSetback;
    }

    if (allowedMaxX - allowedMinX < 120) {
      allowedMinX = minX + 20;
      allowedMaxX = maxX - 20;
    }
    if (allowedMaxY - allowedMinY < 120) {
      allowedMinY = minY + 20;
      allowedMaxY = maxY - 20;
    }

    return [
      { x: allowedMinX, y: allowedMinY },
      { x: allowedMaxX, y: allowedMinY },
      { x: allowedMaxX, y: allowedMaxY },
      { x: allowedMinX, y: allowedMaxY }
    ];
  }, [points, setbacks, facing]);

  function commit(next: Point[]) {
    setHistory((items) => [...items, points]);
    setFuture([]);
    setPoints(next);
  }

  function handleCanvasClick(e: any) {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    const x = snap(pos.x);
    const y = snap(pos.y);

    if (tool === "rectangle") {
      const halfW = 200;
      const halfH = 150;
      const x1 = Math.max(20, snap(x - halfW));
      const y1 = Math.max(20, snap(y - halfH));
      const x2 = Math.min(620, snap(x1 + 400));
      const y2 = Math.min(500, snap(y1 + 300));
      commit([
        { x: x1, y: y1 },
        { x: x2, y: y1 },
        { x: x2, y: y2 },
        { x: x1, y: y2 }
      ]);
    } else if (tool === "line") {
      const tooClose = points.some((p) => Math.hypot(p.x - x, p.y - y) < 15);
      if (!tooClose) {
        commit([...points, { x, y }]);
      }
    }
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous) return;
    setFuture((items) => [points, ...items]);
    setHistory((items) => items.slice(0, -1));
    setPoints(previous);
  }

  function redo() {
    const next = future[0];
    if (!next) return;
    setHistory((items) => [...items, points]);
    setFuture((items) => items.slice(1));
    setPoints(next);
  }

  function clear() {
    commit(defaultPoints);
  }

  async function handleUpload(file?: File) {
    if (!file) return;
    setUploading(true);
    setUploadName(file.name);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const response = await fetch(`${base}/upload-plot`, { method: "POST", body: formData });
      if (!response.ok) throw new Error("Upload analysis failed");
      const result = (await response.json()) as { points: Point[] };
      if (result.points?.length) commit(result.points);
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    onContinue({ points, dimensions: details.dimensions, area: details.area, perimeter: details.perimeter, facing, setbacks });
  }

  return (
    <div className="grid gap-7 xl:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <div className="grid grid-cols-2 rounded-2xl border border-[#F1E6DA] bg-white p-2 shadow-sm">
          <button onClick={() => setMode("draw")} className={mode === "draw" ? "rounded-xl border border-[#F97316] py-4 font-bold text-[#F97316]" : "rounded-xl py-4 font-bold text-[#3b1808]"}>Draw Plot</button>
          <button onClick={() => setMode("upload")} className={mode === "upload" ? "rounded-xl border border-[#F97316] py-4 font-bold text-[#F97316]" : "rounded-xl py-4 font-bold text-[#3b1808]"}>Upload Plot Image</button>
        </div>

        {mode === "upload" ? (
          <Card className="grid min-h-[520px] place-items-center p-8 text-center">
            <div>
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#FFF1E6] text-[#F97316]"><Upload className="h-10 w-10" /></div>
              <h3 className="mt-5 text-2xl font-black text-[#3b1808]">Upload a plot sketch</h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#59483d]">PNG, JPG, JPEG, and PDF uploads are analyzed by the backend image-processing module to extract boundaries and dimensions.</p>
              <input className="mt-7 block w-full rounded-2xl border border-[#F1E6DA] bg-white p-4 text-sm" type="file" accept="image/png,image/jpeg,application/pdf" onChange={(event) => handleUpload(event.target.files?.[0])} />
              {uploading ? <p className="mt-4 text-sm font-bold text-[#F97316]">Analyzing plot image...</p> : null}
              {uploadName && !uploading ? <p className="mt-4 text-sm font-bold text-[#5B341E]">Boundary extracted from {uploadName}</p> : null}
              <Button onClick={submit} className="mt-6">Next: Requirements <ArrowRight className="h-5 w-5" /></Button>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="grid lg:grid-cols-[92px_1fr]">
              <div className="flex gap-2 border-b border-[#F1E6DA] bg-white p-3 lg:block lg:border-b-0 lg:border-r">
                {([
                  ["select", MousePointer2, "Select"],
                  ["line", PenLine, "Line"],
                  ["rectangle", RotateCcw, "Rectangle"]
                ] as const).map(([id, Icon, label]) => (
                  <button key={id} onClick={() => setTool(id)} className={tool === id ? "mb-2 grid h-16 w-16 place-items-center rounded-xl border border-[#F97316] bg-[#FFF8F2] text-[#F97316]" : "mb-2 grid h-16 w-16 place-items-center rounded-xl border border-[#F1E6DA] bg-white text-[#5B341E]"} title={label}>
                    <Icon className="h-5 w-5" />
                    <span className="text-[10px] font-bold">{label}</span>
                  </button>
                ))}
                <button onClick={undo} className="mb-2 grid h-16 w-16 place-items-center rounded-xl border border-[#F1E6DA] bg-white text-[#5B341E]" title="Undo"><Undo2 className="h-5 w-5" /><span className="text-[10px] font-bold">Undo</span></button>
                <button onClick={redo} className="mb-2 grid h-16 w-16 place-items-center rounded-xl border border-[#F1E6DA] bg-white text-[#5B341E]" title="Redo"><Redo2 className="h-5 w-5" /><span className="text-[10px] font-bold">Redo</span></button>
                <button onClick={clear} className="grid h-16 w-16 place-items-center rounded-xl border border-[#F1E6DA] bg-white text-[#5B341E]" title="Clear"><Eraser className="h-5 w-5" /><span className="text-[10px] font-bold">Clear</span></button>
              </div>
              <div className="relative overflow-auto bg-white p-4">
                <div className="architectural-grid mx-auto w-[640px] rounded-xl border border-[#F1E6DA] bg-white">
                  <Stage width={640} height={520} onClick={handleCanvasClick}>
                    <Layer>
                      {/* Plot Boundary Polygon */}
                      <Line points={points.flatMap((p) => [p.x, p.y])} closed stroke="#F97316" strokeWidth={3} fill="rgba(249,115,22,0.04)" />
                      
                      {/* Setbacks/Buildable Envelope dashed box */}
                      <Line points={setbacksPolygonPoints.flatMap((p) => [p.x, p.y])} closed stroke="#22C55E" strokeWidth={2} dash={[6, 4]} fill="rgba(34,197,94,0.01)" />

                      {points.map((point, index) => {
                        const next = points[(index + 1) % points.length] ?? point;
                        const mid = { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 };
                        return <Text key={`label-${index}`} x={mid.x - 22} y={mid.y - 16} text={`${details.dimensions[index]?.toFixed(2)} ft`} fontSize={13} fontStyle="bold" fill="#3b1808" />;
                      })}
                      {points.map((point, index) => (
                        <Group
                          key={index}
                          draggable
                          onDragEnd={(event) => {
                            const next = points.map((p, i) => i === index ? { x: snap(event.target.x()), y: snap(event.target.y()) } : p);
                            commit(next);
                          }}
                          x={point.x}
                          y={point.y}
                          onDblClick={() => {
                            if (points.length > 3) {
                              const next = points.filter((_, i) => i !== index);
                              commit(next);
                            }
                          }}
                          onDblTap={() => {
                            if (points.length > 3) {
                              const next = points.filter((_, i) => i !== index);
                              commit(next);
                            }
                          }}
                        >
                          <Circle radius={7} fill="#fff" stroke="#F97316" strokeWidth={3} hitStrokeWidth={12} />
                        </Group>
                      ))}
                      <Text x={560} y={32} text="N" fill="#F97316" fontStyle="bold" />
                      <Line points={[570, 58, 570, 98, 550, 78, 590, 78]} stroke="#5B341E" strokeWidth={2} />
                    </Layer>
                  </Stage>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F1E6DA] bg-white p-5">
              <Button variant="outline" onClick={clear}>Clear All</Button>
              <Button onClick={submit}>Next: Requirements <ArrowRight className="h-5 w-5" /></Button>
            </div>
          </Card>
        )}
      </div>

      <aside className="space-y-5">
        <Card className="p-5">
          <h3 className="font-black text-[#3b1808]">Plot Details</h3>
          <div className="mt-4 grid gap-3 text-sm">
            <div className="rounded-xl border border-[#F1E6DA] p-3"><span className="text-[#6b5548]">Total Area</span><strong className="mt-1 block text-[#3b1808]">{details.area.toFixed(2)} sq ft</strong></div>
            <div className="rounded-xl border border-[#F1E6DA] p-3"><span className="text-[#6b5548]">Perimeter</span><strong className="mt-1 block text-[#3b1808]">{details.perimeter.toFixed(2)} ft</strong></div>
            <label className="rounded-xl border border-[#F1E6DA] p-3"><span className="text-[#6b5548]">Facing Direction</span><select value={facing} onChange={(event) => setFacing(event.target.value as Direction)} className="mt-2 w-full rounded-lg border border-[#F1E6DA] p-2"><option>North</option><option>South</option><option>East</option><option>West</option></select></label>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="font-black text-[#3b1808]">Setbacks</h3>
          <div className="mt-4 grid gap-3">
            {Object.entries(setbacks).map(([key, value]) => (
              <label key={key} className="flex items-center justify-between gap-3 text-sm font-bold capitalize text-[#5B341E]">
                {key}<input type="number" value={value} onChange={(event) => setSetbacks((current) => ({ ...current, [key]: Number(event.target.value) }))} className="w-24 rounded-xl border border-[#F1E6DA] p-2" />
              </label>
            ))}
          </div>
        </Card>
      </aside>
    </div>
  );
}