import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ClipboardCheck,
  Eye,
  EyeOff,
  LineChart,
  Map,
} from "lucide-react";
import { useAuth } from "../../../context/useAuth";
import BrandLogo from "../../../components/common/BrandLogo";

function evaluatePasswordStrength(password) {
  let score = 0;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) return { score: 0, label: "Min. 12 characters" };
  if (password.length < 12) return { score: 1, label: "Too short" };
  if (score <= 2) return { score: 2, label: "Fair password" };
  if (score === 3) return { score: 3, label: "Good password" };
  return { score: 4, label: "Strong password" };
}

const toolkitItems = [
  {
    icon: ClipboardCheck,
    title: "Skill Assessment",
    description: "Evaluate current proficiency with structured technical quizzes.",
    iconStyle: "bg-violet-100 text-violet-600",
  },
  {
    icon: LineChart,
    title: "Skill Gap Analysis",
    description: "Compare your skill profile against target career requirements.",
    iconStyle: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: Map,
    title: "Interactive Career Roadmap",
    description: "Follow weekly phases and build portfolio-ready projects.",
    iconStyle: "bg-amber-100 text-amber-600",
  },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = useMemo(
    () => evaluatePasswordStrength(form.password),
    [form.password]
  );

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setInfoMessage("");

    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the Terms & Privacy Policy to continue.");
      return;
    }

    try {
      setLoading(true);
      await register(form);
      navigate("/login", {
        state: { message: "Account created. Please log in." },
      });
    } catch (err) {
      setError(
        err.response?.data?.detail || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSocialUnavailable = (provider) => {
    setError("");
    setInfoMessage(
      `${provider} sign-up is not configured yet. Please register with your email below.`
    );
  };

  return (
    <main className="grid min-h-screen bg-white text-slate-900 lg:grid-cols-2">
      {/* Left: Registration Form */}
      <section className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div>
          <BrandLogo to="/" />
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          {/* Stepper */}
          <div className="mb-5">
            <p className="text-xs font-semibold text-slate-500">
              Step 1 of 3: Account Setup
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <div className="h-1.5 rounded-full bg-violet-600" />
              <div className="h-1.5 rounded-full bg-slate-200" />
              <div className="h-1.5 rounded-full bg-slate-200" />
            </div>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Create your CareerOS account
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Start building your personalised career roadmap.
          </p>

          {infoMessage && (
            <p className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-violet-700">
              {infoMessage}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={() => handleSocialUnavailable("Google")}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <span className="font-bold text-rose-500">G</span>
              Sign up with Google
            </button>

            <button
              type="button"
              onClick={() => handleSocialUnavailable("LinkedIn")}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <span className="rounded bg-sky-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                in
              </span>
              Sign up with LinkedIn
            </button>
          </div>

          <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>or sign up with email</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Full Name
              </label>
              <input
                id="register-name"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Alex Rivera"
                required
                minLength={2}
                maxLength={120}
                autoComplete="name"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Choose Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 12 characters"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 shadow-xs outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {/* Password strength indicator */}
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((segment) => (
                  <div
                    key={segment}
                    className={`h-1 rounded-full transition ${
                      strength.score >= segment
                        ? strength.score >= 3
                          ? "bg-emerald-500"
                          : "bg-amber-400"
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                <span>Password Strength</span>
                <span
                  className={
                    strength.score >= 3
                      ? "font-medium text-emerald-600"
                      : "text-slate-500"
                  }
                >
                  {strength.label}
                </span>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-violet-600"
              />
              <span>
                I agree to the{" "}
                <span className="font-medium text-violet-600">
                  Terms &amp; Privacy Policy
                </span>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Free Account"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              className="font-semibold text-violet-600 hover:text-violet-700"
              to="/login"
            >
              Log in
            </Link>
          </p>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} CareerOS
        </p>
      </section>

      {/* Right: AI Toolkit Showcase */}
      <aside className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-violet-100 via-indigo-50 to-sky-100 p-12 lg:flex">
        <div className="pointer-events-none absolute -left-20 top-14 h-72 w-72 rounded-full bg-violet-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-10 h-80 w-80 rounded-full bg-sky-300/30 blur-3xl" />

        <div className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white/65 p-7 shadow-xl shadow-violet-200/40 backdrop-blur-2xl">
          <h2 className="text-center text-xl font-bold text-slate-900">
            Your AI Toolkit awaits
          </h2>
          <p className="mt-1.5 text-center text-xs text-slate-500">
            Explore your career path with structured guidance
          </p>

          <div className="mt-6 space-y-3.5">
            {toolkitItems.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white bg-white/85 p-4 shadow-xs"
                >
                  <div className={`rounded-xl p-2.5 ${item.iconStyle}`}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </aside>
    </main>
  );
}
