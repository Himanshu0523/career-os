import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  LineChart,
  Sparkles,
  Target,
  UserCheck,
} from "lucide-react";
import { useAuth } from "../../../context/useAuth";
import BrandLogo from "../../../components/common/BrandLogo";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setInfoMessage("");

    try {
      setLoading(true);
      await login(form);
      const destination = location.state?.from?.pathname || "/dashboard";
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail || "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSocialUnavailable = (provider) => {
    setError("");
    setInfoMessage(
      `${provider} sign-in is not configured yet. Please sign in with your email and password.`
    );
  };

  return (
    <main className="grid min-h-screen bg-white text-slate-900 lg:grid-cols-2">
      {/* Left: Login Form */}
      <section className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div>
          <BrandLogo to="/" />
        </div>

        <div className="mx-auto my-10 w-full max-w-md">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Continue mapping your career journey.
          </p>

          {location.state?.message && (
            <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              {location.state.message}
            </p>
          )}

          {infoMessage && (
            <p className="mt-5 rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-violet-700">
              {infoMessage}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {/* OAuth buttons */}
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => handleSocialUnavailable("Google")}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <span className="font-bold text-rose-500">G</span>
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => handleSocialUnavailable("LinkedIn")}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <span className="rounded bg-sky-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                in
              </span>
              Continue with LinkedIn
            </button>
          </div>

          <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>or with email</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                name="email"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInfoMessage(
                      "Use the password you created during registration to sign in."
                    )
                  }
                  className="text-xs font-medium text-violet-600 hover:text-violet-700"
                >
                  Forgot?
                </button>
              </div>

              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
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
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In to CareerOS"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to CareerOS?{" "}
            <Link
              className="font-semibold text-violet-600 hover:text-violet-700"
              to="/register"
            >
              Create an account
            </Link>
          </p>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} CareerOS
        </p>
      </section>

      {/* Right: Pastel Glassmorphic Showcase */}
      <aside className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-violet-100 via-indigo-50 to-sky-100 p-12 lg:flex">
        <div className="pointer-events-none absolute -left-20 top-12 h-72 w-72 rounded-full bg-violet-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-10 h-80 w-80 rounded-full bg-sky-300/30 blur-3xl" />

        <div className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white/65 p-6 shadow-xl shadow-violet-200/40 backdrop-blur-2xl">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>AI Career Path: 68% Complete</span>
            <ChevronRight size={15} className="text-slate-400" />
          </div>

          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-200/80">
            <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-violet-600 to-indigo-500" />
          </div>

          {/* Connected milestone preview */}
          <div className="relative mt-6 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2.5 rounded-2xl border border-white bg-white/85 p-3 shadow-xs">
              <span className="rounded-lg bg-violet-100 p-1.5 text-violet-600">
                <UserCheck size={15} />
              </span>
              <span className="text-xs font-semibold text-slate-700">
                Create Profile
              </span>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-white bg-white/85 p-3 shadow-xs">
              <span className="rounded-lg bg-blue-100 p-1.5 text-blue-600">
                <Target size={15} />
              </span>
              <span className="text-xs font-semibold text-slate-700">
                Skill Assessment
              </span>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-white bg-white/85 p-3 shadow-xs">
              <span className="rounded-lg bg-emerald-100 p-1.5 text-emerald-600">
                <LineChart size={15} />
              </span>
              <span className="text-xs font-semibold text-slate-700">
                Skill Gap
              </span>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-white bg-white/85 p-3 shadow-xs">
              <span className="rounded-lg bg-amber-100 p-1.5 text-amber-600">
                <Compass size={15} />
              </span>
              <span className="text-xs font-semibold text-slate-700">
                Career Roadmap
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-10 max-w-md text-center">
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/60 px-3 py-1 text-xs font-semibold text-violet-700">
            <Sparkles size={13} />
            Structured Growth
          </div>

          <h2 className="text-2xl font-bold leading-snug text-slate-900">
            Turn career confusion into a{" "}
            <span className="text-violet-600">measurable journey</span>
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Assess your skills, identify priority gaps, and track real-world
            projects toward your target tech role.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <span className="rounded-full bg-violet-100 px-3.5 py-1 text-xs font-semibold text-violet-700">
              Engineering
            </span>
            <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-semibold text-emerald-700">
              Data &amp; AI
            </span>
            <span className="rounded-full bg-amber-100 px-3.5 py-1 text-xs font-semibold text-amber-700">
              Cloud &amp; Product
            </span>
          </div>
        </div>
      </aside>
    </main>
  );
}
