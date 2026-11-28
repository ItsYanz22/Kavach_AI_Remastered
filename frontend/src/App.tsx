import React, { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/app/AppShell";
import { AuthProvider } from "@/auth/AuthContext";

// Lazy-loaded routes for code-splitting per target architecture
const HomePage = lazy(() => import("@/pages/HomePage"));
const WarRoom = lazy(() => import("@/pages/WarRoom"));
const AnalysisPage = lazy(() => import("@/pages/AnalysisPage"));
const DefensePage = lazy(() => import("@/pages/DefensePage"));
const ScamDetector = lazy(() => import("@/pages/ScamDetector"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const LearningModulesPage = lazy(() => import("@/pages/LearningModulesPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const SignupPage = lazy(() => import("@/pages/SignupPage"));
const SpikePage = lazy(() => import("@/pages/SpikePage"));
const NotFound = lazy(() => import("@/pages/NotFound"));

// Dev-only Design System Spec Page
const DesignSystemPage = lazy(() => import("@/app/DesignSystemPage"));
const EvalRunnerPage = lazy(() => import("@/pages/EvalRunnerPage"));

const queryClient = new QueryClient();

const LoadingFallback = () => (
  <div className="min-h-screen bg-ink-0 flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="h-6 w-6 border-2 border-line border-t-signal rounded-full animate-spin" />
      <span className="font-mono text-xs uppercase tracking-widest text-text-3">
        INITIALIZING_INSTRUMENT...
      </span>
    </div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Sonner />
        <BrowserRouter>
          <AppShell>
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/detector" element={<ScamDetector />} />
                <Route path="/scam-detector" element={<ScamDetector />} />
                <Route path="/url-check" element={<AnalysisPage />} />
                <Route path="/analysis" element={<AnalysisPage />} />
                <Route path="/war-room" element={<WarRoom />} />
                <Route path="/learning" element={<LearningModulesPage />} />
                <Route path="/progress" element={<DashboardPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/settings" element={<DefensePage />} />
                <Route path="/defense" element={<DefensePage />} />
                <Route path="/spike" element={<SpikePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/design" element={<DesignSystemPage />} />
                <Route path="/eval" element={<EvalRunnerPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AppShell>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
