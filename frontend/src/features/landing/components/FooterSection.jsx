import {
  ArrowUpRight,
  BrainCircuit,
  Briefcase,
  Code2,
  Heart,
  Mail,
} from "lucide-react";
import { Link } from "react-router-dom";

const footerLinks = {
  Platform: [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Architecture", href: "#architecture" },
  ],
  Account: [
    { label: "Sign In", href: "/login", internal: true },
    { label: "Create Account", href: "/register", internal: true },
  ],
};

export default function FooterSection() {
  return (
    <footer className="border-t border-white/70 bg-white/40 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-6 pb-8 pt-16 lg:px-10">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 p-2.5 text-white shadow-lg shadow-violet-200">
                <BrainCircuit size={25} />
              </div>
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                Career<span className="text-violet-600">OS</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-600">
              Your AI-powered career development companion. Discover your
              direction, develop your skills, and move forward with confidence.
            </p>

            <div className="mt-6 flex gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="rounded-xl border border-slate-200 bg-white/70 p-3 text-slate-600 transition hover:border-violet-200 hover:text-violet-600"
              >
                <Code2 size={19} />
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="rounded-xl border border-slate-200 bg-white/70 p-3 text-slate-600 transition hover:border-violet-200 hover:text-violet-600"
              >
                <Briefcase size={19} />
              </a>

              <a
                href="mailto:contact@careeros.example"
                aria-label="Email"
                className="rounded-xl border border-slate-200 bg-white/70 p-3 text-slate-600 transition hover:border-violet-200 hover:text-violet-600"
              >
                <Mail size={19} />
              </a>
            </div>
          </div>

          {/* Footer links */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="font-bold text-slate-900">{heading}</h3>

              <ul className="mt-5 space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.internal ? (
                      <Link
                        to={link.href}
                        className="inline-flex items-center gap-1 text-sm text-slate-600 transition hover:text-violet-600"
                      >
                        {link.label}
                        <ArrowUpRight size={14} />
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm text-slate-600 transition hover:text-violet-600"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-200/70 pt-7 text-center sm:flex-row sm:text-left">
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