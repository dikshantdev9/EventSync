import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation } from
'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { RouteGuard } from './components/RouteGuard';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Events } from './pages/Events';
import { EventDetails } from './pages/EventDetails';
import { CreateEvent } from './pages/CreateEvent';
import { StudentDashboard } from './pages/StudentDashboard';
import { OrganizerDashboard } from './pages/OrganizerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { NotFound } from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-full w-full flex-col bg-ink-50">
          <ScrollToTop />
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/events" element={<Events />} />
              <Route
                path="/events/new"
                element={
                <RouteGuard roles={['ORGANIZER', 'ADMIN']}>
                    <CreateEvent />
                  </RouteGuard>
                } />
              
              <Route path="/events/:id" element={<EventDetails />} />
              <Route
                path="/dashboard/student"
                element={
                <RouteGuard roles={['STUDENT']}>
                    <StudentDashboard />
                  </RouteGuard>
                } />
              
              <Route
                path="/dashboard/organizer"
                element={
                <RouteGuard roles={['ORGANIZER', 'ADMIN']}>
                    <OrganizerDashboard />
                  </RouteGuard>
                } />
              
              <Route
                path="/dashboard/admin"
                element={
                <RouteGuard roles={['ADMIN']}>
                    <AdminDashboard />
                  </RouteGuard>
                } />
              
              <Route path="/dashboard" element={<Navigate to="/dashboard/student" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
          <Footer />
          <Toaster position="top-right" richColors closeButton />
        </div>
      </AuthProvider>
    </BrowserRouter>);

}