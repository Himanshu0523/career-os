import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import PublicRoute from "./features/auth/components/PublicRoute";

import CareerCatalogPage from "./features/careers/pages/CareerCatalogPage";
import CareerDetailsPage from "./features/careers/pages/CareerDetailsPage";

import AssessmentListPage from "./features/assessments/pages/AssessmentListPage";
import TakeAssessmentPage from "./features/assessments/pages/TakeAssessmentPage";
import AssessmentResultPage from "./features/assessments/pages/AssessmentResultPage";
import AssessmentHistoryPage from "./features/assessments/pages/AssessmentHistoryPage";

import SkillGapPage from "./features/skill-analysis/pages/SkillGapPage";
import SkillGapReportPage from "./features/skill-analysis/pages/SkillGapReportPage";
import SavedProjectsPage from "./features/projects/pages/SavedProjectsPage";

import RoadmapListPage from "./features/roadmaps/pages/RoadmapListPage";
import RoadmapDetailPage from "./features/roadmaps/pages/RoadmapDetailPage";
import LandingPage from "./features/landing/pages/LandingPage";

import { Link } from "react-router-dom";

function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-400">
            CareerOS
          </p>
          <h1 className="mt-3 text-3xl font-bold">
            Career Development Dashboard
          </h1>
          <p className="mt-2 text-slate-400">
            Build skills, explore career paths, and plan your professional growth.
          </p>
        </header>

        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/careers"
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500"
          >
            <h2 className="text-xl font-semibold">Career Catalog</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Explore career paths, browse categories, and discover roles.
            </p>
            <span className="mt-6 inline-block text-sm font-semibold text-indigo-400">
              Explore careers →
            </span>
          </Link>

          <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6 opacity-70">
            <h2 className="text-xl font-semibold">Skill Assessment</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Assess your current skills and identify areas to improve.
            </p>
            <span className="mt-6 inline-block text-sm text-slate-500">
              Coming in the next milestone
            </span>
          </article>

          <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6 opacity-70">
            <h2 className="text-xl font-semibold">Learning Roadmap</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Follow a structured plan toward your target career.
            </p>
            <span className="mt-6 inline-block text-sm text-slate-500">
              Coming in the next milestone
            </span>
          </article>
        </section>
      </div>
    </main>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/careers" element={<CareerCatalogPage />} />
          <Route path="/careers/:slug" element={<CareerDetailsPage />} />
          <Route path="/assessments" element={<AssessmentListPage />} />
          <Route path="/assessments/:assessmentId" element={<TakeAssessmentPage />} />
          <Route path="/assessments/result" element={<AssessmentResultPage />} />.
          <Route path="/assessments/history"  element={<AssessmentHistoryPage />} />
          <Route path="/skill-gaps" element={<SkillGapPage />} />
          <Route path="/skill-gaps/reports/:reportId" element={<SkillGapReportPage />} />
          <Route path="/roadmaps" element={<RoadmapListPage />} />
          <Route path="/roadmaps/:roadmapId" element={<RoadmapDetailPage />} />
          <Route path="/projects/saved" element={<SavedProjectsPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}