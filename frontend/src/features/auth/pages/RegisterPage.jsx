import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LayoutDashboard,
  MonitorSmartphone,
  Puzzle,
  Route,
  ChevronDown,
  Briefcase,
} from "lucide-react";
import { useAuth } from "../../../context/useAuth";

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

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
    career_track: "Full-Stack Engineer",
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

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the Terms of Service and Privacy Policy to continue.");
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
    <main className="min-h-screen bg-radial-[at_top_left] from-purple-100 via-white to-blue-50 text-slate-900">
      
      {/* Top Navigation Bar */}
      <div className="w-full bg-linear-to-r from-[#fdf4f8] to-[#f0f5ff] px-4 py-4 sm:px-8">
        <nav className="mx-auto flex w-full max-w-300 items-center justify-between rounded-2xl bg-white/80 px-6 py-3 shadow-sm backdrop-blur-md border border-white/50">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white shadow-sm">
                <LayoutDashboard size={18} />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Career<span className="text-violet-600">OS</span>
              </span>
            </Link>
            <div className="hidden h-6 w-px bg-slate-200 sm:block" />
            <Link to="/" className="hidden items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 sm:flex">
              <ArrowLeft size={16} />
              Back to Home
            </Link>
          </div>

          <div className="text-sm font-medium text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-violet-600 hover:text-violet-700">
              Sign in
            </Link>
          </div>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="mx-auto flex w-full max-w-300 flex-col items-center justify-between gap-12 px-6 py-12 lg:flex-row lg:items-center lg:gap-8 lg:py-16">
        
        {/* Left Column: Value Proposition & Features */}
        <section className="flex w-full flex-col lg:w-1/2 lg:pr-10">
          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-[3.25rem]">
            Build your <span className="text-violet-600">measurable</span><br />
            career journey
          </h1>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-slate-600">
            Bridge your skill gaps, master in-demand technologies, and land your target role with an AI-guided development path.
          </p>

          <div className="mt-10 space-y-4">
            {/* Feature 1 */}
            <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm shadow-slate-200/50">
              <div className="flex items-center gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                  <MonitorSmartphone size={24} />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-slate-900">
                    <span className="text-slate-500 mr-1">1.</span> Assess Your Skills
                  </h3>
                  <p className="mt-1 text-[14px] text-slate-500">
                    Take technical assessments across Full-Stack, AI/ML, and System Design.
                  </p>
                </div>
              </div>
              <span className="hidden shrink-0 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600 sm:block ml-4">
                30+ Assessments
              </span>
            </div>

            {/* Feature 2 */}
            <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm shadow-slate-200/50">
              <div className="flex items-center gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-600">
                  <Puzzle size={24} />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-slate-900">
                    <span className="text-slate-500 mr-1">2.</span> Uncover Skill Gaps
                  </h3>
                  <p className="mt-1 text-[14px] text-slate-500">
                    Map your performance against real-world industry benchmarks.
                  </p>
                </div>
              </div>
              <span className="hidden shrink-0 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-600 sm:block ml-4">
                Role-Matched
              </span>
            </div>

            {/* Feature 3 */}
            <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm shadow-slate-200/50">
              <div className="flex items-center gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <Route size={24} />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-slate-900">
                    <span className="text-slate-500 mr-1">3.</span> Follow Your AI Roadmap
                  </h3>
                  <p className="mt-1 text-[14px] text-slate-500">
                    Unlock a personalized 4-week learning path and capstone project.
                  </p>
                </div>
              </div>
              <span className="hidden shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 sm:block ml-4">
                Milestone-Based
              </span>
            </div>
          </div>
        </section>

        {/* Right Column: Register Card */}
        <section className="w-full max-w-120 rounded-3xl bg-white p-8 shadow-xl shadow-violet-100 border border-white sm:p-10 lg:w-120">
          <div className="mx-auto w-full">
            <h2 className="text-[28px] font-bold text-slate-900">Create your account</h2>
            <p className="mt-1.5 text-[15px] text-slate-500">
              Get started with your free CareerOS account today.
            </p>

            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            {infoMessage && (
              <p className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-violet-700">
                {infoMessage}
              </p>
            )}

            {/* Social Buttons */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSocialUnavailable("Google")}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[13px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <span className="text-lg font-bold text-[#ea4335]">G</span>
                Sign up with Google
              </button>
              <button
                type="button"
                onClick={() => handleSocialUnavailable("GitHub")}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[13px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <svg className="h-4.5 w-4.5" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
                Sign up with GitHub
              </button>
            </div>

            <div className="my-6 flex items-center gap-4 text-[12px] font-medium tracking-wide text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>OR REGISTER WITH EMAIL</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label htmlFor="full_name" className="block text-[14px] font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 shadow-sm outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-[14px] font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  required
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 shadow-sm outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                />
              </div>

              {/* Target Career Track (Dropdown) */}
              <div>
                <label htmlFor="career_track" className="block text-[14px] font-semibold text-slate-700">
                  Target Career Track
                </label>
                <div className="relative mt-1.5">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Briefcase size={16} />
                  </div>
                  <select
                    id="career_track"
                    name="career_track"
                    value={form.career_track}
                    onChange={handleChange}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-[15px] text-slate-900 shadow-sm outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                  >
                    <option value="Full-Stack Engineer">Full-Stack Engineer</option>
                    <option value="AI/ML Engineer">AI/ML Engineer</option>
                    <option value="Data Scientist">Data Scientist</option>
                    <option value="Cloud Architect">Cloud Architect</option>
                    <option value="Product Manager">Product Manager</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>

              {/* Passwords */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="password" className="block text-[14px] font-semibold text-slate-700">
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-10 text-[15px] text-slate-900 shadow-sm outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="confirm_password" className="block text-[14px] font-semibold text-slate-700">
                    Confirm Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="confirm_password"
                      type={showPassword ? "text" : "password"}
                      name="confirm_password"
                      value={form.confirm_password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 shadow-sm outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    />
                  </div>
                </div>
              </div>
              
              {/* Password Strength Indicator (Subtle) */}
              <div className="flex items-center gap-2">
                 <div className="flex h-1 flex-1 gap-1">
                    {[1, 2, 3, 4].map((segment) => (
                      <div
                        key={segment}
                        className={`h-full flex-1 rounded-full transition ${
                          strength.score >= segment
                            ? strength.score >= 3
                              ? "bg-emerald-500"
                              : "bg-amber-400"
                            : "bg-slate-200"
                        }`}
                      />
                    ))}
                 </div>
                 <span className="text-[11px] text-slate-500 w-16 text-right">{strength.label}</span>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                />
                <label htmlFor="terms" className="text-[13px] text-slate-600">
                  I agree to the{" "}
                  <a href="#" className="font-medium text-violet-600 hover:underline">Terms of Service</a>{" "}
                  and{" "}
                  <a href="#" className="font-medium text-violet-600 hover:underline">Privacy Policy</a>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#7c3aed] to-[#4f46e5] px-4 py-3.5 text-[15px] font-semibold text-white shadow-md shadow-violet-200 transition hover:from-[#6d28d9] hover:to-[#4338ca] disabled:opacity-60 mt-2"
              >
                {loading ? "Creating account..." : "Create Account"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-6 text-center text-[14px] text-slate-500">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-violet-600 hover:text-violet-700">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}