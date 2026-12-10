import { io } from "socket.io-client";

const SOCKET_URL = (
  import.meta.env.VITE_SOCKET_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,

  auth: (callback) => {
    callback({
      token: sessionStorage.getItem("token") || "",
    });
  },

  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  timeout: 20000,
});

export default socket;