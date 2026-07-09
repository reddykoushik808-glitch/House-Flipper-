import Link from "next/link";
import { Check, ChevronLeft } from "lucide-react";
import { Brand } from "./brand";

const steps = ["Plot", "Requirements", "Plans"];

export function ProgressHeader({ current }: { current: 1 | 2 | 3 }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#F1E6DA] bg-white/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4">
        <Brand />
        <div className="hidden flex-1 items-center justify-center md:flex">
          <div className="flex min-w-[410px] items-center">
            {steps.map((step, index) => {
              const stepNo = (index + 1) as 1 | 2 | 3;
              const complete = stepNo < current;
              const active = stepNo === current;
              return (
                <div key={step} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-2">
                    <div className={complete || active ? "grid h-9 w-9 place-items-center rounded-full bg-[#F97316] text-sm font-bold text-white" : "grid h-9 w-9 place-items-center rounded-full border border-[#F1CDB4] bg-white text-sm font-bold text-[#A66A42]"}>
                      {complete ? <Check className="h-5 w-5" /> : stepNo}
                    </div>
                    <span className={active ? "text-xs font-bold text-[#F97316]" : "text-xs font-medium text-[#5B341E]"}>{step}</span>
                  </div>
                  {index < steps.length - 1 ? <div className={complete ? "mx-2 h-px flex-1 bg-[#F97316]" : "mx-2 h-px flex-1 bg-[#F1CDB4]"} /> : null}
                </div>
              );
            })}
          </div>
        </div>
        <Link href={current === 3 ? "/create" : "/"} className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#f3d8c4] bg-white px-4 text-sm font-semibold text-[#5B341E] hover:border-[#F97316] hover:text-[#F97316]">
          <ChevronLeft className="h-4 w-4" /> Back
        </Link>
      </div>
    </header>
  );
}
