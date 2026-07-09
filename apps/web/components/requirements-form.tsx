"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { generatePlans } from "@/lib/plans";
import { patchSession, readSession } from "@/lib/session";
import type { Requirements } from "@/lib/types";

const extras = ["Parking", "Balcony", "Pooja Room", "Home Office", "Store Room", "Garden", "Laundry", "Dining Area", "Terrace"];

const schema = z.object({
  bedrooms: z.coerce.number().min(1).max(4),
  bathrooms: z.coerce.number().min(1).max(4),
  floors: z.enum(["Ground", "G+1", "G+2"]),
  extras: z.array(z.string()),
  vastu: z.boolean()
});

export function RequirementsForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, setValue } = useForm<Requirements>({
    resolver: zodResolver(schema),
    defaultValues: { bedrooms: 3, bathrooms: 3, floors: "G+1", extras: ["Parking", "Balcony", "Pooja Room"], vastu: true }
  });
  const selectedExtras = watch("extras");
  const vastu = watch("vastu");

  async function onSubmit(requirements: Requirements) {
    const session = readSession();
    if (!session?.plot) return;
    setLoading(true);
    const plans = await generatePlans(session.plot, requirements);
    patchSession({ requirements, plans });
    router.push("/plans");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="p-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <label className="space-y-2"><span className="text-sm font-black text-[#3b1808]">Bedrooms</span><select {...register("bedrooms")} className="w-full rounded-2xl border border-[#F1E6DA] bg-white p-4"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
          <label className="space-y-2"><span className="text-sm font-black text-[#3b1808]">Bathrooms</span><select {...register("bathrooms")} className="w-full rounded-2xl border border-[#F1E6DA] bg-white p-4"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
          <label className="space-y-2"><span className="text-sm font-black text-[#3b1808]">Floors</span><select {...register("floors")} className="w-full rounded-2xl border border-[#F1E6DA] bg-white p-4"><option>Ground</option><option>G+1</option><option>G+2</option></select></label>
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-black text-[#3b1808]">Extra Features</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {extras.map((item) => (
              <label key={item} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#F1E6DA] bg-white p-4 font-bold text-[#5B341E] has-[:checked]:border-[#F97316] has-[:checked]:bg-[#FFF1E6]">
                <input type="checkbox" value={item} {...register("extras")} className="h-4 w-4 accent-[#F97316]" />
                {item}
              </label>
            ))}
          </div>
        </div>
      </Card>

      <div className="space-y-5">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div><h3 className="text-lg font-black text-[#3b1808]">Apply Vastu</h3><p className="mt-1 text-sm text-[#59483d]">Use directional room placement rules.</p></div>
            <button type="button" onClick={() => setValue("vastu", !vastu)} className={vastu ? "h-8 w-14 rounded-full bg-[#F97316] p-1" : "h-8 w-14 rounded-full bg-[#ead9ca] p-1"} aria-label="Toggle Vastu">
              <span className={vastu ? "block h-6 w-6 translate-x-6 rounded-full bg-white transition" : "block h-6 w-6 rounded-full bg-white transition"} />
            </button>
          </div>
          <div className="mt-5 grid gap-3 text-sm text-[#59483d]">
            {["North-East: Pooja and open space", "South-East: Kitchen", "South-West: Master bedroom", "North-West: Guest bedroom"].map((rule) => <div key={rule} className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-[#22C55E]" />{rule}</div>)}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="font-black text-[#3b1808]">Plan Summary</h3>
          <p className="mt-3 text-sm leading-6 text-[#59483d]">Selected features: {selectedExtras.length ? selectedExtras.join(", ") : "None"}</p>
          <Button type="submit" disabled={loading} className="mt-6 w-full" size="lg">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
            Generate Plans
          </Button>
        </Card>
      </div>
    </form>
  );
}
