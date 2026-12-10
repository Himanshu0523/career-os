import { Link } from "react-router-dom";
import {
  ArrowRight,
  Compass,
  Map,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

const highlights = [
  {
    icon: Target,
    title: "Assess Skills",
    detail: "Measure proficiency with structured assessments",
    color: "bg-violet-100 text-violet-600",
  },
  {
    icon: Compass,
    title: "Spot Skill Gaps",
    detail: "Compare your skills against target roles",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Map,
    title: "Personalised Roadmap",
    detail: "Follow weekly phases and practical projects",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    detail: "Complete tasks and adapt as you grow",
    color: "bg-amber-100 text-amber-600",
  },
];

export default function HeroSection() {
  return (
    <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 lg:px-10 lg:pt-24">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/70 px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm backdrop-blur-xl">
            <Sparkles size={15} />
            AI-Powered Career Development Platform
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Turn career confusion into a{" "}
            <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
              measurable journey
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Explore technology career paths, evaluate your current skills,
            uncover prioritized skill gaps, and build a personalised learning
            roadmap backed by real projects.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:from-violet-700 hover:to-indigo-700"
            >
              Get Started Free
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-7 py-3.5 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white"
            >
              Sign In
            </Link>

            <a
              href="#how-it-works"
              className="px-3 py-2 text-sm font-semibold text-slate-700 transition hover:text-violet-700"
            >
              See how it works →
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/80 bg-white/60 p-6 shadow-xl shadow-violet-100/50 backdrop-blur-2xl sm:p-7">
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
              Continuous Growth Cycle
            </p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              Assess → Analyse → Plan → Build → Adapt
            </h2>

            <div className="mt-6 space-y-3.5">
              {highlights.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm"
                  >
                    <div className={`rounded-xl p-2.5 ${item.color}`}>
                      <Icon size={20} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-5 text-slate-600">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
