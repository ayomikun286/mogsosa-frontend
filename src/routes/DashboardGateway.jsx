
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function DashboardGateway() {
  const {
    user,
    accountStatus,
    loading,
  } = useAuth();

  // Wait until AuthContext finishes checking the session.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-ink-muted">
          Checking your account...
        </p>
      </div>
    );
  }

  // No valid session.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (accountStatus) {
    case "pending_email_verification":
    case "pending_approval":
    case "more_information_requested":
      return <Navigate to="/pending-verification" replace />;

    case "rejected":
      return <Navigate to="/pending-verification" replace />;

    case "active":
      return <Navigate to="/portal-gateway" replace />;

    default:
      return <Navigate to="/login" replace />;
  }
}

export default DashboardGateway;
