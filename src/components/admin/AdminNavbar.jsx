import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Bell,
  CheckCheck,
  LogOut,
  Megaphone,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTasks } from "../../context/TaskContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const announcementSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  message: z.string().min(5, "Announcement message must be at least 5 characters"),
});

function Navbar({
  title = "Dashboard",
  subtitle = "Manage your workspace activities",
}) {
  const { user, logout } = useAuth();
  const {
    notifications,
    unreadCount,
    latestToast,
    dismissToast,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    sendAnnouncement,
  } = useTasks();
  const navigate = useNavigate();

  const [openDropdown, setOpenDropdown] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [announcementFeedback, setAnnouncementFeedback] = useState("");
  const [announcementError, setAnnouncementError] = useState("");
  const dropdownRef = useRef(null);

  const canAnnounce = user?.role === "admin" || user?.role === "manager";
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: "",
      message: "",
    },
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpenDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const handleNotificationClick = async (notification) => {
    const id = notification._id || notification.id;
    if (id && !notification.isRead) {
      try {
        await markNotificationAsRead(id);
      } catch {
        // Error logged in TaskContext
      }
    }
    setOpenDropdown(false);
  };

  const onSubmitAnnouncement = async (data) => {
    try {
      setAnnouncementError("");
      setAnnouncementFeedback("");
      const res = await sendAnnouncement(data);
      if (res.success) {
        setAnnouncementFeedback(res.message || "Announcement broadcasted!");
        reset();
        setTimeout(() => {
          setShowAnnouncementModal(false);
          setAnnouncementFeedback("");
        }, 1000);
      }
    } catch (err) {
      setAnnouncementError(
        err.response?.data?.message || "Failed to broadcast announcement."
      );
    }
  };

  const badgeLabel = (type) => {
    if (type === "ANNOUNCEMENT") return "Announcement";
    if (type === "TASK_ASSIGNED" || type === "TASK_REASSIGNED")
      return "Task Assigned";
    if (type === "TASK_COMPLETED") return "Completed";
    return "Update";
  };

  return (
    <>
      <header className="w-full bg-white border-b border-[#EDBECA] px-6 py-4 flex justify-between items-center gap-4 relative z-30">
        <div>
          <h2 className="text-xl font-bold text-[#49333B]">{title}</h2>
          <p className="text-sm text-[#795C66]">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          {canAnnounce && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setAnnouncementError("");
                setAnnouncementFeedback("");
                setShowAnnouncementModal(true);
              }}
              className="border-[#EDBECA] text-[#49333B] hover:bg-[#FFD6DC]"
            >
              <Megaphone size={16} className="text-[#CB7087]" />
              <span className="hidden md:inline">Announce</span>
            </Button>
          )}

          {/* Notification Bell */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setOpenDropdown((prev) => !prev)}
              aria-label="Notifications"
              className="relative p-2.5 rounded-full bg-[#FFF1E4] border border-[#EDBECA] text-[#49333B] hover:bg-[#FFD6DC] transition"
            >
              <Bell size={18} className="text-[#CB7087]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#CB7087] text-white text-[11px] font-bold flex items-center justify-center">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {openDropdown && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#EDBECA] rounded-2xl shadow-xl overflow-hidden z-50">
                <div className="flex items-center justify-between px-4 py-3 bg-[#FFF1E4] border-b border-[#EDBECA]">
                  <div>
                    <h3 className="font-bold text-sm text-[#49333B]">
                      Notifications
                    </h3>
                    <p className="text-xs text-[#795C66]">
                      {unreadCount} unread
                    </p>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsAsRead()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#CB7087] hover:underline"
                    >
                      <CheckCheck size={14} />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[#FFF1E4]">
                  {notifications.length === 0 ? (
                    <p className="text-sm text-[#795C66] text-center py-8 px-4">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((item) => {
                      const isUnread = !item.isRead;
                      const isAnnouncement = item.type === "ANNOUNCEMENT";

                      return (
                        <button
                          key={item._id || item.id}
                          type="button"
                          onClick={() => handleNotificationClick(item)}
                          className={`w-full text-left px-4 py-3 hover:bg-[#FFF1E4]/60 transition flex gap-3 ${
                            isUnread ? "bg-[#FFD6DC]/25" : "bg-white"
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                              isAnnouncement
                                ? "bg-amber-100 text-amber-700"
                                : "bg-[#FFD6DC] text-[#CB7087]"
                            }`}
                          >
                            {isAnnouncement ? (
                              <Megaphone size={16} />
                            ) : (
                              <Bell size={16} />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                  isAnnouncement
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-[#FFD6DC] text-[#693B4B]"
                                }`}
                              >
                                {badgeLabel(item.type)}
                              </span>
                              {isUnread && (
                                <span className="w-2 h-2 rounded-full bg-[#CB7087]" />
                              )}
                            </div>

                            <p className="text-sm font-semibold text-[#49333B] mt-1 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#795C66] mt-0.5 line-clamp-2">
                              {item.message}
                            </p>
                            <p className="text-[11px] text-[#795C66]/80 mt-1">
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleString()
                                : ""}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 bg-[#FFF1E4] border border-[#EDBECA] px-3 py-1.5 rounded-full">
            <div className="w-8 h-8 rounded-full bg-[#CB7087] text-white flex items-center justify-center font-bold text-sm">
              {initial}
            </div>

            <div className="hidden sm:block pr-1">
              <p className="text-sm font-semibold text-[#49333B] leading-tight">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-[#795C66] capitalize leading-tight">
                {user?.role || "member"}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="border-[#EDBECA] text-[#CB7087] hover:bg-[#FFD6DC]"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      {/* Real-time Notification Toast */}
      {latestToast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full bg-white border-2 border-[#CB7087] rounded-2xl shadow-2xl p-4 flex items-start gap-3 animate-fade-up">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              latestToast.type === "ANNOUNCEMENT"
                ? "bg-amber-100 text-amber-700"
                : "bg-[#FFD6DC] text-[#CB7087]"
            }`}
          >
            {latestToast.type === "ANNOUNCEMENT" ? (
              <Megaphone size={19} />
            ) : (
              <Bell size={19} />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase text-[#CB7087]">
              {badgeLabel(latestToast.type)}
            </p>
            <p className="text-sm font-bold text-[#49333B] mt-0.5">
              {latestToast.title}
            </p>
            <p className="text-xs text-[#795C66] mt-1">{latestToast.message}</p>
          </div>

          <button
            type="button"
            onClick={dismissToast}
            className="text-[#795C66] hover:text-[#49333B]"
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Common Announcement Modal */}
      {showAnnouncementModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#EDBECA] rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#FFD6DC] text-[#CB7087] flex items-center justify-center">
                  <Megaphone size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#49333B]">
                    Send Common Announcement
                  </h3>
                  <p className="text-xs text-[#795C66]">
                    Notifies all active workspace members in real time
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAnnouncementModal(false)}
                className="text-[#795C66] hover:text-[#49333B]"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(onSubmitAnnouncement)}
              className="space-y-4"
            >
              <div>
                <Label className="mb-1.5 text-[#49333B]">
                  Announcement Title
                </Label>
                <Input
                  {...register("title")}
                  placeholder="e.g., Company All-Hands Tomorrow at 10 AM"
                  className="h-auto p-3 border-[#EDBECA]"
                />
                {errors.title && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <Label className="mb-1.5 text-[#49333B]">Message</Label>
                <textarea
                  {...register("message")}
                  rows="4"
                  placeholder="Write your announcement for everyone..."
                  className="w-full border border-[#EDBECA] p-3 rounded-lg"
                />
                {errors.message && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.message.message}
                  </p>
                )}
              </div>

              {announcementError && (
                <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                  {announcementError}
                </p>
              )}

              {announcementFeedback && (
                <p className="text-green-700 text-sm bg-green-50 p-3 rounded-lg">
                  {announcementFeedback}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAnnouncementModal(false)}
                  className="flex-1 border-[#EDBECA] py-5 rounded-lg"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-[#CB7087] hover:bg-[#B65C76] text-white py-5 rounded-lg"
                >
                  {isSubmitting ? "Sending..." : "Broadcast to All"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
