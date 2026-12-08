
import { ArrowRight, Sparkles, Target, Rocket } from "lucide-react";
import { Link } from "react-router-dom";

export default function CTASection() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 px-7 py-16 text-center shadow-2xl shadow-violet-200/60 sm:px-12 lg:py-20">
        {/* Decorative background elements */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-pink-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-xl">
            <Sparkles size={16} />
            Your next chapter starts here
          </div>

          <h2 className="mt-7 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Ready to take control of your career?
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-indigo-100 sm:text-lg">
            Discover your strengths, build the right skills, and create a
            roadmap that moves you toward your career goals.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-semibold text-violet-700 shadow-lg transition hover:-translate-y-1 hover:bg-violet-50"
            >
              Get Started
              <ArrowRight size={18} />
            </Link>

            <a
              href="#how-it-works"
              className="rounded-xl border border-white/30 bg-white/10 px-7 py-4 font-semibold text-white backdrop-blur-xl transition hover:bg-white/20"
            >
              Learn More
            </a>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm text-indigo-100">
            <span className="inline-flex items-center gap-2">
              <Target size={17} />
              Clear career direction
            </span>
            <span className="inline-flex items-center gap-2">
              <Rocket size={17} />
              Actionable learning plan
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
