import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthTokenBridge from "./components/AuthTokenBridge/AuthTokenBridge";
import Dashboard from "./components/Dashboard";
import DashboardPage from "./components/DashboardPage";
import Landing from "./components/Landing";
import MonthlyPage from "./components/MonthlyPage";
import MonthlySchedulePage from "./components/MonthlySchedulePage";
import RequireAuth from "./components/RequireAuth/RequireAuth";
import SchedulePage from "./components/SchedulePage";
import SignInPage from "./components/SignInPage/SignInPage";
import SignUpPage from "./components/SignUpPage/SignUpPage";
import WeeklyPage from "./components/WeeklyPage";
import WeeklySchedulePage from "./components/WeeklySchedulePage";

const App = () => (
  <BrowserRouter>
    <AuthTokenBridge />
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />
      <Route
        path="/daily"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/schedule"
        element={
          <RequireAuth>
            <SchedulePage />
          </RequireAuth>
        }
      />
      <Route
        path="/weekly"
        element={
          <RequireAuth>
            <WeeklyPage />
          </RequireAuth>
        }
      />
      <Route
        path="/weekly-schedule"
        element={
          <RequireAuth>
            <WeeklySchedulePage />
          </RequireAuth>
        }
      />
      <Route
        path="/monthly"
        element={
          <RequireAuth>
            <MonthlyPage />
          </RequireAuth>
        }
      />
      <Route
        path="/monthly-schedule"
        element={
          <RequireAuth>
            <MonthlySchedulePage />
          </RequireAuth>
        }
      />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardPage />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
