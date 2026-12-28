
import { Routes, Route, useLocation } from "react-router-dom";

// Public website components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

// Admin protection and layout
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";
import AdminLayout from "./layouts/AdminLayout";

// Public website pages
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Training from "./pages/Training";
import Team from "./pages/Team";
import BulkNIN from "./pages/BulkNIN";
import News from "./pages/News";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

// Admin pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ServicesManagement from "./pages/admin/ServicesManagement";
import TrainingManagement from "./pages/admin/TrainingManagement";
import TeamManagement from "./pages/admin/TeamManagement";
import AnnouncementsManagement from "./pages/admin/AnnouncementsManagement";
import TestimonialsManagement from "./pages/admin/TestimonialsManagement";
import HomepageManagement from "./pages/admin/HomepageManagement";
import WebsiteSettings from "./pages/admin/WebsiteSettings";

function App() {
  const location = useLocation();

  // Hide public navigation on administrator pages.
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      <ScrollToTop />

      {!isAdminRoute && <Navbar />}

      <Routes>
        {/* Public website routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/training" element={<Training />} />
        <Route path="/team" element={<Team />} />
        <Route path="/bulk-nin" element={<BulkNIN />} />
        <Route path="/news" element={<News />} />
        <Route path="/contact" element={<Contact />} />

        {/* Administrator login */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Protected administrator routes */}
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="services"
              element={<ServicesManagement />}
            />

            <Route
              path="training"
              element={<TrainingManagement />}
            />

            <Route
              path="team"
              element={<TeamManagement />}
            />

            <Route
              path="announcements"
              element={<AnnouncementsManagement />}
            />

            <Route
              path="testimonials"
              element={<TestimonialsManagement />}
            />

            <Route
              path="homepage"
              element={<HomepageManagement />}
            />

            <Route
              path="settings"
              element={<WebsiteSettings />}
            />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {!isAdminRoute && <Footer />}
    </>
  );
}

export default App;
