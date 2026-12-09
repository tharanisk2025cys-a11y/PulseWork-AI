import { useEffect, useState, useCallback } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import {
  Users,
  BriefcaseBusiness,
  ClipboardList,
  CheckCircle2,
  Clock,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

function AdminDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await API.get("/admin/dashboard");
      if (data.success) {
        setAnalytics(data.analytics);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load organization analytics from server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    API.get("/admin/dashboard")
      .then(({ data }) => {
        if (!ignore && data.success) {
          setAnalytics(data.analytics);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Failed to load organization analytics from server."
          );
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

  const counts = analytics?.counts || {
    totalEmployees: 0,
    totalManagers: 0,
    totalAdmins: 0,
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalTasks: 0,
  };

  const taskDistribution = analytics?.taskStats || {
    completed: 0,
    inProgress: 0,
    pending: 0,
    underReview: 0,
    overdue: 0,
  };

  const recentActivities = analytics?.recentActivities || [];

  const stats = [
    {
      title: "Total Employees",
      value: counts.totalEmployees,
      icon: Users,
      color: "text-[#CB7087]",
    },
    {
      title: "Total Managers",
      value: counts.totalManagers,
      icon: BriefcaseBusiness,
      color: "text-purple-600",
    },
    {
      title: "Total Projects",
      value: counts.totalProjects,
      icon: ClipboardList,
      color: "text-orange-600",
    },
    {
      title: "Total Tasks",
      value: counts.totalTasks,
      icon: CheckCircle2,
      color: "text-green-600",
    },
  ];

  const taskStats = [
    { name: "Completed", value: taskDistribution.completed, color: "bg-green-500" },
    { name: "In Progress", value: taskDistribution.inProgress, color: "bg-[#CB7087]" },
    { name: "Under Review", value: taskDistribution.underReview, color: "bg-purple-500" },
    { name: "Pending", value: taskDistribution.pending, color: "bg-orange-400" },
    { name: "Overdue", value: taskDistribution.overdue, color: "bg-red-500" },
  ];

  return (
    <div className="flex min-h-screen bg-[#FFF1E4]">
      <AdminSidebar />

      <main className="flex-1 min-w-0">
        <AdminNavbar
          title="Overall Dashboard"
          subtitle="Organization-wide performance and analytics"
        />

        <div className="p-6 md:p-8">
          {/* Welcome */}
          <section className="mb-8 flex flex-wrap justify-between items-end gap-4">
            <div>
              <p className="text-[#CB7087] font-semibold">ADMIN OVERVIEW</p>
              <h2 className="text-3xl font-bold text-[#49313A] mt-2">
                Welcome, {user?.name || "Administrator"}!
              </h2>
              <p className="text-[#795C66] mt-2">
                Live organization metrics synced with MongoDB Atlas.
              </p>
            </div>

            <Button
              variant="outline"
              onClick={fetchAnalytics}
              disabled={loading}
              className="border-[#EDBECA] bg-white text-[#49333B] hover:bg-[#FFD6DC]"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </Button>
          </section>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Statistics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {stats.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white p-6 rounded-2xl border border-[#EDBECA]
                  shadow-sm hover:shadow-lg hover:-translate-y-1
                  transition-all duration-300"
                >
                  <div className="flex justify-between items-center">
                    <p className="text-[#795C66] text-sm">{item.title}</p>
                    <Icon size={25} className={item.color} />
                  </div>

                  <h2 className="text-3xl font-bold text-[#49313A] mt-5">
                    {loading ? "..." : item.value}
                  </h2>
                </div>
              );
            })}
          </section>

          {/* Analytics */}
          <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">
            {/* Task analytics */}
            <div className="bg-white p-6 rounded-2xl border border-[#EDBECA] shadow-sm">
              <h2 className="text-xl font-bold text-[#49313A]">
                Task Analytics
              </h2>

              <p className="text-sm text-[#795C66] mt-1 mb-6">
                Overall task distribution
              </p>

              <div className="space-y-5">
                {taskStats.map((task) => {
                  const pct =
                    counts.totalTasks > 0
                      ? Math.round((task.value / counts.totalTasks) * 100)
                      : 0;

                  return (
                    <div key={task.name}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium text-[#49333B]">
                          {task.name}
                        </span>

                        <span className="text-sm font-semibold text-[#49333B]">
                          {task.value} ({pct}%)
                        </span>
                      </div>

                      <div className="w-full bg-[#FFF1E4] h-3 rounded-full overflow-hidden">
                        <div
                          className={`${task.color} h-full rounded-full transition-all duration-700`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Organization overview */}
            <div className="bg-white p-6 rounded-2xl border border-[#EDBECA] shadow-sm">
              <h2 className="text-xl font-bold text-[#49313A]">
                Organization Overview
              </h2>

              <p className="text-sm text-[#795C66] mt-1 mb-6">
                Current workspace statistics
              </p>

              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 rounded-xl bg-[#FFF1E4]">
                  <div className="flex items-center gap-3">
                    <Users className="text-[#CB7087]" />
                    <span>Employees</span>
                  </div>
                  <strong>{counts.totalEmployees}</strong>
                </div>

                <div className="flex justify-between items-center p-4 rounded-xl bg-[#FFF1E4]">
                  <div className="flex items-center gap-3">
                    <BriefcaseBusiness className="text-[#CB7087]" />
                    <span>Managers</span>
                  </div>
                  <strong>{counts.totalManagers}</strong>
                </div>

                <div className="flex justify-between items-center p-4 rounded-xl bg-[#FFF1E4]">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="text-[#CB7087]" />
                    <span>Active Projects</span>
                  </div>
                  <strong>{counts.activeProjects}</strong>
                </div>

                <div className="flex justify-between items-center p-4 rounded-xl bg-[#FFF1E4]">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="text-green-600" />
                    <span>Completed Projects</span>
                  </div>
                  <strong>{counts.completedProjects}</strong>
                </div>
              </div>
            </div>
          </section>

          {/* Recent activities */}
          <section className="bg-white p-6 rounded-2xl border border-[#EDBECA] shadow-sm mt-8">
            <h2 className="text-xl font-bold text-[#49313A]">
              Recent Organization Activities
            </h2>

            <p className="text-sm text-[#795C66] mt-1 mb-6">
              Latest workspace updates recorded in MongoDB
            </p>

            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity._id}
                  className="flex items-center justify-between gap-4 border-b border-[#FFF1E4] pb-3 last:border-none last:pb-0"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#FFD6DC] flex items-center justify-center shrink-0">
                      <Clock size={18} className="text-[#CB7087]" />
                    </div>

                    <div>
                      <p className="text-[#49333B] text-sm font-medium">
                        {activity.description}
                      </p>
                      <p className="text-xs text-[#795C66]">
                        By {activity.user?.name || "System"}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-[#795C66] shrink-0">
                    {new Date(activity.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}

              {!loading && recentActivities.length === 0 && (
                <p className="text-sm text-[#795C66]">
                  No activities recorded yet. Create a project, team member, or task to get started.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
