
import {
  UserRound,
  ClipboardCheck,
  BrainCircuit,
  Rocket,
  ArrowDown,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description:
      "Sign up and share your interests, education, experience, and career goals.",
    icon: UserRound,
    color: "bg-violet-100 text-violet-600",
  },
  {
    number: "02",
    title: "Assess Your Skills",
    description:
      "Evaluate your current knowledge and identify your strengths and improvement areas.",
    icon: ClipboardCheck,
    color: "bg-blue-100 text-blue-600",
  },
  {
    number: "03",
    title: "Get Your AI Roadmap",
    description:
      "Understand your skill gaps and receive a structured plan for your target career.",
    icon: BrainCircuit,
    color: "bg-pink-100 text-pink-600",
  },
  {
    number: "04",
    title: "Learn, Build & Grow",
    description:
      "Complete learning milestones, build projects, and track your career progress.",
    icon: Rocket,
    color: "bg-emerald-100 text-emerald-600",
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl px-6 py-24 lg:px-10"
    >
      <div className="mx-auto mb-16 max-w-2xl text-center">
        <span className="inline-flex rounded-full border border-violet-200 bg-white/60 px-4 py-2 text-sm font-semibold text-violet-700 backdrop-blur-xl">
          Simple Process
        </span>

        <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Your career journey,
          <span className="block bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">
            step by step
          </span>
        </h2>

        <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
          A structured process that helps you move from understanding your
          current skills to building your future career.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <article
              key={step.number}
              className="relative rounded-3xl border border-white/80 bg-white/55 p-7 shadow-lg shadow-violet-100/40 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:bg-white/80"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold text-violet-200">
                  {step.number}
                </span>

                <div className={`rounded-2xl p-3 ${step.color}`}>
                  <Icon size={25} />
                </div>
              </div>

              <h3 className="mt-8 text-xl font-bold text-slate-900">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {step.description}
              </p>

              {index !== steps.length - 1 && (
                <ArrowDown
                  size={18}
                  className="absolute -bottom-6 left-1/2 z-10 -translate-x-1/2 text-violet-400 lg:hidden"
                />
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
