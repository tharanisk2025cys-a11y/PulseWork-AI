
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import Sidebar from "../components/admin/AdminSidebar";
import Navbar from "../components/admin/AdminNavbar";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  FolderKanban,
  Sparkles,
} from "lucide-react";

const projectSchema = z.object({
  name: z.string().min(2, "Project name must be at least 2 characters"),
  description: z.string().optional().default(""),
  manager: z.string().min(1, "Please select a project manager"),
  status: z.enum(["Planning", "In Progress", "Completed", "On Hold"]),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
  deadline: z.string().min(1, "Deadline is required"),
});

function Projects() {
  const { user } = useAuth();
  const canManage = user?.role === "admin" || user?.role === "manager";

  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  // AI generation states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
      manager: "",
      status: "Planning",
      priority: "Medium",
      deadline: "",
    },
  });

  // Fetch projects and managers
  useEffect(() => {
    let ignore = false;

    const requests = [API.get("/projects")];

    if (canManage) {
      requests.push(API.get("/users"));
    }

    Promise.all(requests)
      .then(([projRes, usersRes]) => {
        if (ignore) return;

        if (projRes.data.success) {
          setProjects(projRes.data.projects || []);
        }

        if (usersRes?.data?.success) {
          const eligible = (usersRes.data.users || []).filter((u) =>
            ["admin", "manager"].includes(u.role)
          );

          setManagers(eligible);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setServerError(
            err.response?.data?.message ||
              "Failed to load projects from server."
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
  }, [canManage]);

  // Open create form
  const openCreate = () => {
    setEditId(null);
    setServerError("");
    setAiError("");

    reset({
      name: "",
      description: "",
      manager: managers[0]?._id || user?.id || "",
      status: "Planning",
      priority: "Medium",
      deadline: "",
    });

    setShowForm(true);
  };

  // Edit project
  const handleEdit = (project) => {
    setEditId(project._id);
    setServerError("");
    setAiError("");

    reset({
      name: project.name || "",
      description: project.description || "",
      manager: project.manager?._id || managers[0]?._id || "",
      status: project.status || "Planning",
      priority: project.priority || "Medium",
      deadline: project.deadline
        ? new Date(project.deadline).toISOString().split("T")[0]
        : "",
    });

    setShowForm(true);
  };

  // Generate project description using AI
  const generateProjectDescription = async () => {
    try {
      setAiLoading(true);
      setAiError("");
      setServerError("");

      const projectName = watch("name");

      if (!projectName || projectName.trim().length < 2) {
        setAiError("Please enter a valid project name first.");
        return;
      }

      const response = await API.post(
        "/ai/generate-project-description",
        {
          projectName,
          objective: `Create a project named ${projectName} for project management and collaboration.`,
          techStack: "Not specified",
          requirements: "Not specified",
        }
      );

      if (response.data.success && response.data.description) {
        setValue("description", response.data.description, {
          shouldValidate: true,
          shouldDirty: true,
        });
      } else {
        setAiError(
          response.data.message ||
            "Unable to generate the project description."
        );
      }
    } catch (error) {
      setAiError(
        error.response?.data?.message ||
          "Unable to generate the project description."
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Create or update project
  const onSubmit = async (data) => {
    try {
      setServerError("");

      if (editId) {
        const res = await API.put(`/projects/${editId}`, data);

        if (res.data.success) {
          setProjects((prev) =>
            prev.map((p) => (p._id === editId ? res.data.project : p))
          );
        }
      } else {
        const res = await API.post("/projects", data);

        if (res.data.success) {
          setProjects((prev) => [res.data.project, ...prev]);
        }
      }

      setShowForm(false);
      setEditId(null);
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Failed to save project."
      );
    }
  };

  // Delete project
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project and its associated tasks?")) {
      return;
    }

    try {
      const res = await API.delete(`/projects/${id}`);

      if (res.data.success) {
        setProjects((prev) => prev.filter((p) => p._id !== id));
      }
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Failed to delete project."
      );
    }
  };

  // Search projects
  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = {
    Planning: "bg-orange-100 text-orange-800",
    "In Progress": "bg-[#FFD6DC] text-[#49333B]",
    Completed: "bg-green-100 text-green-800",
    "On Hold": "bg-gray-200 text-gray-700",
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="flex min-h-screen bg-[#FFF1E4] text-[#49333B]">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Navbar
          title="Projects"
          subtitle="Manage and track your organization projects"
        />

        <main className="p-6 md:p-8">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold">Projects</h1>
              <p className="text-[#795C66] mt-1">
                Organize milestones, deadlines, and assigned managers.
              </p>
            </div>

            {canManage && (
              <Button
                onClick={openCreate}
                className="flex items-center gap-2 bg-[#CB7087] hover:bg-[#B65C76] text-white px-5 py-6 rounded-xl"
              >
                <Plus size={18} /> Add Project
              </Button>
            )}
          </div>

          {serverError && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
            {[
              ["Total Projects", projects.length],
              [
                "In Progress",
                projects.filter((p) => p.status === "In Progress").length,
              ],
              [
                "Completed",
                projects.filter((p) => p.status === "Completed").length,
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="bg-white border border-[#EDBECA] p-5 rounded-2xl shadow-sm"
              >
                <p className="text-sm text-[#795C66]">{label}</p>
                <h2 className="text-3xl font-bold mt-2">{value}</h2>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#EDBECA] rounded-2xl p-5 shadow-sm">
            <div className="relative mb-6 max-w-sm">
              <Search
                className="absolute left-3 top-3.5 text-[#CB7087]"
                size={18}
              />

              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="h-auto pl-10 pr-4 py-3 rounded-xl border-[#EDBECA] bg-[#FFF1E4]/40"
              />
            </div>

            {loading ? (
              <p className="text-center py-10 text-[#795C66]">
                Loading projects...
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredProjects.map((project) => (
                  <div
                    key={project._id}
                    className="bg-[#FFF1E4]/45 border border-[#EDBECA] rounded-xl p-5 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex gap-3 items-center">
                          <div className="bg-[#FFD6DC] text-[#CB7087] p-3 rounded-lg">
                            <FolderKanban size={22} />
                          </div>

                          <h3 className="font-bold text-lg">
                            {project.name}
                          </h3>
                        </div>

                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full shrink-0 ${
                            statusColor[project.status] ||
                            "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {project.status}
                        </span>
                      </div>

                      <p className="text-sm text-[#795C66] my-4">
                        {project.description || "No description provided."}
                      </p>

                      <div className="text-sm space-y-1.5 text-[#795C66]">
                        <p>
                          <strong className="text-[#49333B]">
                            Manager:
                          </strong>{" "}
                          {project.manager?.name || "Not assigned"}
                        </p>

                        <p>
                          <strong className="text-[#49333B]">
                            Priority:
                          </strong>{" "}
                          {project.priority || "Medium"}
                        </p>

                        <p>
                          <strong className="text-[#49333B]">
                            Deadline:
                          </strong>{" "}
                          {project.deadline
                            ? new Date(
                                project.deadline
                              ).toLocaleDateString()
                            : "Not set"}
                        </p>
                      </div>
                    </div>

                    {canManage && (
                      <div className="flex gap-4 mt-5 pt-4 border-t border-[#EDBECA]">
                        <button
                          onClick={() => handleEdit(project)}
                          className="flex items-center gap-1 text-sm font-medium text-[#CB7087] hover:underline"
                        >
                          <Pencil size={16} /> Edit
                        </button>

                        <button
                          onClick={() => handleDelete(project._id)}
                          className="flex items-center gap-1 text-sm font-medium text-red-600 hover:underline"
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!loading && filteredProjects.length === 0 && (
              <p className="text-center py-10 text-[#795C66]">
                No projects found.
              </p>
            )}
          </div>
        </main>
      </div>

      {/* Create / Edit Project Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white border border-[#EDBECA] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4"
          >
            <h2 className="text-2xl font-bold text-[#49333B]">
              {editId ? "Edit Project" : "Create Project"}
            </h2>

            {/* Project Name */}
            <div>
              <Label className="mb-1.5">Project Name</Label>

              <Input
                {...register("name")}
                placeholder="Project name"
                className="h-auto p-3 border-[#EDBECA]"
              />

              {errors.name && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Description with AI generation */}
            <div>
              <div className="flex justify-between items-center gap-3 mb-2">
                <Label>Description</Label>

                <Button
                  type="button"
                  onClick={generateProjectDescription}
                  disabled={aiLoading}
                  className="flex items-center gap-2 bg-[#CB7087] hover:bg-[#B65C76] text-white rounded-lg px-3 py-2 h-auto text-xs"
                >
                  <Sparkles size={15} />

                  {aiLoading ? "Generating..." : "Generate with AI"}
                </Button>
              </div>

              <textarea
                {...register("description")}
                placeholder="Project description"
                rows="3"
                className="w-full border border-[#EDBECA] p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#CB7087]"
              />

              {aiError && (
                <p className="text-red-600 text-xs mt-2">
                  {aiError}
                </p>
              )}

              <p className="text-xs text-[#795C66] mt-1">
                Enter a project name and click Generate with AI to create
                a project description automatically.
              </p>
            </div>

            {/* Project Manager */}
            <div>
              <Label className="mb-1.5">Project Manager</Label>

              <select
                {...register("manager")}
                className="w-full border border-[#EDBECA] p-3 rounded-lg"
              >
                <option value="">Select a manager</option>

                {managers.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>

              {errors.manager && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.manager.message}
                </p>
              )}
            </div>

            {/* Status and Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5">Status</Label>

                <select
                  {...register("status")}
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                >
                  <option value="Planning">Planning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>

              <div>
                <Label className="mb-1.5">Priority</Label>

                <select
                  {...register("priority")}
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            {/* Deadline */}
            <div>
              <Label className="mb-1.5">Deadline</Label>

              <Input
                type="date"
                min={editId ? undefined : today}
                {...register("deadline")}
                className="h-auto p-3 border-[#EDBECA]"
              />

              {errors.deadline && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.deadline.message}
                </p>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setAiError("");
                }}
                className="border-[#EDBECA] px-5 py-5 rounded-lg"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-5 rounded-lg bg-[#CB7087] hover:bg-[#B65C76] text-white"
              >
                {isSubmitting ? "Saving..." : "Save Project"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Projects;
