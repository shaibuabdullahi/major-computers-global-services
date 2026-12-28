
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Megaphone,
  MessageSquareQuote,
  PanelsTopLeft,
  Settings,
  Menu,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import { useAdminAuth } from "../context/AdminAuthContext";

import "./AdminLayout.css";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { signOut } = useAdminAuth();
  const navigate = useNavigate();

  // Administrator navigation links.
  const navigationItems = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Homepage Management",
      path: "/admin/homepage",
      icon: PanelsTopLeft,
    },
    {
      label: "Services",
      path: "/admin/services",
      icon: BriefcaseBusiness,
    },
    {
      label: "Training Management",
      path: "/admin/training",
      icon: GraduationCap,
    },
    {
      label: "Team Management",
      path: "/admin/team",
      icon: Users,
    },
    {
      label: "Announcements & News",
      path: "/admin/announcements",
      icon: Megaphone,
    },
    {
      label: "Testimonials",
      path: "/admin/testimonials",
      icon: MessageSquareQuote,
    },
    {
      label: "Website Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  // Close the mobile sidebar after navigation.
  function closeSidebar() {
    setSidebarOpen(false);
  }

  // Sign out the administrator and return to login.
  async function handleSignOut() {
    const { error } = await signOut();

    if (error) {
      window.alert(error);
      return;
    }

    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="admin-layout">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      {/* Administrator sidebar */}
      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "admin-sidebar-open" : ""
        }`}
      >
        <div className="admin-sidebar-brand">
          <img
            src="/images/major-computers-logo.png"
            alt="Major Computers Global Services"
          />

          <button
            type="button"
            className="admin-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="admin-sidebar-label">
          ADMINISTRATION
        </div>

        <nav className="admin-sidebar-navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/admin/dashboard"}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `admin-nav-link ${
                    isActive ? "admin-nav-link-active" : ""
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar footer */}
        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-security">
            <ShieldCheck size={20} />

            <div>
              <strong>Secure Admin Area</strong>
              <span>Authorized access only</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-sidebar-logout"
            onClick={handleSignOut}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main administrator content */}
      <div className="admin-main">
        <header className="admin-mobile-header">
          <button
            type="button"
            className="admin-mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={23} />
          </button>

          <span>Major Computers Admin</span>
        </header>

        <main className="admin-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
