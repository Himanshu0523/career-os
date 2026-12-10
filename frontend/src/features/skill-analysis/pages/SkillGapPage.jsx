
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Brain,
  CheckCircle,
  RefreshCw,
  Target,
} from "lucide-react";

import { getCareers } from "../../../services/careerService";
import {
  analyzeSkillGap,
  getSkillGapReports,
} from "../../../services/skillGapService";

export default function SkillGapPage() {
  const navigate = useNavigate();

  const [careers, setCareers] = useState([]);
  const [careerId, setCareerId] = useState("");
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const [careerData, reportData] = await Promise.all([
          getCareers({ page: 1, page_size: 100 }),
          getSkillGapReports(),
        ]);

        if (active) {
          setCareers(careerData.items || []);
          setHistory(reportData || []);
        }
      } catch {
        if (active) {
          setError("Unable to load careers or previous reports.");
        }
      }
    }

    loadInitialData();

    return () => {
      active = false;
    };
  }, []);

  async function handleAnalyze() {
    if (!careerId) {
      setError("Please select a target career.");
      return;
    }

    setLoading(true);
    setError("");
    setReport(null);

    try {
      const result = await analyzeSkillGap(careerId);
      setReport(result);

      const updatedHistory = await getSkillGapReports();
      setHistory(updatedHistory || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Skill-gap analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <Brain className="text-violet-400" size={30} />
            <h1 className="text-3xl font-bold">AI Skill Gap Analysis</h1>
          </div>
          <p className="mt-2 text-slate-400">
            Discover which skills you need to develop for your target career.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <label className="mb-3 block font-medium">
            Select your target career
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={careerId}
              onChange={(event) => setCareerId(event.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            >
              <option value="">Choose a career</option>
              {careers.map((career) => (
                <option key={career.id} value={career.id}>
                  {career.title}
                </option>
              ))}
            </select>

            <button
              onClick={handleAnalyze}
              disabled={loading || !careerId}
              className="rounded-xl bg-violet-600 px-6 py-3 font-semibold hover:bg-violet-500 disabled:opacity-50"
            >
              {loading ? "Analyzing..." : "Analyze my skills"}
            </button>
          </div>

          {error && (
            <p className="mt-4 flex items-center gap-2 text-sm text-red-400">
              <AlertCircle size={17} />
              {error}
            </p>
          )}
        </section>

        {loading && (
          <div className="mt-8 flex items-center gap-3 text-slate-300">
            <RefreshCw className="animate-spin" />
            Comparing your skills with career requirements...
          </div>
        )}

        {report && (
          <section className="mt-8 space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Metric
                label="Career readiness"
                value={`${report.readiness_percentage}%`}
                icon={<Target />}
              />
              <Metric
                label="Matched skills"
                value={report.matched_skills}
                icon={<CheckCircle />}
              />
              <Metric
                label="Skills needing improvement"
                value={report.missing_skills}
                icon={<AlertCircle />}
              />
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-xl font-semibold">
                Readiness overview
              </h2>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-violet-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(report.readiness_percentage))
                    )}%`,
                  }}
                />
              </div>

              <p className="mt-3 text-slate-400">
                {report.summary}
              </p>

              <div className="mt-5 rounded-xl bg-slate-950 p-4">
                <h3 className="font-semibold text-violet-300">
                  AI career guidance
                </h3>
                <p className="mt-2 text-slate-300">
                  {report.ai_overview}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="mb-5 text-xl font-semibold">
                Skill-by-skill analysis
              </h2>

              <div className="space-y-4">
                {report.gaps.map((gap) => (
                  <div
                    key={gap.skill_id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-semibold">
                        {gap.skill_name}
                      </h3>

                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase">
                        {gap.priority} priority
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                      <p className="text-slate-400">
                        Current:{" "}
                        <span className="text-white">
                          {gap.current_level}
                        </span>
                      </p>
                      <p className="text-slate-400">
                        Required:{" "}
                        <span className="text-white">
                          {gap.required_level}
                        </span>
                      </p>
                    </div>

                    <p className="mt-3 text-sm text-slate-400">
                      {gap.recommendation}
                    </p>

                    {gap.is_required && (
                      <p className="mt-2 text-xs text-amber-400">
                        Required career skill
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="mb-4 text-xl font-semibold">
                Recommended action plan
              </h2>

              <div className="space-y-3">
                {report.action_plan?.map((action, index) => (
                  <div
                    key={`${action.skill}-${index}`}
                    className="flex gap-3 rounded-xl bg-slate-950 p-4"
                  >
                    <span className="font-bold text-violet-400">
                      {index + 1}.
                    </span>
                    <div>
                      <p className="font-medium">{action.skill}</p>
                      <p className="mt-1 text-sm text-slate-400">
                        {action.action}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Previous skill-gap reports
          </h2>

          {history.length === 0 ? (
            <p className="text-slate-400">
              No saved reports yet. Generate your first analysis above.
            </p>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(`/skill-gaps/reports/${item.id}`)}
                  className="flex w-full items-center justify-between rounded-xl bg-slate-950 p-4 text-left hover:bg-slate-800"
                >
                  <div>
                    <p className="font-medium">
                      Career analysis
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-violet-400">
                      {item.readiness_percentage}%
                    </span>
                    <ArrowRight size={18} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between text-slate-400">
        <span className="text-sm">{label}</span>
        {icon}
      </div>
      <p className="mt-3 text-3xl font-bold">{value}</p>
    </div>
  );
}
