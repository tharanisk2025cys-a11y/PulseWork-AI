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
import PasswordStrengthMeter from "@/components/ui/PasswordStrengthMeter";
import { Plus, Search, Pencil, Trash2, Eye, EyeOff } from "lucide-react";

const createMemberSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  department: z.string().min(2, "Department is required"),
  role: z.enum(["manager", "employee"]),
  isActive: z.enum(["true", "false"]),
});

const editMemberSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 8, {
      message: "New password must be at least 8 characters",
    }),
  department: z.string().min(2, "Department is required"),
  role: z.enum(["admin", "manager", "employee"]),
  isActive: z.enum(["true", "false"]),
});

function Team() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(editId ? editMemberSchema : createMemberSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      department: "Development",
      role: "employee",
      isActive: "true",
    },
  });

  const watchedPassword = watch("password", "");

  useEffect(() => {
    let ignore = false;
    API.get("/users")
      .then(({ data }) => {
        if (!ignore && data.success) {
          setMembers(data.users || []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setServerError(
            err.response?.data?.message || "Failed to load team members."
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

  const openAdd = () => {
    setEditId(null);
    setServerError("");
    reset({
      name: "",
      email: "",
      password: "",
      department: "Development",
      role: "employee",
      isActive: "true",
    });
    setShowForm(true);
  };

  const handleEdit = (member) => {
    setEditId(member._id);
    setServerError("");
    reset({
      name: member.name || "",
      email: member.email || "",
      password: "",
      department: member.department || "General",
      role: member.role || "employee",
      isActive: member.isActive === false ? "false" : "true",
    });
    setShowForm(true);
  };

  const onSubmit = async (data) => {
    try {
      setServerError("");
      const payload = {
        name: data.name,
        email: data.email,
        department: data.department,
        role: data.role,
        isActive: data.isActive === "true",
      };

      if (data.password) {
        payload.password = data.password;
      }

      if (editId) {
        const res = await API.put(`/users/${editId}`, payload);
        if (res.data.success) {
          setMembers((prev) =>
            prev.map((m) => (m._id === editId ? res.data.user : m))
          );
        }
      } else {
        const res = await API.post("/users", payload);
        if (res.data.success) {
          setMembers((prev) => [res.data.user, ...prev]);
        }
      }
      setShowForm(false);
      setEditId(null);
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Failed to save team member."
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this member?")) return;
    try {
      const res = await API.delete(`/users/${id}`);
      if (res.data.success) {
        setMembers((prev) => prev.filter((m) => m._id !== id));
      }
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Failed to remove team member."
      );
    }
  };

  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.email} ${member.department || ""} ${member.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-[#FFF1E4] text-[#49333B]">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Navbar
          title="Team Management"
          subtitle="Manage your organization's team members"
        />

        <main className="p-6 md:p-8">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold">Team Directory</h1>
              <p className="text-[#795C66] mt-1">
                {isAdmin
                  ? "Create Manager and Employee accounts in MongoDB Atlas."
                  : "View active managers and employees in your organization."}
              </p>
            </div>

            {isAdmin && (
              <Button
                onClick={openAdd}
                className="flex items-center gap-2 bg-[#CB7087] hover:bg-[#B65C76] text-white px-5 py-6 rounded-xl"
              >
                <Plus size={18} /> Add Member
              </Button>
            )}
          </div>

          {serverError && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
            <div className="bg-white border border-[#EDBECA] p-5 rounded-2xl shadow-sm">
              <p className="text-sm text-[#795C66]">Total Members</p>
              <h2 className="text-3xl font-bold mt-2">{members.length}</h2>
            </div>

            <div className="bg-white border border-[#EDBECA] p-5 rounded-2xl shadow-sm">
              <p className="text-sm text-[#795C66]">Managers</p>
              <h2 className="text-3xl font-bold mt-2">
                {members.filter((m) => m.role === "manager").length}
              </h2>
            </div>

            <div className="bg-white border border-[#EDBECA] p-5 rounded-2xl shadow-sm">
              <p className="text-sm text-[#795C66]">Active Members</p>
              <h2 className="text-3xl font-bold mt-2">
                {members.filter((m) => m.isActive !== false).length}
              </h2>
            </div>
          </div>

          <div className="bg-white border border-[#EDBECA] p-5 rounded-2xl shadow-sm">
            <div className="relative max-w-sm mb-6">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-[#CB7087]"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="h-auto bg-[#FFF1E4]/40 border-[#EDBECA] rounded-xl py-3 pl-10 pr-4"
              />
            </div>

            {loading ? (
              <p className="text-center py-8 text-[#795C66]">
                Loading team members...
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[650px]">
                  <thead>
                    <tr className="border-b border-[#EDBECA] bg-[#FFF1E4]/60">
                      <th className="p-3">Member</th>
                      <th className="p-3">Department</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Status</th>
                      {isAdmin && <th className="p-3">Actions</th>}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredMembers.map((member) => (
                      <tr
                        key={member._id}
                        className="border-b border-[#FFF1E4]"
                      >
                        <td className="p-3">
                          <div className="font-semibold">{member.name}</div>
                          <div className="text-sm text-[#795C66]">
                            {member.email}
                          </div>
                        </td>

                        <td className="p-3">
                          {member.department || "General"}
                        </td>
                        <td className="p-3 capitalize font-medium">
                          {member.role}
                        </td>

                        <td className="p-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              member.isActive !== false
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {member.isActive !== false ? "Active" : "Inactive"}
                          </span>
                        </td>

                        {isAdmin && (
                          <td className="p-3">
                            <div className="flex gap-3">
                              <button
                                onClick={() => handleEdit(member)}
                                className="text-[#CB7087] hover:opacity-80"
                                title="Edit member"
                              >
                                <Pencil size={18} />
                              </button>

                              {member._id !== user?.id && (
                                <button
                                  onClick={() => handleDelete(member._id)}
                                  className="text-red-600 hover:opacity-80"
                                  title="Remove member"
                                >
                                  <Trash2 size={18} />
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredMembers.length === 0 && (
                  <p className="text-center py-8 text-[#795C66]">
                    No team members found.
                  </p>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {showForm && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white border border-[#EDBECA] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4"
          >
            <h2 className="text-2xl font-bold text-[#49333B]">
              {editId ? "Edit Member" : "Add New Member"}
            </h2>

            <div>
              <Label className="mb-1.5">Full Name</Label>
              <Input
                {...register("name")}
                placeholder="Full name"
                className="h-auto border-[#EDBECA] p-3"
              />
              {errors.name && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <Label className="mb-1.5">Email Address</Label>
              <Input
                type="email"
                {...register("email")}
                placeholder="Email address"
                className="h-auto border-[#EDBECA] p-3"
              />
              {errors.email && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label className="mb-1.5">
                {editId
                  ? "New Password (leave blank to keep current)"
                  : "Password (min 8 chars)"}
              </Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder={
                    editId ? "Optional new password" : "Create temporary password"
                  }
                  className="h-auto border-[#EDBECA] p-3 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-3.5 text-[#795C66] hover:text-[#CB7087]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <PasswordStrengthMeter password={watchedPassword} />
              {errors.password && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <Label className="mb-1.5">Department</Label>
              <Input
                {...register("department")}
                placeholder="Department"
                className="h-auto border-[#EDBECA] p-3"
              />
              {errors.department && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.department.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5">Role</Label>
                <select
                  {...register("role")}
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                >
                  {editId && <option value="admin">Admin</option>}
                  <option value="manager">Manager</option>
                  <option value="employee">Employee</option>
                </select>
              </div>

              <div>
                <Label className="mb-1.5">Status</Label>
                <select
                  {...register("isActive")}
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
                className="px-5 py-5 border-[#EDBECA] rounded-lg"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-5 bg-[#CB7087] hover:bg-[#B65C76] text-white rounded-lg"
              >
                {isSubmitting ? "Saving..." : "Save Member"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Team;
