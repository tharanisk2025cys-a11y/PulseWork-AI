
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTasks } from "../context/TaskContext";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminNavbar from "../components/admin/AdminNavbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const taskSchema = z.object({
  title: z.string().min(2, "Task title must be at least 2 characters"),
  description: z.string().min(3, "Description is required"),
  assignedTo: z.string().min(1, "Please select an assignee"),
  project: z.string().min(1, "Please select a project"),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
  status: z.enum(["Pending", "In Progress", "Under Review", "Completed"]),
  dueDate: z.string().min(1, "Deadline is required"),
});

function Tasks() {
  const { user } = useAuth();
  const { tasks, loading, addTask, editTask, deleteTask } = useTasks();

  const canManage =
    user?.role === "admin" || user?.role === "manager";

  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [formError, setFormError] = useState("");

  // Attachment states
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      assignedTo: "",
      project: "",
      priority: "Medium",
      status: "Pending",
      dueDate: "",
    },
  });

  // Load employees and projects
  useEffect(() => {
    if (!canManage) return;

    let ignore = false;

    Promise.all([API.get("/users"), API.get("/projects")])
      .then(([usersRes, projRes]) => {
        if (ignore) return;

        if (usersRes.data.success) {
          setMembers(
            (usersRes.data.users || []).filter(
              (u) => u.isActive !== false
            )
          );
        }

        if (projRes.data.success) {
          setProjects(projRes.data.projects || []);
        }
      })
      .catch((err) => {
        console.error("Failed to load task metadata:", err);
      });

    return () => {
      ignore = true;
    };
  }, [canManage]);

  // Open create task form
  const handleAdd = () => {
    setEditId(null);
    setFormError("");
    setSelectedFiles([]);
    setRemovedAttachmentIds([]);

    const defaultEmployee =
      members.find((m) => m.role === "employee")?._id ||
      members[0]?._id ||
      "";

    reset({
      title: "",
      description: "",
      assignedTo: defaultEmployee,
      project: projects[0]?._id || "",
      priority: "Medium",
      status: "Pending",
      dueDate: "",
    });

    setShowForm(true);
  };

  // Open edit task form
  const handleEdit = (task) => {
    setSelectedFiles([]);
    setRemovedAttachmentIds([]);
    setEditId(task._id);
    setFormError("");

    reset({
      title: task.title || "",
      description: task.description || "",
      assignedTo: task.assignedTo?._id || "",
      project: task.project?._id || "",
      priority: task.priority || "Medium",
      status: task.status || "Pending",
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "",
    });

    setShowForm(true);
  };

  // Handle file selection
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
    ];

    const existingAttachments =
      tasks.find((task) => task._id === editId)?.attachments || [];

    const remainingAttachments = existingAttachments.filter(
      (attachment) =>
        !removedAttachmentIds.includes(attachment._id)
    );

    const totalCount =
      remainingAttachments.length +
      selectedFiles.length +
      files.length;

    if (totalCount > 5) {
      setFormError("You can upload a maximum of 5 attachments.");
      e.target.value = "";
      return;
    }

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setFormError(
          "Only PDF, JPG and JPEG files are allowed."
        );
        e.target.value = "";
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setFormError(
          "Each file must be smaller than 10 MB."
        );
        e.target.value = "";
        return;
      }
    }

    setFormError("");

    setSelectedFiles((prev) => [...prev, ...files]);

    // Allow selecting the same file again after removing it
    e.target.value = "";
  };

  // Remove a newly selected file
  const handleRemoveSelectedFile = (index) => {
    setSelectedFiles((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Mark an existing attachment for removal
  const handleRemoveExistingAttachment = (attachmentId) => {
    setRemovedAttachmentIds((prev) =>
      prev.includes(attachmentId)
        ? prev
        : [...prev, attachmentId]
    );
  };

  // Create or update task
  const onSubmit = async (data) => {
    try {
      setFormError("");

      const taskData = {
        ...data,
        attachments: selectedFiles,
      };

      if (editId) {
        taskData.removeAttachments = removedAttachmentIds;

        await editTask(editId, taskData);
      } else {
        await addTask(taskData);
      }

      setShowForm(false);
      setEditId(null);
      setSelectedFiles([]);
      setRemovedAttachmentIds([]);
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Unable to save task. Please try again."
      );
    }
  };

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await deleteTask(id);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to delete task."
      );
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const assigneeName = task.assignedTo?.name || "";
    const projectName = task.project?.name || "";

    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      assigneeName.toLowerCase().includes(search.toLowerCase()) ||
      projectName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statusColor = (status) => {
    if (status === "Completed") {
      return "bg-green-100 text-green-800";
    }

    if (status === "In Progress") {
      return "bg-[#FFD6DC] text-[#49333B]";
    }

    if (status === "Under Review") {
      return "bg-purple-100 text-purple-800";
    }

    return "bg-[#FFF1E4] text-[#795C66]";
  };

  const today = new Date().toISOString().split("T")[0];

  // Existing attachments for the currently edited task
  const currentTask = tasks.find(
    (task) => task._id === editId
  );

  const existingAttachments = currentTask?.attachments || [];

  const visibleAttachments = existingAttachments.filter(
    (attachment) =>
      !removedAttachmentIds.includes(attachment._id)
  );

  return (
    <div className="flex min-h-screen bg-[#FFF1E4]">
      <AdminSidebar />

      <div className="flex-1 min-w-0">
        <AdminNavbar
          title="Task Management"
          subtitle="Create, assign and track employee tasks"
        />

        <main className="p-6 md:p-8">
          <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-[#49333B]">
                All Tasks ({tasks.length})
              </h1>

              <p className="text-[#795C66] mt-1">
                Synchronized live with MongoDB Atlas.
              </p>
            </div>

            {canManage && (
              <Button
                onClick={handleAdd}
                className="bg-[#CB7087] hover:bg-[#B65C76] text-white px-5 py-6 rounded-xl"
              >
                + Create New Task
              </Button>
            )}
          </div>

          {/* Search and filter */}
          <div className="bg-white border border-[#EDBECA] p-5 rounded-xl mb-6 grid md:grid-cols-2 gap-4">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search task, project, or employee..."
              className="h-auto border-[#EDBECA] rounded-lg p-3"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-[#EDBECA] rounded-lg p-3"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Under Review">Under Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Task list */}
          <div className="bg-white rounded-xl border border-[#EDBECA] overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead className="bg-[#FFD6DC] text-[#49333B]">
                <tr>
                  <th className="p-4">Task</th>
                  <th className="p-4">Project</th>
                  <th className="p-4">Assigned To</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Deadline</th>
                  {canManage && <th className="p-4">Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((task) => (
                  <tr
                    key={task._id}
                    className="border-t border-[#EDBECA]"
                  >
                    <td className="p-4">
                      <p className="font-semibold text-[#49333B]">
                        {task.title}
                      </p>

                      <p className="text-sm text-[#795C66] mt-1">
                        {task.description}
                      </p>
                    </td>

                    <td className="p-4 text-[#795C66]">
                      {task.project?.name || "—"}
                    </td>

                    <td className="p-4 text-[#795C66]">
                      {task.assignedTo?.name || "Unassigned"}
                    </td>

                    <td className="p-4 text-[#795C66]">
                      {task.priority}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                          task.status
                        )}`}
                      >
                        {task.status} ({task.progress || 0}%)
                      </span>
                    </td>

                    <td className="p-4 text-[#795C66]">
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "Not set"}
                    </td>

                    {canManage && (
                      <td className="p-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleEdit(task)}
                            className="text-[#CB7087] font-semibold hover:underline"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(task._id)}
                            className="text-red-600 font-semibold hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}

                {!loading && filteredTasks.length === 0 && (
                  <tr>
                    <td
                      colSpan={canManage ? 7 : 6}
                      className="text-center p-8 text-[#795C66]"
                    >
                      No tasks found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* Create/Edit form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#EDBECA] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-[#49333B] mb-5">
              {editId ? "Edit Task" : "Create New Task"}
            </h2>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
            >
              {/* Task Title */}
              <div>
                <Label className="mb-1.5 text-[#49333B]">
                  Task Title
                </Label>

                <Input
                  {...register("title")}
                  className="h-auto border-[#EDBECA] p-3 rounded-lg"
                  placeholder="Enter task title"
                />

                {errors.title && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.title.message}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <Label className="mb-1.5 text-[#49333B]">
                  Description
                </Label>

                <textarea
                  {...register("description")}
                  rows="3"
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                  placeholder="Describe the task"
                />

                {errors.description && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.description.message}
                  </p>
                )}
              </div>

              {/* Project */}
              <div>
                <Label className="mb-1.5 text-[#49333B]">
                  Project
                </Label>

                <select
                  {...register("project")}
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                >
                  <option value="">Select a project</option>

                  {projects.map((proj) => (
                    <option key={proj._id} value={proj._id}>
                      {proj.name}
                    </option>
                  ))}
                </select>

                {errors.project && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.project.message}
                  </p>
                )}
              </div>

              {/* Assign Employee */}
              <div>
                <Label className="mb-1.5 text-[#49333B]">
                  Assign Employee
                </Label>

                <select
                  {...register("assignedTo")}
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                >
                  <option value="">Select a team member</option>

                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} ({member.role})
                    </option>
                  ))}
                </select>

                {errors.assignedTo && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.assignedTo.message}
                  </p>
                )}
              </div>

              {/* Priority and Status */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="mb-1.5 text-[#49333B]">
                    Priority
                  </Label>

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

                <div>
                  <Label className="mb-1.5 text-[#49333B]">
                    Status
                  </Label>

                  <select
                    {...register("status")}
                    className="w-full border border-[#EDBECA] p-3 rounded-lg"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* Deadline */}
              <div>
                <Label className="mb-1.5 text-[#49333B]">
                  Deadline
                </Label>

                <Input
                  type="date"
                  min={editId ? undefined : today}
                  {...register("dueDate")}
                  className="h-auto border-[#EDBECA] p-3 rounded-lg"
                />

                {errors.dueDate && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.dueDate.message}
                  </p>
                )}
              </div>

              {/* STEP 2.6 - Attachment Upload */}
              <div>
                <Label className="mb-1.5 text-[#49333B]">
                  Task Attachments
                </Label>

                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg"
                  onChange={handleFileChange}
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                />

                <p className="text-xs text-[#795C66] mt-1">
                  PDF, JPG and JPEG. Maximum 5 files, 10 MB each.
                </p>
              </div>

              {/* STEP 2.7 - Existing Attachments */}
              {editId && (
                <div className="space-y-2">
                  <Label className="text-[#49333B]">
                    Existing Attachments
                  </Label>

                  {visibleAttachments.length > 0 ? (
                    visibleAttachments.map((attachment) => (
                      <div
                        key={attachment._id}
                        className="flex justify-between items-center bg-[#FFF1E4] p-3 rounded-lg"
                      >
                        <a
                          href={attachment.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-[#49333B] underline break-all"
                        >
                          {attachment.originalName}
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveExistingAttachment(
                              attachment._id
                            )
                          }
                          className="text-red-600 text-sm font-semibold ml-3"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[#795C66]">
                      No existing attachments.
                    </p>
                  )}
                </div>
              )}

              {/* STEP 2.7 - Newly Selected Files */}
              {selectedFiles.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-[#49333B]">
                    New Files Selected
                  </Label>

                  {selectedFiles.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex justify-between items-center bg-[#FFF1E4] p-3 rounded-lg"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-[#49333B] break-all">
                          {file.name}
                        </p>

                        <p className="text-xs text-[#795C66]">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveSelectedFile(index)
                        }
                        className="text-red-600 text-sm font-semibold ml-3"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Form Error */}
              {formError && (
                <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                  {formError}
                </p>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border-[#EDBECA] py-5 rounded-lg"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-[#CB7087] hover:bg-[#B65C76] text-white py-5 rounded-lg"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editId
                    ? "Update Task"
                    : "Create Task"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
