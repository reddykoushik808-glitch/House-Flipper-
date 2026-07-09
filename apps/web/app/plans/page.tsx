"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bath, BedDouble, Car, Check, ChefHat, Download, FileImage, FileText, Flower2, Home, Loader2, Share2 } from "lucide-react";
import { ProgressHeader } from "@/components/progress-header";
import { PlanViewer } from "@/components/plan/plan-viewer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { downloadExport } from "@/lib/plans";
import { readSession } from "@/lib/session";
import type { PlanningSession, PlanOption } from "@/lib/types";

const keys = ["planA", "planB", "planC", "planD"] as const;

export default function PlansPage() {
  const [session, setSession] = useState<PlanningSession | null>(null);
  const [activeKey, setActiveKey] = useState<(typeof keys)[number]>("planA");
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => setSession(readSession()), []);

  const plans = session?.plans;
  const plan = plans?.[activeKey] as PlanOption | undefined;
  const details = useMemo(() => {
    if (!plan || !session) return [];
    return [
      [Home, "Plot Area", `${plan.plotArea.toFixed(2)} sq ft`],
      [BedDouble, "Bedrooms", `${session.requirements.bedrooms} Bedrooms`],
      [ChefHat, "Kitchen", "1 Kitchen"],
      [Bath, "Bathrooms", `${session.requirements.bathrooms} Bathrooms`],
      [Car, "Parking", plan.features.includes("Parking") ? "1 Parking" : "Optional"],
      [Flower2, "Balcony", plan.features.includes("Balcony") ? "1 Balcony" : "Optional"],
      [Check, "Vastu", `Score: ${plan.vastu.score}/100`]
    ] as const;
  }, [plan, session]);

  async function exportPlan(kind: "pdf" | "png" | "dxf") {
    if (!plan || !session) return;
    setDownloading(kind);
    try {
      await downloadExport(kind, plan, session.plot, session.requirements);
    } finally {
      setDownloading(null);
    }
  }

  if (!plans || !plan) {
    return (
      <main className="min-h-screen bg-[#FFF8F2]">
        <ProgressHeader current={3} />
        <section className="mx-auto grid min-h-[70vh] max-w-3xl place-items-center px-5 text-center">
          <Card className="p-8">
            <h1 className="text-3xl font-black text-[#3b1808]">No generated plans yet</h1>
            <p className="mt-3 text-[#59483d]">Create a plot and requirements first, then PlanMyHome will generate four options.</p>
            <Link href="/create"><Button className="mt-6">Start Planning</Button></Link>
          </Card>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF8F2]">
      <ProgressHeader current={3} />
      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black text-[#3b1808] sm:text-4xl">Step 3: Select Your Plan</h1>
          <p className="mt-3 text-sm text-[#3f3028]">Choose your favorite plan and download it.</p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-2xl border border-[#F1E6DA] bg-white p-2 shadow-sm md:grid-cols-4">
          {keys.map((key) => (
            <button key={key} onClick={() => setActiveKey(key)} className={activeKey === key ? "rounded-xl border border-[#F97316] py-4 font-bold text-[#F97316]" : "rounded-xl py-4 font-bold text-[#3b1808]"}>{plans[key].name}</button>
          ))}
        </div>

        <PlanViewer plan={plan} plot={session.plot} />

        <Card className="mt-6 p-6">
          <h2 className="font-black text-[#3b1808]">Plan Details</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-sm"><span className="text-[#6b5548]">Built-up Area (GF)</span><strong className="mt-1 block text-[#3b1808]">{plan.builtUpArea.ground.toFixed(2)} sq ft</strong></div>
            <div className="text-sm"><span className="text-[#6b5548]">Built-up Area (FF)</span><strong className="mt-1 block text-[#3b1808]">{plan.builtUpArea.first.toFixed(2)} sq ft</strong></div>
            <div className="text-sm"><span className="text-[#6b5548]">Total Built-up Area</span><strong className="mt-1 block text-[#3b1808]">{plan.builtUpArea.total.toFixed(2)} sq ft</strong></div>
            {details.map(([Icon, label, value]) => <div key={label} className="flex items-center gap-3 text-sm"><Icon className="h-5 w-5 text-[#5B341E]" /><span><strong className="block text-[#3b1808]">{value}</strong><span className="text-[#6b5548]">{label}</span></span></div>)}
          </div>
        </Card>

        <Card className="mt-6 p-6">
          <h2 className="font-black text-[#3b1808]">Vastu Report</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl bg-[#FFF1E6] p-5 text-center"><div className="text-4xl font-black text-[#F97316]">{plan.vastu.score}/100</div><div className="mt-1 text-sm font-bold text-[#5B341E]">Vastu Score</div></div>
            <div><h3 className="font-black text-[#3b1808]">Passed Rules</h3><ul className="mt-2 grid gap-2 text-sm text-[#59483d]">{plan.vastu.passed.map((item) => <li key={item}>- {item}</li>)}</ul></div>
            <div><h3 className="font-black text-[#3b1808]">Recommendations</h3><ul className="mt-2 grid gap-2 text-sm text-[#59483d]">{plan.vastu.recommendations.map((item) => <li key={item}>- {item}</li>)}</ul></div>
          </div>
        </Card>

        <section className="py-10 text-center">
          <h2 className="text-2xl font-black text-[#3b1808]">Download Your Plan</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Button onClick={() => exportPlan("pdf")} disabled={!!downloading}>{downloading === "pdf" ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileText className="h-5 w-5" />}Download PDF</Button>
            <Button variant="outline" onClick={() => exportPlan("png")} disabled={!!downloading}>{downloading === "png" ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileImage className="h-5 w-5" />}Download PNG</Button>
            <Button variant="outline" onClick={() => exportPlan("dxf")} disabled={!!downloading}>{downloading === "dxf" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}Download DXF</Button>
          </div>
        </section>

        <footer className="flex flex-wrap justify-between gap-6 border-t border-[#F1E6DA] py-8 text-sm text-[#59483d]">
          <div><strong className="text-[#3b1808]">Need Help?</strong><br />Koushik (reddykoushik808@gmail.com)<br />+91 89198 66952</div>
          <div className="flex items-center gap-3"><strong className="text-[#3b1808]">Share Your Plan</strong><Button size="icon" variant="outline" title="Share"><Share2 className="h-4 w-4" /></Button></div>
        </footer>
      </section>
    </main>
  );
}

