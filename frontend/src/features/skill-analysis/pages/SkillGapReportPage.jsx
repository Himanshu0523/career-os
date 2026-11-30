
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getSkillGapReport } from "../../../services/skillGapService";

export default function SkillGapReportPage() {
  const { reportId } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReport() {
      try {
        const result = await getSkillGapReport(reportId);
        setReport(result);
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load this report."
        );
      }
    }

    loadReport();
  }, [reportId]);

  if (error) {
    return <main className="min-h-screen bg-slate-950 p-8 text-red-400">{error}</main>;
  }

  if (!report) {
    return <main className="min-h-screen bg-slate-950 p-8 text-white">Loading report...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/skill-gaps"
          className="text-violet-400 hover:underline"
        >
          ← Back to skill analysis
        </Link>

        <h1 className="mt-6 text-3xl font-bold">
          Saved Skill-Gap Report
        </h1>

        <p className="mt-2 text-slate-400">
          Generated: {new Date(report.created_at).toLocaleString()}
        </p>

        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">Career readiness</p>
          <p className="mt-2 text-4xl font-bold text-violet-400">
            {report.readiness_percentage}%
          </p>

          <p className="mt-4 text-slate-300">
            {report.ai_overview}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold">{report.total_required_skills}</p>
              <p className="text-xs text-slate-400">Total skills</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{report.matched_skills}</p>
              <p className="text-xs text-slate-400">Matched</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{report.missing_skills}</p>
              <p className="text-xs text-slate-400">Need improvement</p>
            </div>
          </div>
        </div>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Skill breakdown</h2>

          {report.items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-4"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-medium">
                  {item.skill_name || "Skill"}
                </span>
                <span className="text-sm text-violet-400">
                  {item.priority} priority
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-400">
                Current: {item.current_level} · Required: {item.required_level}
              </p>

              <p className="mt-2 text-sm text-slate-300">
                {item.recommendation}
              </p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
