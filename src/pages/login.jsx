
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LockKeyhole, Mail, ArrowLeft, Eye, EyeOff } from "lucide-react";

import API from "../api/axios";
import { useAuth, dashboardRouteByRole } from "../context/AuthContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must contain at least 8 characters"),
  role: z.enum(["admin", "manager", "employee"]),
});

function Login() {
  const navigate = useNavigate();
  const { login, refreshUser } = useAuth();

  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      role: "admin",
    },
  });

  const handleLogin = async (formData) => {
    try {
      setServerError("");

      // Step 1: Send login credentials
      const response = await API.post("/users/login", {
        email: formData.email,
        password: formData.password,
      });

      const { success, message, user, token } = response.data;

      if (!success || !user || !token) {
        setServerError(message || "Invalid login response.");
        return;
      }

      // Step 2: Check selected role
      if (user.role !== formData.role) {
        await API.post("/users/logout");

        setServerError(
          `This account belongs to the ${user.role} role. Please select the correct role.`
        );
        return;
      }

      // Step 3: Store per-tab token & user in sessionStorage and verify
      login(user, token);
      const authenticatedUser = await refreshUser();

      if (!authenticatedUser) {
        setServerError(
          "Login succeeded, but session verification failed. Please try again."
        );
        return;
      }

      // Step 4: Navigate to the correct dashboard
      const targetRoute = dashboardRouteByRole[authenticatedUser.role];

      if (!targetRoute) {
        setServerError("Your account has an invalid role.");
        return;
      }

      navigate(targetRoute, { replace: true });

    } catch (error) {
      console.error("Login error:", error);

      setServerError(
        error.response?.data?.message ||
        "Unable to connect to the server. Please try again."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF1E4] flex items-center justify-center p-5">
      <div className="w-full max-w-md">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[#795C66] hover:text-[#CB7087] mb-6"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <Card className="w-full bg-white border border-[#EDBECA] ring-0 shadow-xl rounded-3xl overflow-hidden">

          <CardHeader className="text-center pt-8">

            <div className="mx-auto w-16 h-16 bg-[#FFD6DC] text-[#CB7087] rounded-2xl flex items-center justify-center mb-4">
              <LockKeyhole size={30} />
            </div>

            <CardTitle className="text-2xl font-bold text-[#CB7087]">
              PulseWorks AI
            </CardTitle>

            <CardDescription className="text-[#795C66] mt-2">
              Welcome back! Sign in to your workspace.
            </CardDescription>

          </CardHeader>

          <CardContent>

            <form
              onSubmit={handleSubmit(handleLogin)}
              className="space-y-5"
            >

              {/* Email */}
              <div>
                <Label className="text-sm font-medium text-[#49333B] mb-2">
                  Email Address
                </Label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-3.5 text-[#CB7087]"
                  />

                  <Input
                    {...register("email")}
                    type="email"
                    placeholder="you@example.com"
                    className="h-auto pl-10 pr-3 py-3 border-[#EDBECA] rounded-xl bg-[#FFF1E4]/50 focus-visible:ring-[#CB7087]"
                  />
                </div>

                {errors.email && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label className="text-sm font-medium text-[#49333B]">
                    Password
                  </Label>

                  <Link
                    to="/forgot-password"
                    className="text-sm text-[#CB7087] hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3 top-3.5 text-[#CB7087]"
                  />

                  <Input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="h-auto pl-10 pr-10 py-3 border-[#EDBECA] rounded-xl bg-[#FFF1E4]/50 focus-visible:ring-[#CB7087]"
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

                {errors.password && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Role */}
              <div>
                <Label className="text-sm font-medium text-[#49333B] mb-2">
                  Workspace Role
                </Label>

                <select
                  {...register("role")}
                  className="w-full p-3 border border-[#EDBECA] rounded-xl bg-[#FFF1E4]/50 outline-none focus:ring-2 focus:ring-[#CB7087]"
                >
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="employee">Employee</option>
                </select>
              </div>

              {/* Server Error */}
              {serverError && (
                <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl text-center">
                  {serverError}
                </p>
              )}

              {/* Login Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#CB7087] hover:bg-[#B65C76] text-white py-6 rounded-xl font-semibold disabled:opacity-60"
              >
                {isSubmitting ? "Logging in..." : "Login to Workspace"}
              </Button>

            </form>

          </CardContent>

          <CardFooter className="flex-col gap-3 pb-7 bg-[#FFD6DC]/40 border-[#EDBECA]">

            <p className="text-sm text-[#795C66]">
              Setting up a new organization?{" "}
              <Link
                to="/signup"
                className="text-[#CB7087] font-bold hover:underline"
              >
                Admin Setup
              </Link>
            </p>

          </CardFooter>

        </Card>
      </div>
    </div>
  );
}

export default Login;
