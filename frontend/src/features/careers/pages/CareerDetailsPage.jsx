
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCareerBySlug } from "../../../services/careerService";

export default function CareerDetailsPage() {
  const { slug } = useParams();

  const [career, setCareer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCareer() {
      try {
        setLoading(true);
        setError("");

        const data = await getCareerBySlug(slug);

        if (!cancelled) {
          setCareer(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.detail || "Unable to load career details."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCareer();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return <main className="min-h-screen bg-slate-950 p-10 text-white">Loading career details...</main>;
  }

  if (error || !career) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        <p className="text-red-400">{error || "Career not found."}</p>
        <Link to="/careers" className="mt-4 inline-block text-indigo-400">
          Back to careers
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link to="/careers" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← Back to Career Catalog
        </Link>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <p className="text-sm font-medium text-indigo-400">
            {career.category?.name || career.category_name || "Career"}
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            {career.title}
          </h1>

          <p className="mt-5 leading-7 text-slate-300">
            {career.description || "No description available."}
          </p>

          <div className="mt-8">
            <h2 className="text-lg font-semibold">Experience level</h2>
            <p className="mt-2 capitalize text-slate-400">
              {career.experience_level || "Entry"}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
