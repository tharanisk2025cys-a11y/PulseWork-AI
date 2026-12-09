import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  ListChecks,
  Users,
  Clock,
  Plus,
  ArrowRight,
} from "lucide-react";

import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useTasks } from "../../context/TaskContext";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";

function ManagerDashboard() {
  const { user } = useAuth();
  const { tasks, loading: tasksLoading } = useTasks();
  const [projectsCount, setProjectsCount] = useState(0);
  const [employeesCount, setEmployeesCount] = useState(0);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const [projRes, usersRes] = await Promise.all([
          API.get("/projects"),
          API.get("/users?role=employee"),
        ]);
        if (projRes.data.success) {
          setProjectsCount(projRes.data.projects?.length || 0);
        }
        if (usersRes.data.success) {
          setEmployeesCount(usersRes.data.users?.length || 0);
        }
      } catch (err) {
        console.error("Failed to fetch manager summary:", err);
      }
    };

    loadSummary();
  }, []);

  const stats = [
    {
      title: "Total Projects",
      value: projectsCount,
      icon: FolderKanban,
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: ListChecks,
    },
    {
      title: "Employees",
      value: employeesCount,
      icon: Users,
    },
    {
      title: "Pending Tasks",
      value: tasks.filter((t) => t.status === "Pending").length,
      icon: Clock,
    },
  ];

  const completed = tasks.filter((task) => task.status === "Completed").length;

  return (
    <div className="flex min-h-screen bg-[#FFF1E4]">
      <AdminSidebar />

      <div className="flex-1 min-w-0">
        <AdminNavbar
          title="Manager Dashboard"
          subtitle="Manage projects, assign tasks and monitor employee progress"
        />

        <main className="p-6 md:p-8">
          <header className="mb-8">
            <p className="text-[#CB7087] font-semibold">MANAGEMENT WORKSPACE</p>
            <h1 className="text-3xl font-bold text-[#49333B] mt-2">
              Welcome, {user?.name || "Manager"}
            </h1>
            <p className="text-[#795C66] mt-2">
              Track team output, project deliverables, and task status in real time.
            </p>
          </header>

          {/* Statistics */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {stats.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-[#EDBECA] p-6 rounded-2xl shadow-sm"
                >
                  <div className="flex justify-between">
                    <p className="text-[#795C66]">{item.title}</p>
                    <Icon className="text-[#CB7087]" />
                  </div>

                  <h2 className="text-3xl font-bold text-[#49333B] mt-4">
                    {item.value}
                  </h2>
                </div>
              );
            })}
          </div>

          {/* Task Progress */}
          <section className="mt-9 bg-white border border-[#EDBECA] p-7 rounded-2xl">
            <div className="flex justify-between items-center flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#49333B]">
                  Employee Task Progress
                </h2>
                <p className="text-[#795C66] mt-1">
                  Monitor the work assigned to your employees.
                </p>
              </div>

              <div className="flex gap-3">
                <Link
                  to="/projects"
                  className="border border-[#EDBECA] text-[#49333B] px-4 py-3 rounded-xl hover:bg-[#FFD6DC] font-medium"
                >
                  Manage Projects
                </Link>
                <Link
                  to="/tasks"
                  className="bg-[#CB7087] text-white px-5 py-3 rounded-xl hover:bg-[#B65C76] font-medium"
                >
                  <Plus className="inline mr-2" size={18} />
                  Assign New Task
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto mt-6">
              <table className="w-full text-left min-w-[650px]">
                <thead className="bg-[#FFF1E4] text-[#49333B]">
                  <tr>
                    <th className="p-4">Task</th>
                    <th className="p-4">Project</th>
                    <th className="p-4">Employee</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Progress</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks.map((task) => (
                    <tr key={task._id} className="border-t border-[#EDBECA]">
                      <td className="p-4 font-semibold text-[#49333B]">
                        {task.title}
                      </td>

                      <td className="p-4 text-[#795C66]">
                        {task.project?.name || "—"}
                      </td>

                      <td className="p-4 text-[#795C66]">
                        {task.assignedTo?.name || "Unassigned"}
                      </td>

                      <td className="p-4">
                        <span className="bg-[#FFD6DC] text-[#49333B] px-3 py-1 rounded-full text-sm">
                          {task.status}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-[#FFD6DC] rounded-full h-2">
                            <div
                              className="bg-[#CB7087] h-2 rounded-full"
                              style={{ width: `${task.progress || 0}%` }}
                            />
                          </div>

                          <span className="text-sm text-[#795C66]">
                            {task.progress || 0}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {!tasksLoading && tasks.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center p-6 text-[#795C66]"
                      >
                        No tasks assigned yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Completion Overview */}
          <section className="mt-8 bg-white border border-[#EDBECA] rounded-2xl p-7">
            <h2 className="text-xl font-bold text-[#49333B]">
              Workspace Overview
            </h2>

            <p className="text-[#795C66] mt-3">
              {completed} out of {tasks.length} tasks have been completed.
            </p>

            <Link
              to="/tasks"
              className="inline-flex items-center gap-2 mt-5 text-[#CB7087] font-semibold"
            >
              Manage All Tasks
              <ArrowRight size={18} />
            </Link>
          </section>
        </main>
      </div>
    </div>
  );
}

export default ManagerDashboard;
