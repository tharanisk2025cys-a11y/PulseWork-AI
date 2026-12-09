
import { useEffect } from "react";
import socket from "../api/socket";

export default function useRealtimeTasks({
  onTaskUpdated,
  onNotification,
  onTaskDeleted,
}) {
  useEffect(() => {
    if (onTaskUpdated) {
      socket.on("task:updated", onTaskUpdated);
    }

    if (onNotification) {
      socket.on("notification:new", onNotification);
    }

    if (onTaskDeleted) {
      socket.on("task:deleted", onTaskDeleted);
    }

    return () => {
      if (onTaskUpdated) {
        socket.off("task:updated", onTaskUpdated);
      }

      if (onNotification) {
        socket.off("notification:new", onNotification);
      }

      if (onTaskDeleted) {
        socket.off("task:deleted", onTaskDeleted);
      }
    };
  }, [onTaskUpdated, onNotification, onTaskDeleted]);
}
