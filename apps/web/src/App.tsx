import React, { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "motion/react";
import { AppProvider } from "./context/AppContext";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ToastContainer } from "./components/ui/ToastContainer";
import { CompareFloatingBar } from "./components/CompareFloatingBar";
import { FloatingAIPlannerButton } from "./components/FloatingAIPlannerButton";
import { HomePage } from "./pages/HomePage";
import { ExplorePage } from "./pages/ExplorePage";
import { ServicesPage } from "./pages/ServicesPage";
import { VendorProfilePage } from "./pages/VendorProfilePage";
import { ShortlistPage } from "./pages/ShortlistPage";
import { ComparePage } from "./pages/ComparePage";
import { AIPlannerPage } from "./pages/AIPlannerPage";
import { MyEventsPage } from "./pages/MyEventsPage";
import { CelebritiesPage } from "./pages/CelebritiesPage";
import { InspirationPage } from "./pages/InspirationPage";
import { BecomeVendorPage } from "./pages/BecomeVendorPage";
import { PublicEventsPage } from "./pages/PublicEventsPage";
import { RentalsPage } from "./pages/RentalsPage";
import { UrgentServicesPage } from "./pages/UrgentServicesPage";
import { InvitationsHubPage } from "./pages/InvitationsHubPage";
import { CustomerDashboardPage } from "./pages/CustomerDashboardPage";
import { VendorDashboardPage } from "./pages/VendorDashboardPage";
import { OrganizerDashboardPage } from "./pages/OrganizerDashboardPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  // Keep the workspace mounted while its event or ceremony selection changes.
  const routeKey =
    location.pathname.match(/^\/(my-events|workspace)(?:\/|$)/)?.[1] ??
    location.pathname;

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={routeKey}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/vendor/:id" element={<VendorProfilePage />} />
        <Route path="/shortlist" element={<ShortlistPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/ai-planner" element={<AIPlannerPage />} />
        <Route path="/my-events/:eventId?" element={<MyEventsPage />} />
        <Route path="/workspace/:eventId?" element={<MyEventsPage />} />
        <Route path="/celebrities" element={<CelebritiesPage />} />
        <Route path="/inspiration" element={<InspirationPage />} />
        <Route path="/events" element={<PublicEventsPage />} />
        <Route path="/rentals" element={<RentalsPage />} />
        <Route path="/urgent" element={<UrgentServicesPage />} />
        <Route path="/invitations" element={<InvitationsHubPage />} />
        <Route path="/become-a-vendor" element={<BecomeVendorPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard/customer"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/vendor"
          element={
            <ProtectedRoute allowedRoles={["vendor"]}>
              <VendorDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/organizer"
          element={
            <ProtectedRoute allowedRoles={["organizer"]}>
              <OrganizerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/*"
          element={
            <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AnimatePresence>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-cream text-ink selection:bg-berry/20 selection:text-wine">
              <Navbar />
              <main className="flex-1">
                <AnimatedRoutes />
              </main>
              <Footer />
              <aside
                aria-label="Planning shortcuts"
                className="pointer-events-none sticky bottom-3 z-40 flex items-end justify-center gap-2 px-2 sm:px-5 empty:hidden"
              >
                <CompareFloatingBar />
                <FloatingAIPlannerButton />
              </aside>
              <ToastContainer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
