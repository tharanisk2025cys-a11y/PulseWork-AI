
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Context Providers
import { AuthProvider } from "./context/AuthContext";
import { TaskProvider } from "./context/TaskContext";

// Route Protection
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication Pages
import Landing from "./pages/Landing";
import Login from "./pages/login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgetPassword";

// Dashboard Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagerDashboard from "./pages/Manager/ManagerDashboard";
import EmployeeDashboard from "./pages/Employee/EmployeeDashboard";

// Management Pages
import Tasks from "./pages/Tasks";
import Projects from "./pages/Projects";
import Team from "./pages/Team";

// AI Assistant
import AIAssistant from "./pages/AIAssistant";

function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <BrowserRouter>
          <Routes>

            {/* ================================= */}
            {/* LANDING & AUTHENTICATION */}
            {/* ================================= */}

            <Route path="/" element={<Landing />} />

            <Route path="/login" element={<Login />} />

            <Route path="/signup" element={<Signup />} />

            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />

            {/* ================================= */}
            {/* ADMIN DASHBOARD */}
            {/* ================================= */}

            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/*"
              element={
                <Navigate
                  to="/admin-dashboard"
                  replace
                />
              }
            />

            {/* ================================= */}
            {/* MANAGER DASHBOARD */}
            {/* ================================= */}

            <Route
              path="/manager-dashboard"
              element={
                <ProtectedRoute
                  allowedRoles={["admin", "manager"]}
                >
                  <ManagerDashboard />
                </ProtectedRoute>
              }
            />

            {/* ================================= */}
            {/* EMPLOYEE DASHBOARD */}
            {/* ================================= */}

            <Route
              path="/employee-dashboard"
              element={
                <ProtectedRoute
                  allowedRoles={[
                    "admin",
                    "manager",
                    "employee",
                  ]}
                >
                  <EmployeeDashboard />
                </ProtectedRoute>
              }
            />

            {/* ================================= */}
            {/* TASK MANAGEMENT */}
            {/* ================================= */}

            <Route
              path="/tasks"
              element={
                <ProtectedRoute
                  allowedRoles={[
                    "admin",
                    "manager",
                    "employee",
                  ]}
                >
                  <Tasks />
                </ProtectedRoute>
              }
            />

            {/* ================================= */}
            {/* PROJECT MANAGEMENT */}
            {/* ================================= */}

            <Route
              path="/projects"
              element={
                <ProtectedRoute
                  allowedRoles={[
                    "admin",
                    "manager",
                    "employee",
                  ]}
                >
                  <Projects />
                </ProtectedRoute>
              }
            />

            {/* ================================= */}
            {/* TEAM MANAGEMENT */}
            {/* ================================= */}

            <Route
              path="/team"
              element={
                <ProtectedRoute
                  allowedRoles={["admin", "manager"]}
                >
                  <Team />
                </ProtectedRoute>
              }
            />

            {/* ================================= */}
            {/* AI ASSISTANT */}
            {/* ================================= */}

            <Route
              path="/ai-assistant"
              element={
                <ProtectedRoute
                  allowedRoles={[
                    "admin",
                    "manager",
                    "employee",
                  ]}
                >
                  <AIAssistant />
                </ProtectedRoute>
              }
            />

            {/* ================================= */}
            {/* INVALID ROUTES */}
            {/* ================================= */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>
        </BrowserRouter>
      </TaskProvider>
    </AuthProvider>
  );
}

export default App;
