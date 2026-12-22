import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Dashboard from './pages/dashboard/Dashboard';
import StudyPlan from './pages/studyplan/StudyPlan';
import QuestionBank from './pages/questionbank/QuestionBank';
import AIPrep from './pages/questionbank/AIPrep';
import Resume from './pages/resume/Resume';
import MockInterview from './pages/mockinterview/MockInterview';
import Applications from './pages/applications/Applications';
import Assistant from './pages/assistant/Assistant';
import Analytics from './pages/analytics/Analytics';
import Notifications from './pages/notifications/Notifications';
import Profile from './pages/profile/Profile';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/study-plan" element={<StudyPlan />} />
          <Route path="/questions" element={<QuestionBank />} />
          <Route path="/ai-prep" element={<AIPrep />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/mock-interview" element={<MockInterview />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
