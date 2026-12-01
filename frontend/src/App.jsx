import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";

import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { StudentDashboard } from "./pages/StudentDashboard";
import { FacultyDashboard } from "./pages/FacultyDashboard";
import { StudentProfile } from "./pages/StudentProfile";
import { DataEntry } from "./pages/DataEntry";
import { PredictionHistory } from "./pages/PredictionHistory";
import { CounsellingPage } from "./pages/CounsellingPage";
import { InterventionsPage } from "./pages/InterventionsPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { ReportsPage } from "./pages/ReportsPage";
import { ProcessWorkflow } from "./pages/ProcessWorkflow";
import { ModelComparison } from "./pages/ModelComparison";
import { NoveltyContribution } from "./pages/NoveltyContribution";
import { MathematicalProofs } from "./pages/MathematicalProofs";
import { InterventionAllotment } from "./pages/InterventionAllotment";
import "./App.css";

const DashboardRouter = () => {
  const { isStudent } = useAuth();
  return isStudent ? <StudentDashboard /> : <FacultyDashboard />;
};

const AppLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 antialiased">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Application Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <DashboardRouter />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/students"
            element={
              <ProtectedRoute allowedRoles={["Faculty", "Admin"]}>
                <AppLayout>
                  <FacultyDashboard />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/students/:id"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <StudentProfile />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <StudentProfile />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/data-entry"
            element={
              <ProtectedRoute allowedRoles={["Faculty", "Admin"]}>
                <AppLayout>
                  <DataEntry />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/predictions"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <PredictionHistory />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/counselling"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <CounsellingPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/interventions"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <InterventionsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/feedback"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <FeedbackPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={["Faculty", "Admin"]}>
                <AppLayout>
                  <AnalyticsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={["Faculty", "Admin"]}>
                <AppLayout>
                  <ReportsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Research, Empirical Benchmark & Mathematical Review Routes */}
          <Route
            path="/pipeline"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <ProcessWorkflow />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/model-comparison"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <ModelComparison />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/novelty"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <NoveltyContribution />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/math-proofs"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <MathematicalProofs />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/allotment"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <InterventionAllotment />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
