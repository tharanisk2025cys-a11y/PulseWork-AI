
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import API from "../api/axios";

import { useAuth } from "./AuthContext";
import useRealtimeTasks from "../hooks/useRealtimeTasks";

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const { isAuthenticated } = useAuth();

  // ======================================
  // 1. STATE MANAGEMENT
  // ======================================

  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestToast, setLatestToast] = useState(null);

  const [loading, setLoading] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const [error, setError] = useState("");
  const [notificationError, setNotificationError] = useState("");

  // ======================================
  // 2. FETCH TASKS
  // ======================================

  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated) {
      setTasks([]);
      setLoading(false);
      return [];
    }

    try {
      setLoading(true);
      setError("");

      const { data } = await API.get("/tasks");

      if (data.success) {
        const fetchedTasks = data.tasks || [];
        setTasks(fetchedTasks);
        return fetchedTasks;
      }

      setTasks([]);
      return [];
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to load tasks";

      setError(message);
      console.error("Fetch tasks error:", err);

      return [];
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // ======================================
  // 3. FETCH PERSISTENT NOTIFICATIONS
  // ======================================

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      setNotificationLoading(false);
      return [];
    }

    try {
      setNotificationLoading(true);
      setNotificationError("");

      const { data } = await API.get("/notifications");

      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);

        return data.notifications || [];
      }

      return [];
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load notifications";

      setNotificationError(message);
      console.error("Fetch notifications error:", err);

      return [];
    } finally {
      setNotificationLoading(false);
    }
  }, [isAuthenticated]);

  // ======================================
  // 4. FETCH DATA AFTER AUTHENTICATION
  // ======================================

  useEffect(() => {
    if (!isAuthenticated) return;
    let ignore = false;

    Promise.all([API.get("/tasks"), API.get("/notifications")])
      .then(([tasksRes, notifRes]) => {
        if (ignore) return;
        if (tasksRes.data.success) {
          setTasks(tasksRes.data.tasks || []);
        }
        if (notifRes.data.success) {
          setNotifications(notifRes.data.notifications || []);
          setUnreadCount(notifRes.data.unreadCount || 0);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.response?.data?.message || "Failed to load workspace data");
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
          setNotificationLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [isAuthenticated]);

  // ======================================
  // 5. CREATE TASK
  // ======================================

  const addTask = async (taskData) => {
    const formData = new FormData();

    Object.entries(taskData).forEach(([key, value]) => {
      if (key === "attachments") {
        if (Array.isArray(value)) {
          value.forEach((file) => {
            formData.append("attachments", file);
          });
        }
      } else if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });

    const { data } = await API.post("/tasks", formData);

    if (data.success && data.task) {
      setTasks((previousTasks) => [
        data.task,
        ...previousTasks,
      ]);
    }

    return data;
  };

  // ======================================
  // 6. EDIT TASK
  // ======================================

  const editTask = async (id, updatedData) => {
    const formData = new FormData();

    Object.entries(updatedData).forEach(([key, value]) => {
      if (key === "attachments") {
        if (Array.isArray(value)) {
          value.forEach((file) => {
            formData.append("attachments", file);
          });
        }
      } else if (key === "removeAttachments") {
        formData.append(
          "removeAttachments",
          JSON.stringify(value)
        );
      } else if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });

    const { data } = await API.put(
      `/tasks/${id}`,
      formData
    );

    if (data.success && data.task) {
      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          String(task._id) === String(id)
            ? data.task
            : task
        )
      );
    }

    return data;
  };

  // ======================================
  // 7. DELETE TASK
  // ======================================

  const deleteTask = async (id) => {
    const { data } = await API.delete(`/tasks/${id}`);

    if (data.success) {
      setTasks((previousTasks) =>
        previousTasks.filter(
          (task) => String(task._id) !== String(id)
        )
      );
    }

    return data;
  };

  // ======================================
  // 8. EMPLOYEE PROGRESS UPDATE
  // ======================================

  const updateEmployeeTask = async (id, update) => {
    const { data } = await API.patch(
      `/tasks/${id}/progress`,
      update
    );

    if (data.success && data.task) {
      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          String(task._id) === String(id)
            ? data.task
            : task
        )
      );
    }

    return data;
  };

  // ======================================
  // 9. MARK ONE NOTIFICATION AS READ
  // ======================================

  const markNotificationAsRead = useCallback(
    async (notificationId) => {
      try {
        const { data } = await API.patch(
          `/notifications/${notificationId}/read`
        );

        if (data.success) {
          setNotifications((previousNotifications) =>
            previousNotifications.map((notification) =>
              String(notification._id) ===
              String(notificationId)
                ? {
                    ...notification,
                    isRead: true,
                    readAt:
                      data.notification?.readAt ||
                      new Date().toISOString(),
                  }
                : notification
            )
          );

          setUnreadCount(data.unreadCount ?? 0);
        }

        return data;
      } catch (err) {
        console.error(
          "Mark notification as read error:",
          err
        );
        throw err;
      }
    },
    []
  );

  // ======================================
  // 10. MARK ALL NOTIFICATIONS AS READ
  // ======================================

  const markAllNotificationsAsRead = useCallback(
    async () => {
      try {
        const { data } = await API.patch(
          "/notifications/read-all"
        );

        if (data.success) {
          const readAt = new Date().toISOString();

          setNotifications((previousNotifications) =>
            previousNotifications.map((notification) => ({
              ...notification,
              isRead: true,
              readAt: notification.readAt || readAt,
            }))
          );

          setUnreadCount(0);
        }

        return data;
      } catch (err) {
        console.error(
          "Mark all notifications as read error:",
          err
        );
        throw err;
      }
    },
    []
  );

  // ======================================
  // 11. REAL-TIME TASK UPDATE HANDLER
  // ======================================

  const handleTaskUpdated = useCallback(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ======================================
  // 12. REAL-TIME NOTIFICATION HANDLER
  // ======================================

  const handleNotification = useCallback((notification) => {
    if (!notification) return;

    const notificationId =
      notification._id || notification.id;

    setNotifications((previousNotifications) => {
      // Prevent duplicate notifications.
      if (
        notificationId &&
        previousNotifications.some(
          (item) =>
            String(item._id || item.id) ===
            String(notificationId)
        )
      ) {
        return previousNotifications;
      }

      return [
        notification,
        ...previousNotifications,
      ].slice(0, 50);
    });

    if (notification.isRead !== true) {
      setUnreadCount((previousCount) => previousCount + 1);
    }

    setLatestToast(notification);
  }, []);

  useEffect(() => {
    if (!latestToast) return;
    const timer = setTimeout(() => setLatestToast(null), 5000);
    return () => clearTimeout(timer);
  }, [latestToast]);

  const dismissToast = useCallback(() => {
    setLatestToast(null);
  }, []);

  const sendAnnouncement = useCallback(async ({ title, message }) => {
    const { data } = await API.post("/notifications/announcement", {
      title,
      message,
    });
    return data;
  }, []);

  // ======================================
  // 13. REAL-TIME TASK DELETION HANDLER
  // ======================================

  const handleTaskDeleted = useCallback((data) => {
    if (!data?.taskId) return;

    setTasks((previousTasks) =>
      previousTasks.filter(
        (task) =>
          String(task._id) !== String(data.taskId)
      )
    );
  }, []);

  // ======================================
  // 14. REGISTER SOCKET.IO LISTENERS
  // ======================================

  useRealtimeTasks({
    onTaskUpdated: handleTaskUpdated,
    onNotification: handleNotification,
    onTaskDeleted: handleTaskDeleted,
  });

  // ======================================
  // 15. LEGACY CLEAR NOTIFICATIONS
  // ======================================

  const clearNotifications = useCallback(() => {
    // Clears only the frontend list.
    // MongoDB notification records are not deleted.
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  // ======================================
  // 18. PROVIDE CONTEXT
  // ======================================

  return (
    <TaskContext.Provider
      value={{
        // Task data
        tasks: isAuthenticated ? tasks : [],
        loading,
        error,

        // Notification data
        notifications: isAuthenticated ? notifications : [],
        unreadCount: isAuthenticated ? unreadCount : 0,
        latestToast: isAuthenticated ? latestToast : null,
        notificationLoading,
        notificationError,

        // Task operations
        fetchTasks,
        addTask,
        editTask,
        deleteTask,
        updateEmployeeTask,

        // Notification operations
        fetchNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        sendAnnouncement,
        dismissToast,
        clearNotifications,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

// ======================================
// 19. CUSTOM HOOK
// ======================================

export function useTasks() {
  return useContext(TaskContext);
}
