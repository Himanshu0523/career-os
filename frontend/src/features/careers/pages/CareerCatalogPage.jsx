
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCareerCategories,
  getCareers,
} from "../../../services/careerService";

export default function CareerCatalogPage() {
  const navigate = useNavigate();
  const [careers, setCareers] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load career categories once.
  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCareerCategories();
        setCategories(data);
      } catch (err) {
        console.error("Category loading failed:", err);
        setError("Unable to load career categories.");
      }
    }

    loadCategories();
  }, []);

  // Load careers whenever filters or page change.
  useEffect(() => {
    let cancelled = false;

    async function loadCareers() {
      setLoading(true);
      setError("");

      try {
        const data = await getCareers({
          page,
          page_size: 10,
          category_id: categoryId || undefined,
          search: search.trim() || undefined,
        });

        if (cancelled) return;

        setCareers(data.items || []);
        setTotalPages(data.total_pages || 0);
      } catch (err) {
        if (cancelled) return;

        console.error("Career loading failed:", err);
        setError(
          err.response?.data?.detail ||
          "Unable to load careers. Please try again."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCareers();

    return () => {
      cancelled = true;
    };
  }, [page, categoryId, search]);

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    // Search is already controlled by the input.
  }

  function handleCategoryChange(event) {
    setCategoryId(event.target.value);
    setPage(1);
  }

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">

        <header className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-indigo-400">
            Explore opportunities
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Career Catalog
          </h1>

          <p className="mt-3 max-w-2xl text-slate-400">
            Explore career paths, understand different roles, and discover
            opportunities aligned with your skills and interests.
          </p>
        </header>

        {/* Search and category filters */}
        <form
          onSubmit={handleSearch}
          className="mb-8 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:grid-cols-[1fr_260px_auto]"
        >
          <input
            type="search"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search careers..."
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
          />

          <select
            value={categoryId}
            onChange={handleCategoryChange}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
          >
            <option value="">All categories</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold transition hover:bg-indigo-500"
          >
            Search
          </button>
        </form>

        {/* Error state */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="py-16 text-center text-slate-400">
            Loading careers...
          </div>
        ) : careers.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
            <h2 className="text-xl font-semibold">
              No careers found
            </h2>
            <p className="mt-2 text-slate-400">
              Try changing your search or category filter.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                Available career paths
              </h2>

              <span className="text-sm text-slate-400">
                Page {page} of {totalPages}
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {careers.map((career) => (
                <article
                  key={career.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-indigo-500"
                >
                  <div className="mb-4">
                    <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                      {career.category?.name ||
                        career.category_name ||
                        "Career"}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold">
                    {career.title}
                  </h3>

                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                    {career.description || "Explore this career path."}
                  </p>

                  <div className="mt-5 border-t border-slate-800 pt-4">
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Experience level
                    </p>

                    <p className="mt-1 text-sm capitalize text-slate-300">
                      {career.experience_level || "Entry"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/careers/${career.slug}`)}
                    className="mt-5 w-full rounded-lg border border-indigo-500/50 px-4 py-2.5 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
                  >
                    View career details
                  </button>
                </article>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-slate-700 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-slate-400">
                {page} / {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-slate-700 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
