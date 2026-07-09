import { Home } from "lucide-react";

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#FFF1E6] text-[#F97316]">
        <Home className="h-7 w-7" strokeWidth={2.4} />
      </div>
      <div>
        <div className="text-lg font-extrabold leading-none text-[#1f120b]">PlanMyHome</div>
        <div className="mt-1 text-[11px] font-medium text-[#6b5548]">Design Your Dream Home</div>
      </div>
    </div>
  );
}
