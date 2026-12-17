import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PublisherSidebar from './components/PublisherSidebar';
import GeminiChatbot from './components/GeminiChatbot';
import {
  fetchProjects,
  createProject,
  deleteProject,
} from './services/projectService';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./auth/LoginPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const HelpLegalPage = lazy(() => import('./pages/HelpLegalPage'));
const ClientHome = lazy(() => import('./pages/client/ClientHome'));
const ClientProjectDetails = lazy(() =>
  import('./pages/client/ClientProjectDetails')
);
const ClientBookmarks = lazy(() => import('./pages/client/ClientBookmarks'));
const ClientBookings = lazy(() => import('./pages/client/ClientBookings'));
const FollowingFeed = lazy(() => import('./pages/client/FollowingFeed'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const PublisherDashboard = lazy(() =>
  import('./pages/publisher/PublisherDashboard')
);
const PublishProject = lazy(() => import('./pages/publisher/PublishProject'));
const PublisherProjects = lazy(() =>
  import('./pages/publisher/PublisherProjects')
);
const PublisherBookings = lazy(() =>
  import('./pages/publisher/PublisherBookings')
);
const PublisherSettings = lazy(() =>
  import('./pages/publisher/PublisherSettings')
);

function ClientLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-[#fafafa]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function SharedLayout({ children }) {
  const { user } = useAuth();
  if (user?.role === 'PUBLISHER') {
    return <PublisherSidebar>{children}</PublisherSidebar>;
  }
  return <ClientLayout>{children}</ClientLayout>;
}

export default function App() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchProjects().then(setProjects);
  }, []);

  const handleCreateProject = async (data) => {
    const created = await createProject(data);
    setProjects((prev) => [created, ...prev]);
    return created;
  };

  const handleDeleteProject = async (id) => {
    const updated = await deleteProject(id);
    setProjects(updated);
  };

  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#050505] text-sm text-[#a7a6a6]">
                Loading AI Showcase...
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <OnboardingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <SharedLayout>
                      <NotificationsPage />
                    </SharedLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/help"
                element={
                  <HelpLegalPage
                    title="Help & Support"
                    content="Need help booking an AI project or publishing your demo video? Contact support@aishowcase.in or use the AI Assistant in the bottom-right corner."
                  />
                }
              />
              <Route
                path="/terms"
                element={
                  <HelpLegalPage
                    title="Terms of Service"
                    content="AI Showcase is a direct showcase and booking platform. We do not sell projects or take commissions. Builders and clients connect directly. Users must be 7+ years old."
                  />
                }
              />
              <Route
                path="/privacy"
                element={
                  <HelpLegalPage
                    title="Privacy Policy"
                    content="We encrypt sensitive session data using AES and never sell personal information. WhatsApp numbers are masked until a client initiates contact."
                  />
                }
              />

              {/* Client Routes */}
              <Route
                path="/client/home"
                element={
                  <ProtectedRoute allowedRole="CLIENT">
                    <ClientLayout>
                      <ClientHome projects={projects} />
                    </ClientLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/following"
                element={
                  <ProtectedRoute allowedRole="CLIENT">
                    <ClientLayout>
                      <FollowingFeed projects={projects} />
                    </ClientLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/project/:id"
                element={
                  <ProtectedRoute allowedRole="CLIENT">
                    <ClientLayout>
                      <ClientProjectDetails projects={projects} />
                    </ClientLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/bookmarks"
                element={
                  <ProtectedRoute allowedRole="CLIENT">
                    <ClientLayout>
                      <ClientBookmarks projects={projects} />
                    </ClientLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/bookings"
                element={
                  <ProtectedRoute allowedRole="CLIENT">
                    <ClientLayout>
                      <ClientBookings />
                    </ClientLayout>
                  </ProtectedRoute>
                }
              />

              {/* Shared Profile & Chat Routes */}
              <Route
                path="/profile/:userId"
                element={
                  <ProtectedRoute>
                    <SharedLayout>
                      <ProfilePage projects={projects} />
                    </SharedLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/chat"
                element={
                  <ProtectedRoute>
                    <SharedLayout>
                      <ChatPage projects={projects} />
                    </SharedLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/chat/:userId"
                element={
                  <ProtectedRoute>
                    <SharedLayout>
                      <ChatPage projects={projects} />
                    </SharedLayout>
                  </ProtectedRoute>
                }
              />

              {/* Publisher Routes */}
              <Route
                path="/publisher/dashboard"
                element={
                  <ProtectedRoute allowedRole="PUBLISHER">
                    <PublisherSidebar>
                      <PublisherDashboard
                        projects={projects}
                        onDeleteProject={handleDeleteProject}
                      />
                    </PublisherSidebar>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/publisher/publish"
                element={
                  <ProtectedRoute allowedRole="PUBLISHER">
                    <PublisherSidebar>
                      <PublishProject onCreateProject={handleCreateProject} />
                    </PublisherSidebar>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/publisher/projects"
                element={
                  <ProtectedRoute allowedRole="PUBLISHER">
                    <PublisherSidebar>
                      <PublisherProjects
                        projects={projects}
                        onDeleteProject={handleDeleteProject}
                      />
                    </PublisherSidebar>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/publisher/bookings"
                element={
                  <ProtectedRoute allowedRole="PUBLISHER">
                    <PublisherSidebar>
                      <PublisherBookings />
                    </PublisherSidebar>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/publisher/settings"
                element={
                  <ProtectedRoute allowedRole="PUBLISHER">
                    <PublisherSidebar>
                      <PublisherSettings />
                    </PublisherSidebar>
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>

          <GeminiChatbot projects={projects} />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
