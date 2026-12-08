
import {
  BrainCircuit,
  Compass,
  Target,
  Route,
  FolderKanban,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "AI Career Guidance",
    description:
      "Explore career opportunities and get intelligent guidance based on your interests and goals.",
    color: "bg-violet-100 text-violet-600",
  },
  {
    icon: Target,
    title: "Skill Assessment",
    description:
      "Evaluate your current skills and understand where you stand in your chosen career path.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Compass,
    title: "Skill Gap Analysis",
    description:
      "Identify the skills you need to develop to move closer to your target role.",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: Route,
    title: "Personalized Roadmap",
    description:
      "Follow a structured learning roadmap with clear milestones and achievable goals.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: FolderKanban,
    title: "Project Recommendations",
    description:
      "Build practical experience through projects aligned with your career objectives.",
    color: "bg-pink-100 text-pink-600",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description:
      "Track your learning progress, completed milestones, and career development over time.",
    color: "bg-indigo-100 text-indigo-600",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative mx-auto max-w-7xl px-6 py-24 lg:px-10"
    >
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <span className="inline-flex rounded-full border border-violet-200 bg-white/60 px-4 py-2 text-sm font-semibold text-violet-700 backdrop-blur-xl">
          Platform Features
        </span>

        <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Everything you need to
          <span className="block bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">
            grow your career
          </span>
        </h2>

        <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
          From discovering your career direction to tracking your progress,
          CareerOS brings your development journey into one platform.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <article
              key={feature.title}
              className="group rounded-3xl border border-white/80 bg-white/55 p-7 shadow-lg shadow-violet-100/40 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:bg-white/80 hover:shadow-xl hover:shadow-violet-200/50"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-2xl p-3 ${feature.color}`}>
                  <Icon size={25} />
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-violet-600"
                />
              </div>

              <h3 className="mt-7 text-xl font-bold text-slate-900">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {feature.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
