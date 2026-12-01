import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import AuthTokenBridge from "./components/AuthTokenBridge/AuthTokenBridge";
import Landing from "./components/Landing";
import RequireAuth from "./components/RequireAuth/RequireAuth";
import SchedulePage from "./components/SchedulePage";
import SignInPage from "./components/SignInPage/SignInPage";
import SignUpPage from "./components/SignUpPage/SignUpPage";

const ScheduleViewRedirect = () => {
  const { view } = useParams();
  return <Navigate to={`/dashboard/${view || "daily"}`} replace />;
};

const App = () => (
  <BrowserRouter>
    <AuthTokenBridge />
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />
      <Route path="/dashboard" element={<Navigate to="/dashboard/daily" replace />} />
      <Route
        path="/dashboard/:view"
        element={
          <RequireAuth>
            <SchedulePage />
          </RequireAuth>
        }
      />
      <Route path="/daily" element={<Navigate to="/dashboard/daily" replace />} />
      <Route path="/weekly" element={<Navigate to="/dashboard/weekly" replace />} />
      <Route path="/monthly" element={<Navigate to="/dashboard/monthly" replace />} />
      <Route path="/schedule" element={<Navigate to="/dashboard/daily" replace />} />
      <Route path="/schedule/:view" element={<ScheduleViewRedirect />} />
      <Route path="/weekly-schedule" element={<Navigate to="/dashboard/weekly" replace />} />
      <Route path="/monthly-schedule" element={<Navigate to="/dashboard/monthly" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
