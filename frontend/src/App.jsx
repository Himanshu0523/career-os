import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import PublicRoute from "./features/auth/components/PublicRoute";

import DashboardPage from "./features/dashboard/pages/DashboardPage";
import CareerCatalogPage from "./features/careers/pages/CareerCatalogPage";
import CareerDetailsPage from "./features/careers/pages/CareerDetailsPage";

import AssessmentListPage from "./features/assessments/pages/AssessmentListPage";
import PreStartAssessment from "./features/assessments/pages/PreStartAssessment";
import TakeAssessmentPage from "./features/assessments/pages/TakeAssessmentPage";
import AssessmentResultPage from "./features/assessments/pages/AssessmentResultPage";
import AssessmentReviewPage from "./features/assessments/pages/AssessmentReviewPage";
import AssessmentHistoryPage from "./features/assessments/pages/AssessmentHistoryPage";
import SystemDesignListPage from "./features/system-design/pages/SystemDesignListPage";
import SystemDesignPage from "./features/system-design/pages/SystemDesignPage";

import SkillGapPage from "./features/skill-analysis/pages/SkillGapPage";
import SkillGapReportPage from "./features/skill-analysis/pages/SkillGapReportPage";
import MockInterviewPage from "./features/interviews/pages/MockInterviewPage";
import SavedProjectsPage from "./features/projects/pages/SavedProjectsPage";
import VerifyCredentialPage from "./features/credentials/pages/VerifyCredentialPage";
import SettingsPage from "./features/profile/pages/SettingsPage";

import AppLayout from "./components/layout/AppLayout";

import RoadmapListPage from "./features/roadmaps/pages/RoadmapListPage";
import RoadmapDetailPage from "./features/roadmaps/pages/RoadmapDetailPage";
import GenerateRoadmapPage from "./features/roadmaps/pages/GenerateRoadmapPage";
import LandingPage from "./features/landing/pages/LandingPage";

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
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/careers" element={<CareerCatalogPage />} />
            <Route path="/careers/:slug" element={<CareerDetailsPage />} />
            <Route path="/assessments" element={<AssessmentListPage />} />
            <Route path="/system-design" element={<SystemDesignListPage />} />
            <Route
              path="/assessments/system-design/:promptId"
              element={<SystemDesignPage />}
            />
            <Route
              path="/assessments/:assessmentId"
              element={<PreStartAssessment />}
            />
            <Route
              path="/assessments/result"
              element={<AssessmentResultPage />}
            />
            <Route
              path="/assessments/review"
              element={<AssessmentReviewPage />}
            />
            <Route
              path="/assessments/history"
              element={<AssessmentHistoryPage />}
            />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/skill-gaps" element={<SkillGapPage />} />
            <Route
              path="/skill-gaps/reports/:reportId"
              element={<SkillGapReportPage />}
            />
            <Route path="/interviews/practice" element={<MockInterviewPage />} />
            <Route path="/roadmaps" element={<RoadmapListPage />} />
            <Route path="/roadmaps/generate" element={<GenerateRoadmapPage />} />
            <Route path="/roadmaps/:roadmapId" element={<RoadmapDetailPage />} />
            <Route path="/projects/saved" element={<SavedProjectsPage />} />
          </Route>

          <Route
            path="/assessments/:assessmentId/take"
            element={<TakeAssessmentPage />}
          />
        </Route>

        <Route
          path="/verify/:credentialCode"
          element={<VerifyCredentialPage />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
