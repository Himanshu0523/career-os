
import {
  Layers3,
  Monitor,
  Server,
  Database,
  BrainCircuit,
  ArrowDown,
  ShieldCheck,
} from "lucide-react";

const architectureLayers = [
  {
    title: "Frontend",
    subtitle: "User Interface",
    technology: "React + Tailwind CSS",
    description: "Responsive interface and interactive user experience.",
    icon: Monitor,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Backend",
    subtitle: "API & Business Logic",
    technology: "Python + FastAPI",
    description: "Authentication, APIs, validation, and application services.",
    icon: Server,
    color: "bg-violet-100 text-violet-600",
  },
  {
    title: "Data Layer",
    subtitle: "Storage & Management",
    technology: "PostgreSQL",
    description: "Structured storage for users, careers, skills, and progress.",
    icon: Database,
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    title: "AI Layer",
    subtitle: "Intelligent Recommendations",
    technology: "AI-powered services",
    description: "Career guidance, skill-gap analysis, and personalized recommendations.",
    icon: BrainCircuit,
    color: "bg-orange-100 text-orange-600",
  },
];

export default function ArchitectureSection() {
  return (
    <section
      id="architecture"
      className="mx-auto max-w-7xl px-6 py-24 lg:px-10"
    >
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <span className="inline-flex rounded-full border border-violet-200 bg-white/60 px-4 py-2 text-sm font-semibold text-violet-700 backdrop-blur-xl">
          Under The Hood
        </span>

        <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Built with a
          <span className="block bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">
            scalable foundation
          </span>
        </h2>

        <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
          A modular architecture designed to connect the user experience,
          application services, data, and AI capabilities.
        </p>
      </div>

      <div className="mx-auto max-w-3xl rounded-3xl border border-white/80 bg-white/55 p-6 shadow-xl shadow-violet-100/40 backdrop-blur-xl sm:p-9">
        <div className="mb-7 flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
            <Layers3 size={23} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">CareerOS Architecture</h3>
            <p className="text-sm text-slate-500">
              Modular application layers
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {architectureLayers.map((layer, index) => {
            const Icon = layer.icon;

            return (
              <div key={layer.title}>
                <article className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white/80 p-5 transition hover:border-violet-200 sm:flex-row sm:items-center">
                  <div className={`w-fit rounded-xl p-3 ${layer.color}`}>
                    <Icon size={24} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-slate-900">
                        {layer.title}
                      </h4>
                      <span className="text-xs text-slate-400">
                        {layer.subtitle}
                      </span>
                    </div>

                    <p className="mt-1 text-sm font-semibold text-violet-700">
                      {layer.technology}
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      {layer.description}
                    </p>
                  </div>

                  <ShieldCheck
                    size={20}
                    className="hidden shrink-0 text-emerald-500 sm:block"
                  />
                </article>

                {index !== architectureLayers.length - 1 && (
                  <div className="flex justify-center py-2">
                    <ArrowDown size={18} className="text-violet-400" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Conceptual architecture overview
        </p>
      </div>
    </section>
  );
}
