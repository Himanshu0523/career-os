
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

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

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-8"
      >
        <div>
          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-400">
            Continue your career development journey.
          </p>
        </div>

        {location.state?.message && (
          <p className="rounded-lg bg-green-950 p-3 text-sm text-green-300">
            {location.state.message}
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-950 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <label className="block text-sm">
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            required
            autoComplete="email"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
          />
        </label>

        <label className="block text-sm">
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
            required
            autoComplete="current-password"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 p-3 font-semibold hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Log in"}
        </button>

        <p className="text-center text-sm text-slate-400">
          New to CareerOS? <Link className="text-indigo-400" to="/register">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
