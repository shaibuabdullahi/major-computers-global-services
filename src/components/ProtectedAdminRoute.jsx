
import { Navigate, Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import { useAdminAuth } from "../context/AdminAuthContext";

function ProtectedAdminRoute() {
  const { isAdmin, loading } = useAdminAuth();

  // Wait until Supabase finishes checking the existing session.
  if (loading) {
    return (
      <div className="admin-route-loading">
        <LoaderCircle size={35} className="admin-route-spinner" />
        <p>Verifying administrator access...</p>
      </div>
    );
  }

  // Redirect visitors who are not authorised administrators.
  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  // Render the protected admin page.
  return <Outlet />;
}

export default ProtectedAdminRoute;
