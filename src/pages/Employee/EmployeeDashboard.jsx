import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  FolderKanban,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useTasks } from "../../context/TaskContext";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const progressSchema = z.object({
  status: z.enum(["Pending", "In Progress", "Under Review", "Completed"]),
  progress: z.coerce.number().min(0).max(100),
  message: z.string().min(3, "Please describe the work completed (min 3 chars)"),
});

function EmployeeDashboard() {
  const { user } = useAuth();
  const { tasks, loading, updateEmployeeTask } = useTasks();

  
  const myTasks =
  user?.role === "employee"
    ? tasks.filter(
        (task) =>
          (task.assignedTo?._id || task.assignedTo) ===
          (user?._id || user?.id)
      )
    : tasks;
  const [selectedTask, setSelectedTask] = useState(null);
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(progressSchema),
    defaultValues: {
      status: "In Progress",
      progress: 0,
      message: "",
    },
  });

  const watchedProgress = watch("progress");

  const stats = [
    {
      title: "My Tasks",
      value: myTasks.length,
      icon: ClipboardList,
    },
    {
      title: "In Progress",
      value: myTasks.filter((t) => t.status === "In Progress").length,
      icon: Clock,
    },
    {
      title: "Completed",
      value: myTasks.filter((t) => t.status === "Completed").length,
      icon: CheckCircle2,
    },
    {
      title: "My Projects",
      value: new Set(
        myTasks.map((t) => t.project?._id || t.project?.name).filter(Boolean)
      ).size,
      icon: FolderKanban,
    },
  ];

  const openUpdate = (task) => {
    setSelectedTask(task);
    setSubmitError("");
    reset({
      status: task.status || "In Progress",
      progress: task.progress || 0,
      message: "",
    });
  };

  const onSubmitUpdate = async (data) => {
    if (!selectedTask) return;
    try {
      setSubmitError("");
      await updateEmployeeTask(selectedTask._id, {
        status: data.status,
        progress: Number(data.progress),
        message: data.message,
      });
      setSelectedTask(null);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message || "Unable to update task progress."
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FFF1E4]">
      <AdminSidebar />

      <div className="flex-1 min-w-0">
        <AdminNavbar
          title="My Dashboard"
          subtitle="View your assigned tasks and update your work progress"
        />

        <main className="p-6 md:p-8">
          <header className="mb-8">
            <p className="text-[#CB7087] font-semibold">EMPLOYEE WORKSPACE</p>
            <h1 className="text-3xl font-bold text-[#49333B] mt-2">
              Welcome, {user?.name || "Team Member"}
            </h1>
            <p className="text-[#795C66] mt-2">
              Stay on top of your deadlines and share progress updates with your manager.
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

          {/* Assigned Tasks */}
          <section className="mt-9 bg-white border border-[#EDBECA] p-7 rounded-2xl">
            <h2 className="text-xl font-bold text-[#49333B]">
              My Assigned Tasks
            </h2>
            <p className="text-[#795C66] mt-2">
              These are the tasks assigned to you by your manager.
            </p>

            {loading ? (
              <p className="text-[#795C66] mt-6">Loading your tasks...</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-5 mt-6">
                {myTasks.map((task) => (
                  <div
                    key={task._id}
                    className="border border-[#EDBECA] rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between gap-3">
                        <h3 className="font-bold text-lg text-[#49333B]">
                          {task.title}
                        </h3>

                        <span className="text-xs bg-[#FFD6DC] text-[#49333B] rounded-full px-3 py-1 h-fit font-semibold">
                          {task.priority}
                        </span>
                      </div>

                      <p className="text-[#795C66] mt-3 text-sm">
                        {task.description}
                      </p>

                      <div className="mt-4 space-y-1.5 text-sm text-[#795C66]">
                        <p>
                          <strong>Assigned By:</strong>{" "}
                          {task.assignedBy?.name || "Manager"}
                        </p>
                        <p>
                          <strong>Project:</strong>{" "}
                          {task.project?.name || "General"}
                        </p>
                        <p>
                          <strong>Deadline:</strong>{" "}
                          {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString()
                            : "Not set"}
                        </p>
                        <p>
                          <strong>Status:</strong> {task.status}
                        </p>
                        {task.employeeUpdate && (
                          <p className="text-xs bg-[#FFF1E4] p-2 rounded-lg mt-2">
                            <strong>Latest update:</strong>{" "}
                            {task.employeeUpdate}
                          </p>
                        )}
                      </div>

                      <div className="mt-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span>{task.progress || 0}%</span>
                        </div>

                        <div className="h-2 bg-[#FFD6DC] rounded-full">
                          <div
                            className="h-2 bg-[#CB7087] rounded-full transition-all"
                            style={{ width: `${task.progress || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <Button
                      onClick={() => openUpdate(task)}
                      className="mt-5 w-full bg-[#CB7087] hover:bg-[#B65C76] text-white py-5 rounded-lg"
                    >
                      View Details / Update Progress
                    </Button>
                  </div>
                ))}

                {myTasks.length === 0 && (
                  <p className="text-[#795C66]">
                    No tasks have been assigned to you yet.
                  </p>
                )}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Update Task Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto border border-[#EDBECA]">
            <h2 className="text-2xl font-bold text-[#49333B]">Update Task</h2>

            <p className="text-[#795C66] mt-2 font-medium">
              {selectedTask.title}
            </p>

            <div className="mt-2 text-sm text-[#795C66]">
              Assigned by: {selectedTask.assignedBy?.name || "Manager"}
            </div>

            {selectedTask.updates?.length > 0 && (
              <div className="mt-4 bg-[#FFF1E4] p-3 rounded-xl space-y-2 max-h-32 overflow-y-auto">
                <p className="text-xs font-semibold text-[#49333B] uppercase">
                  Previous Updates
                </p>
                {selectedTask.updates.map((upd, idx) => (
                  <div key={upd._id || idx} className="text-xs text-[#795C66]">
                    <span className="font-semibold">{upd.progress}%</span> —{" "}
                    {upd.message}
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmitUpdate)}
              className="mt-5 space-y-4"
            >
              <div>
                <Label className="block mb-2 font-medium text-[#49333B]">
                  Task Status
                </Label>

                <select
                  {...register("status")}
                  className="w-full border border-[#EDBECA] p-3 rounded-lg bg-[#FFF1E4]/40"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <Label className="block mb-2 font-medium text-[#49333B]">
                  Progress: {watchedProgress}%
                </Label>

                <input
                  type="range"
                  min="0"
                  max="100"
                  {...register("progress")}
                  className="w-full accent-[#CB7087]"
                />
              </div>

              <div>
                <Label className="block mb-2 font-medium text-[#49333B]">
                  Work Update
                </Label>

                <textarea
                  {...register("message")}
                  placeholder="Describe the work you completed..."
                  rows="4"
                  className="w-full border border-[#EDBECA] p-3 rounded-lg bg-[#FFF1E4]/40"
                />

                {errors.message && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.message.message}
                  </p>
                )}
              </div>

              {submitError && (
                <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                  {submitError}
                </p>
              )}

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedTask(null)}
                  className="flex-1 border-[#EDBECA] py-5 rounded-lg"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-[#CB7087] text-white py-5 rounded-lg hover:bg-[#B65C76]"
                >
                  {isSubmitting ? "Saving..." : "Submit Update"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeDashboard;
