import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RootLayout from './components/RootLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import './App.css';

const About = lazy(() => import('./pages/About'));
const TitlesList = lazy(() => import('./pages/TitlesList'));
const TitleDetails = lazy(() => import('./pages/TitleDetails'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Plans = lazy(() => import('./pages/Plans'));
const Profile = lazy(() => import('./pages/Profile'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Offline = lazy(() => import('./pages/Offline'));

function PageFallback() {
  return <div className="page state" style={{ padding: '2rem' }}>Loading…</div>;
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<RootLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="titles" element={<TitlesList />} />
            <Route path="titles/:id" element={<TitleDetails />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route element={<ProtectedRoute />}>
              <Route path="plans" element={<Plans />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
            <Route path="offline" element={<Offline />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;