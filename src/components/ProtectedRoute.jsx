import { Navigate } from "react-router-dom";
import { useAuth, dashboardRouteByRole } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF1E4] flex items-center justify-center text-[#49333B]">
        <div className="bg-white border border-[#EDBECA] rounded-2xl px-8 py-6 shadow-sm text-center">
          <div className="w-8 h-8 border-4 border-[#EDBECA] border-t-[#CB7087] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-[#795C66]">
            Loading workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={dashboardRouteByRole[user.role] || "/login"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;
