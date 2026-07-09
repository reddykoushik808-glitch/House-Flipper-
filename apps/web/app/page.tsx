import Link from "next/link";
import { ArrowRight, ClipboardList, Download, Grid3X3, PenLine, ShieldCheck, Sparkles, Waypoints } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const features = [
  { icon: PenLine, title: "Draw or Upload Plot", body: "Draw manually or upload plot image." },
  { icon: ClipboardList, title: "Enter Requirements", body: "Select bedrooms, floors and preferences." },
  { icon: Grid3X3, title: "Generate Plans", body: "Get multiple layout options instantly." },
  { icon: Download, title: "Download Instantly", body: "PDF, PNG and DXF exports." }
];

const benefits = [
  { icon: Sparkles, title: "Smart Planning", body: "Engine creates optimal layouts for your plot." },
  { icon: ShieldCheck, title: "Vastu Compliant", body: "Plans follow Vastu rules for better living." },
  { icon: Waypoints, title: "Multiple Layout Options", body: "Compare four generated plans before download." },
  { icon: Download, title: "Professional Output", body: "Download high-quality plans in PDF, PNG, DXF." }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FFF8F2] text-[#1f2937]">
      <header className="sticky top-0 z-40 border-b border-[#F1E6DA] bg-white/88 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Brand />
          <div className="hidden items-center gap-9 text-sm font-bold md:flex">
            <a href="#home" className="text-[#F97316]">Home</a>
            <a href="#how" className="text-[#26140b] hover:text-[#F97316]">How It Works</a>
            <a href="#about" className="text-[#26140b] hover:text-[#F97316]">About</a>
          </div>
          <Link href="/create" className="hidden sm:block">
            <Button>Get Started</Button>
          </Link>
        </nav>
      </header>

      <section id="home" className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-10 pt-14 lg:min-h-[620px] lg:grid-cols-[0.92fr_1.08fr]">
        <div className="relative z-10">
          <div className="mb-6 inline-flex rounded-full bg-[#FFF1E6] px-4 py-2 text-sm font-bold text-[#A66A42]">Smart | Fast | Vastu Compliant</div>
          <h1 className="max-w-xl text-5xl font-black leading-[1.04] text-[#3b1808] sm:text-6xl lg:text-7xl">
            Design Your Dream Home <span className="text-[#F97316]">in Minutes</span>
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-8 text-[#2f251f]">
            Draw your plot or upload a sketch, tell us your requirements, and get multiple house plans instantly.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/create"><Button size="lg">Get Started <ArrowRight className="h-5 w-5" /></Button></Link>
            <a href="#how" className="text-sm font-bold text-[#5B341E] hover:text-[#F97316]">Learn More</a>
          </div>
          <div className="mt-4 text-sm font-medium text-[#6b5548]">No Login Required</div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-[28px] border border-[#F1E6DA] bg-white shadow-[0_28px_90px_rgba(91,52,30,0.13)]">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85"
            alt="Modern luxury home exterior"
            className="h-full min-h-[420px] w-full object-cover"
          />
          <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-white via-white/50 to-transparent" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-10">
        <Card className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl p-5 text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FFF1E6] text-[#F97316]"><Icon className="h-8 w-8" /></div>
              <h3 className="mt-4 font-extrabold text-[#3b1808]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#59483d]">{body}</p>
            </div>
          ))}
        </Card>
      </section>

      <section id="how" className="mx-auto max-w-5xl px-5 py-14 text-center">
        <h2 className="text-3xl font-black text-[#3b1808]">How It Works</h2>
        <div className="mt-10 grid gap-7 md:grid-cols-3">
          {["Draw or Upload", "Fill Requirements", "Get & Download"].map((title, index) => (
            <div key={title} className="relative">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#F97316] text-xl font-black text-white">{index + 1}</div>
              <h3 className="mt-5 font-extrabold text-[#3b1808]">{title}</h3>
              <p className="mx-auto mt-2 max-w-[220px] text-sm leading-6 text-[#59483d]">
                {index === 0 ? "Create your plot manually or upload a sketch." : index === 1 ? "Choose bedrooms, floors and preferences." : "Choose your favorite layout and download instantly."}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="border-y border-[#F1E6DA] bg-white/60 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-black text-[#3b1808]">Why Choose PlanMyHome?</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-4 rounded-2xl p-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#FFF1E6] text-[#F97316]"><Icon className="h-6 w-6" /></div>
                <div><h3 className="font-extrabold text-[#3b1808]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#59483d]">{body}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-3">
        <div><Brand /><p className="mt-4 text-sm text-[#59483d]">Create smart, vastu-compliant house plans in minutes.</p></div>
        <div><h4 className="font-extrabold text-[#3b1808]">Quick Links</h4><div className="mt-3 grid gap-2 text-sm text-[#59483d]"><a href="#home">Home</a><a href="#how">How It Works</a><a href="#about">About</a></div></div>
        <div><h4 className="font-extrabold text-[#3b1808]">Contact</h4><p className="mt-3 text-sm leading-6 text-[#59483d]">Koushik<br />reddykoushik808@gmail.com<br />+91 89198 66952</p><p className="mt-4 text-xs text-[#7a6659]">(c) 2026 PlanMyHome. All rights reserved.</p></div>
      </footer>
    </main>
  );
}

