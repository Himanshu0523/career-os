import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BrainCircuit,
  Code2,
  GraduationCap,
  Heart,
  Target,
} from "lucide-react";

const PLATFORM_LINKS = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Assessments", to: "/assessments" },
  { label: "System Design", to: "/system-design" },
  { label: "Skill Gaps", to: "/skill-gaps" },
  { label: "Roadmaps", to: "/roadmaps" },
];

const ACCOUNT_LINKS = [
  { label: "Saved Projects", to: "/projects/saved" },
  { label: "Settings", to: "/settings" },
  { label: "Assessment History", to: "/assessments/history" },
];

const LEARNING_LINKS = [
  { label: "Mock Interviews", to: "/interviews/practice" },
  { label: "Career Catalog", to: "/careers" },
  { label: "Generate Roadmap", to: "/roadmaps/generate" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link to="/dashboard" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20">
                <BrainCircuit size={22} />
              </span>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Career<span className="text-violet-600">OS</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
              An AI-powered career companion for assessments, skill gaps,
              roadmaps, interviews, and verified credentials.
            </p>

            <div className="mt-6 flex items-center gap-2 text-slate-400">
              <Code2 size={18} />
              <GraduationCap size={18} />
              <Target className="text-violet-500" size={18} />
            </div>
          </div>

          {[
            { heading: "Platform", links: PLATFORM_LINKS },
            { heading: "Account", links: ACCOUNT_LINKS },
            { heading: "Learning", links: LEARNING_LINKS },
          ].map(({ heading, links }) => (
            <div key={heading}>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                {heading}
              </h2>
              <ul className="mt-5 space-y-3">
                {links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="inline-flex items-center gap-1 text-sm text-slate-600 transition hover:text-violet-700"
                    >
                      {link.label}
                      <ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} CareerOS. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5 text-sm text-slate-500">
            Built with <Heart size={14} className="fill-rose-500 text-rose-500" />{" "}
            for career growth
          </p>
        </div>
      </div>
    </footer>
  );
}