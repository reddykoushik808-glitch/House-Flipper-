"use client";

import { useMemo, useState } from "react";
import { Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PlanOption, PlotGeometry, Room } from "@/lib/types";

function FloorSvg({ rooms, title, plot }: { rooms: Room[]; title: string; plot: PlotGeometry }) {
  const polygonPointsStr = useMemo(() => {
    return plot.points.map((p) => `${p.x},${p.y}`).join(" ");
  }, [plot.points]);

  const setbacksPolygonPointsStr = useMemo(() => {
    const minX = Math.min(...plot.points.map((p) => p.x));
    const maxX = Math.max(...plot.points.map((p) => p.x));
    const minY = Math.min(...plot.points.map((p) => p.y));
    const maxY = Math.max(...plot.points.map((p) => p.y));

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

    if (allowedMaxX - allowedMinX < 120) {
      allowedMinX = minX + 20;
      allowedMaxX = maxX - 20;
    }
    if (allowedMaxY - allowedMinY < 120) {
      allowedMinY = minY + 20;
      allowedMaxY = maxY - 20;
    }

    return `${allowedMinX},${allowedMinY} ${allowedMaxX},${allowedMinY} ${allowedMaxX},${allowedMaxY} ${allowedMinX},${allowedMaxY}`;
  }, [plot.points, plot.setbacks, plot.facing]);

  return (
    <div className="min-w-[450px] flex-1">
      <h3 className="mb-4 text-center text-sm font-black text-[#3b1808]">{title}</h3>
      <svg viewBox="0 0 640 520" className="h-auto w-full max-w-[640px] rounded-2xl border border-[#F1E6DA] bg-white shadow-sm">
        {/* Draw Plot Boundary */}
        <polygon points={polygonPointsStr} fill="#fffaf5" stroke="#7a4a2a" strokeWidth={6} />
        
        {/* Draw Setback Margins */}
        <polygon points={setbacksPolygonPointsStr} fill="rgba(34,197,94,0.01)" stroke="#22C55E" strokeWidth={2} strokeDasharray="6 4" />

        {/* Draw Rooms */}
        <g stroke="#7a4a2a" strokeWidth={4} fill="#ffffff">
          {rooms.map((room) => {
            const isStaircase = room.name.toLowerCase().includes("stair");
            return (
              <g key={room.id}>
                {/* Room rectangle */}
                <rect x={room.x} y={room.y} width={room.width} height={room.height} fill="#ffffff" stroke="#7a4a2a" strokeWidth={4} />
                
                {/* Special rendering for staircase steps */}
                {isStaircase ? (
                  <g stroke="#a66a42" strokeWidth={2}>
                    {/* Render horizontal steps across the staircase box width */}
                    {Array.from({ length: Math.max(3, Math.floor(room.height / 16)) }).map((_, i) => {
                      const stepY = room.y + (i + 1) * (room.height / (Math.floor(room.height / 16) + 1));
                      return <line key={i} x1={room.x + 4} y1={stepY} x2={room.x + room.width - 4} y2={stepY} />;
                    })}
                    {/* Center separator line */}
                    <line x1={room.x + room.width / 2} y1={room.y + 4} x2={room.x + room.width / 2} y2={room.y + room.height - 4} strokeWidth={1} strokeDasharray="4 2" />
                    <text x={room.x + room.width / 2} y={room.y + room.height - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#a66a42" stroke="none">Stairs</text>
                  </g>
                ) : (
                  <>
                    <text x={room.x + room.width / 2} y={room.y + room.height / 2 - 6} textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b1808" stroke="none">{room.name}</text>
                    <text x={room.x + room.width / 2} y={room.y + room.height / 2 + 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="#5B341E" stroke="none">{room.label}</text>
                  </>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export function PlanViewer({ plan, plot }: { plan: PlanOption; plot: PlotGeometry }) {
  const [zoom, setZoom] = useState(1);
  const floors = useMemo(() => {
    const grouped = new Map<string, Room[]>();
    plan.rooms.forEach((room) => grouped.set(room.floor, [...(grouped.get(room.floor) ?? []), room]));
    return Array.from(grouped.entries());
  }, [plan.rooms]);

  return (
    <div className="rounded-2xl border border-[#F1E6DA] bg-white p-4 shadow-[0_18px_60px_rgba(91,52,30,0.08)]">
      <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
        <Button size="icon" variant="outline" title="Zoom out" onClick={() => setZoom((value) => Math.max(0.7, value - 0.1))}><Minus className="h-4 w-4" /></Button>
        <Button size="icon" variant="outline" title="Zoom in" onClick={() => setZoom((value) => Math.min(1.4, value + 0.1))}><Plus className="h-4 w-4" /></Button>
        <Button size="icon" variant="outline" title="Fit" onClick={() => setZoom(1)}><RotateCcw className="h-4 w-4" /></Button>
        <Button size="icon" variant="outline" title="Fullscreen"><Maximize2 className="h-4 w-4" /></Button>
      </div>
      <div className="plan-paper overflow-auto rounded-xl border border-[#F1E6DA] p-6">
        <div className="mx-auto flex min-w-fit origin-top gap-10 transition" style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}>
          {floors.map(([floor, rooms]) => <FloorSvg key={floor} title={floor} rooms={rooms} plot={plot} />)}
          <div className="w-20 shrink-0 pt-2 text-center text-[#5B341E]">
            <div className="text-xs font-black text-[#F97316]">N</div>
            <div className="mx-auto h-16 w-px bg-[#5B341E]" />
            <div className="text-xs font-bold">W + E</div>
            <div className="mx-auto h-16 w-px bg-[#5B341E]" />
            <div className="text-xs font-black">S</div>
          </div>
        </div>
      </div>
    </div>
  );
}
