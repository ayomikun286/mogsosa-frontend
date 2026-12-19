import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function PortalGateway() {
  const { user, accountStatus, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-ink-muted">
          Checking your portal access...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Only active accounts can enter a portal.
  if (accountStatus !== "active") {
    return <Navigate to="/dashboard-gateway" replace />;
  }

  // Admins, executives and Year Set Leaders enter the management portal.
  if (
    user.roles?.some((role) =>
      ["admin", "executive", "yearSetLeader", "pro"].includes(role)
    )
  ) {
    return <Navigate to="/dashboard/admin" replace />;
  }

  // All other active users enter the Members' Dashboard.
  return <Navigate to="/dashboard/member" replace />;
}

export default PortalGateway;