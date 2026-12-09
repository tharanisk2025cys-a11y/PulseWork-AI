
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  FolderKanban,
  ClipboardList,
  UserCog,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const role = user?.role || "employee";

  const allMenuItems = [
    {
      name: "Overall Dashboard",
      path: "/admin-dashboard",
      icon: LayoutDashboard,
      roles: ["admin"],
    },
    {
      name: "Manager Dashboard",
      path: "/manager-dashboard",
      icon: BriefcaseBusiness,
      roles: ["admin", "manager"],
    },
    {
      name: "Employee Dashboard",
      path: "/employee-dashboard",
      icon: Users,
      roles: ["admin", "manager", "employee"],
    },
    {
      name: "Projects",
      path: "/projects",
      icon: FolderKanban,
      roles: ["admin", "manager", "employee"],
    },
    {
      name: "Tasks",
      path: "/tasks",
      icon: ClipboardList,
      roles: ["admin", "manager", "employee"],
    },
    {
      name: "Team",
      path: "/team",
      icon: UserCog,
      roles: ["admin", "manager"],
    },
    {
      name: "AI Assistant",
      path: "/ai-assistant",
      icon: Sparkles,
      roles: ["admin", "manager", "employee"],
    },
  ];

  const menuItems = allMenuItems.filter((item) =>
    item.roles.includes(role)
  );

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const initial = user?.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  return (
    <aside
      className={`min-h-screen flex flex-col bg-[#CB7087] text-white
      transition-all duration-300 ease-in-out shrink-0
      ${collapsed ? "w-20" : "w-64"}`}
    >
      {/* Brand */}
      <div className="flex items-center justify-between p-5 border-b border-white/20">
        {!collapsed && (
          <div>
            <h1 className="text-xl font-bold">PulseWorks AI</h1>
            <p className="text-xs text-white/75">
              Enterprise Workspace
            </p>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-white/15 transition"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={21} />
          ) : (
            <PanelLeftClose size={21} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <div className="px-3 py-7 flex-1">
        {!collapsed && (
          <p className="text-xs font-semibold tracking-widest text-white/70 px-3 mb-5 uppercase">
            {role} console
          </p>
        )}

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                title={collapsed ? item.name : ""}
                className={({ isActive }) =>
                  `flex items-center gap-3 p-3 rounded-xl
                  transition-all duration-200
                  ${
                    isActive
                      ? "bg-[#FFD6DC] text-[#693B4B] shadow-md"
                      : "text-white hover:bg-white/15"
                  }
                  ${collapsed ? "justify-center" : ""}`
                }
              >
                <Icon size={21} />

                {!collapsed && (
                  <span className="font-medium text-sm">
                    {item.name}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Profile */}
      <div className="p-3 border-t border-white/20">
        {!collapsed && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/15 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#FFF1E4] text-[#CB7087] flex items-center justify-center font-bold shrink-0">
              {initial}
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">
                {user?.name || "Workspace User"}
              </p>

              <p className="text-xs text-white/75 capitalize">
                {user?.role || "member"}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          title="Logout"
          className={`flex items-center gap-3 p-3 w-full rounded-xl hover:bg-white/15 transition ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut size={20} />

          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
