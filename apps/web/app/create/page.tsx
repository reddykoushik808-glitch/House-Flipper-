"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { ProgressHeader } from "@/components/progress-header";
import { RequirementsForm } from "@/components/requirements-form";

const PlotDesigner = dynamic(
  () => import("@/components/plot-designer").then((mod) => mod.PlotDesigner),
  { ssr: false }
);
import { patchSession } from "@/lib/session";
import type { PlotGeometry } from "@/lib/types";

export default function CreatePage() {
  const [step, setStep] = useState<1 | 2>(1);

  function savePlot(plot: PlotGeometry) {
    patchSession({ plot });
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="min-h-screen bg-[#FFF8F2]">
      <ProgressHeader current={step} />
      <section className="mx-auto max-w-7xl px-5 py-10">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mb-8 text-center">
          <h1 className="text-3xl font-black text-[#3b1808] sm:text-4xl">{step === 1 ? "Step 1: Draw Your Plot" : "Step 2: Enter Requirements"}</h1>
          <p className="mt-3 text-sm text-[#3f3028]">{step === 1 ? "Draw your plot shape on the canvas or upload a plot image." : "Choose rooms, floors, preferences, and Vastu planning rules."}</p>
        </motion.div>
        {step === 1 ? <PlotDesigner onContinue={savePlot} /> : <RequirementsForm />}
      </section>
    </main>
  );
}
