
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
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

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-8"
      >
        <div>
          <h1 className="text-3xl font-bold">Create your CareerOS account</h1>
          <p className="mt-2 text-sm text-slate-400">
            Start building your career roadmap.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-950 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <label className="block text-sm">
          Full name
          <input
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
          />
        </label>

        <label className="block text-sm">
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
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
            onChange={handleChange}
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 p-3 font-semibold hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="text-center text-sm text-slate-400">
          Already registered? <Link className="text-indigo-400" to="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}
