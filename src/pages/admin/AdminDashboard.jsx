
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Newspaper,
  MessageSquareQuote,
  RefreshCw,
  LogOut,
  Globe,
  LayoutDashboard,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useAdminAuth } from "../../context/AdminAuthContext";

import "./AdminDashboard.css";

const initialStats = {
  services: 0,
  publishedServices: 0,
  courses: 0,
  teamMembers: 0,
  announcements: 0,
  publishedAnnouncements: 0,
  testimonials: 0,
};

const statCards = [
  {
    label: "Total Services",
    key: "services",
    icon: BriefcaseBusiness,
    description: "Services in your database",
  },
  {
    label: "Published Services",
    key: "publishedServices",
    icon: BriefcaseBusiness,
    description: "Visible on your website",
  },
  {
    label: "Training Courses",
    key: "courses",
    icon: GraduationCap,
    description: "Courses in your database",
  },
  {
    label: "Active Team Members",
    key: "teamMembers",
    icon: Users,
    description: "Active team profiles",
  },
  {
    label: "Published Announcements",
    key: "publishedAnnouncements",
    icon: Newspaper,
    description: "Live website updates",
  },
  {
    label: "Approved Testimonials",
    key: "testimonials",
    icon: MessageSquareQuote,
    description: "Approved customer feedback",
  },
];

function AdminDashboard() {
  const { admin, signOut } = useAdminAuth();

  const [stats, setStats] = useState(initialStats);
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch real content statistics and recent announcements.
  const fetchDashboardData = useCallback(async () => {
    setError("");

    try {
      const [
        services,
        publishedServices,
        courses,
        teamMembers,
        announcements,
        publishedAnnouncements,
        testimonials,
        recent,
      ] = await Promise.all([
        supabase
          .from("services")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("services")
          .select("id", { count: "exact", head: true })
          .eq("is_published", true),

        supabase
          .from("training_courses")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("team_members")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),

        supabase
          .from("announcements")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("announcements")
          .select("id", { count: "exact", head: true })
          .eq("status", "published"),

        supabase
          .from("testimonials")
          .select("id", { count: "exact", head: true })
          .eq("status", "approved"),

        supabase
          .from("announcements")
          .select("id, title, status, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const results = [
        services,
        publishedServices,
        courses,
        teamMembers,
        announcements,
        publishedAnnouncements,
        testimonials,
        recent,
      ];

      const failedRequest = results.find((result) => result.error);

      if (failedRequest) {
        throw failedRequest.error;
      }

      setStats({
        services: services.count ?? 0,
        publishedServices: publishedServices.count ?? 0,
        courses: courses.count ?? 0,
        teamMembers: teamMembers.count ?? 0,
        announcements: announcements.count ?? 0,
        publishedAnnouncements: publishedAnnouncements.count ?? 0,
        testimonials: testimonials.count ?? 0,
      });

      setRecentAnnouncements(recent.data ?? []);
    } catch (err) {
      console.error("Dashboard data error:", err);
      setError("Unable to load dashboard information. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Refresh dashboard information.
  function handleRefresh() {
    setRefreshing(true);
    fetchDashboardData();
  }

  // Sign out the current administrator.
  async function handleSignOut() {
    const result = await signOut();

    if (result.error) {
      window.alert("Unable to sign out. Please try again.");
    }
  }

  // Format database timestamps for display.
  function formatDate(date) {
    if (!date) return "Date unavailable";

    return new Intl.DateTimeFormat("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  return (
    <main className="admin-dashboard-page">
      {/* Dashboard heading */}
      <section className="admin-dashboard-heading">
        <div>
          <span className="admin-dashboard-eyebrow">
            <LayoutDashboard size={15} />
            OVERVIEW
          </span>

          <h1>Dashboard</h1>

          <p>
            Welcome back. Here's an overview of your website's
            content and activity.
          </p>
        </div>

        <div className="admin-dashboard-actions">
          <button
            type="button"
            className="admin-dashboard-refresh"
            onClick={handleRefresh}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "admin-refresh-spinning" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            className="admin-dashboard-signout"
            onClick={handleSignOut}
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </section>

      {/* Administrator welcome panel */}
      <section className="admin-dashboard-welcome">
        <div className="admin-welcome-content">
          <span>ADMINISTRATOR ACCOUNT</span>
          <h2>Welcome back!</h2>
          <p>{admin?.email || "Administrator"}</p>
        </div>

        <div className="admin-welcome-icon">
          <LayoutDashboard size={34} />
        </div>
      </section>

      {/* Database statistics */}
      <section className="admin-dashboard-section">
        <div className="admin-section-heading">
          <div>
            <h2>Website Overview</h2>
            <p>Live statistics from your Supabase database.</p>
          </div>
        </div>

        {error && (
          <div className="admin-dashboard-error" role="alert">
            {error}
          </div>
        )}

        <div className="admin-stats-grid">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <article className="admin-stat-card" key={card.key}>
                <div className="admin-stat-top">
                  <div className="admin-stat-icon">
                    <Icon size={21} />
                  </div>

                  <span className="admin-stat-indicator">
                    Live
                  </span>
                </div>

                <div className="admin-stat-value">
                  {loading ? "—" : stats[card.key]}
                </div>

                <h3>{card.label}</h3>
                <p>{card.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recent announcements */}
      <section className="admin-dashboard-section admin-recent-section">
        <div className="admin-section-heading">
          <div>
            <h2>Recent Announcements</h2>
            <p>The latest announcements saved in your database.</p>
          </div>

          <span className="admin-section-count">
            {loading ? "..." : `${recentAnnouncements.length} records`}
          </span>
        </div>

        <div className="admin-recent-card">
          {loading ? (
            <div className="admin-dashboard-empty">
              Loading announcements...
            </div>
          ) : recentAnnouncements.length > 0 ? (
            <div className="admin-announcement-list">
              {recentAnnouncements.map((announcement) => (
                <div
                  className="admin-announcement-item"
                  key={announcement.id}
                >
                  <div className="admin-announcement-icon">
                    <Newspaper size={19} />
                  </div>

                  <div className="admin-announcement-details">
                    <h3>{announcement.title}</h3>
                    <span>{formatDate(announcement.created_at)}</span>
                  </div>

                  <span
                    className={`admin-announcement-status status-${announcement.status}`}
                  >
                    {announcement.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-dashboard-empty">
              <div className="admin-empty-icon">
                <Newspaper size={25} />
              </div>

              <h3>No announcements yet</h3>

              <p>
                Your recent announcements will appear here when
                you start publishing website updates.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Website access */}
      <section className="admin-dashboard-website-link">
        <div className="admin-website-link-icon">
          <Globe size={22} />
        </div>

        <div>
          <h3>View Your Public Website</h3>
          <p>Visit the live-facing website as your visitors see it.</p>
        </div>

        <Link to="/" target="_blank" rel="noreferrer">
          Visit Website
        </Link>
      </section>
    </main>
  );
}

export default AdminDashboard;
