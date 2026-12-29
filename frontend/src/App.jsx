import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthTokenBridge from "./components/AuthTokenBridge/AuthTokenBridge";
import DashboardPage from "./components/DashboardPage";
import GoogleCalendarImportPrompt from "./components/GoogleCalendarImportPrompt";
import Landing from "./components/Landing";
import JournalPage from "./components/JournalPage";
import RequireAuth from "./components/RequireAuth/RequireAuth";
import SchedulePage from "./components/SchedulePage";
import SignInPage from "./components/SignInPage/SignInPage";
import SignUpPage from "./components/SignUpPage/SignUpPage";

const App = () => (
  <BrowserRouter>
    <AuthTokenBridge />
    <GoogleCalendarImportPrompt />
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />
      <Route path="/dashboard" element={<Navigate to="/dashboard/daily" replace />} />
      <Route
        path="/dashboard/:view"
        element={
          <RequireAuth>
            <DashboardPage />
          </RequireAuth>
        }
      />
      <Route path="/journal" element={<Navigate to="/journal/daily" replace />} />
      <Route
        path="/journal/:view"
        element={
          <RequireAuth>
            <JournalPage />
          </RequireAuth>
        }
      />
      <Route path="/schedule" element={<Navigate to="/schedule/daily" replace />} />
      <Route
        path="/schedule/:view"
        element={
          <RequireAuth>
            <SchedulePage />
          </RequireAuth>
        }
      />
      <Route path="/daily" element={<Navigate to="/dashboard/daily" replace />} />
      <Route path="/weekly" element={<Navigate to="/dashboard/weekly" replace />} />
      <Route path="/monthly" element={<Navigate to="/dashboard/monthly" replace />} />
      <Route path="/weekly-schedule" element={<Navigate to="/schedule/weekly" replace />} />
      <Route path="/monthly-schedule" element={<Navigate to="/schedule/monthly" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
