import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import API from "../api/axios";
import socket from "../api/socket";

const AuthContext = createContext(null);

export const dashboardRouteByRole = {
  admin: "/admin-dashboard",
  manager: "/manager-dashboard",
  employee: "/employee-dashboard",
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() =>
    Boolean(sessionStorage.getItem("token"))
  );

  // Verify authentication using the tab's sessionStorage token
  const refreshUser = useCallback(async () => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const { data } = await API.get("/users/me");

      if (data.success && data.user) {
        setUser(data.user);
        sessionStorage.setItem("user", JSON.stringify(data.user));
        return data.user;
      }

      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      setUser(null);
      return null;
    } catch {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Check authentication when application starts
  useEffect(() => {
    let ignore = false;
    const token = sessionStorage.getItem("token");

    if (!token) {
      return () => {
        ignore = true;
      };
    }

    API.get("/users/me")
      .then(({ data }) => {
        if (!ignore && data.success && data.user) {
          setUser(data.user);
          sessionStorage.setItem("user", JSON.stringify(data.user));
        } else if (!ignore) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          setUser(null);
        }
      })
      .catch(() => {
        if (!ignore) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          setUser(null);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Store authenticated user details & token per-tab in sessionStorage
  const login = useCallback((userData, token) => {
    if (token) {
      sessionStorage.setItem("token", token);
    }
    if (userData) {
      sessionStorage.setItem("user", JSON.stringify(userData));
    }
    setUser(userData);
  }, []);

  // Logout and clear tab session
  const logout = useCallback(async () => {
    try {
      await API.post("/users/logout");
    } catch (error) {
      console.error(
        "Logout request failed:",
        error.response?.data || error.message
      );
    } finally {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      socket.disconnect();
      setUser(null);
    }
  }, []);

  // Centralized Socket.IO connection management tied to current tab's user
  useEffect(() => {
    if (loading) return;

    if (user && sessionStorage.getItem("token")) {
      if (socket.connected) {
        socket.disconnect();
      }
      socket.connect();
    } else {
      socket.disconnect();
    }

    return () => {
      socket.disconnect();
    };
  }, [user, loading]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
