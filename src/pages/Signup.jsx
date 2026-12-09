import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PasswordStrengthMeter from "@/components/ui/PasswordStrengthMeter";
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
} from "@/components/ui/Card";

const signupSchema = z
  .object({
    name: z.string().min(3, "Name must contain at least 3 characters"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must contain at least 8 characters"),
    confirmPassword: z.string(),
    setupKey: z.string().min(1, "Admin setup key is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
  });

  const watchedPassword = watch("password", "");

  const onSubmit = async (data) => {
    try {
      setServerError("");
      setSuccessMsg("");

      const response = await API.post("/users/setup-admin", {
        name: data.name,
        email: data.email,
        password: data.password,
        setupKey: data.setupKey,
      });

      if (response.data.success) {
        if (response.data.token && response.data.user) {
          login(response.data.user, response.data.token);
          setSuccessMsg("Admin account created! Redirecting to dashboard...");
          setTimeout(() => navigate("/admin-dashboard", { replace: true }), 900);
        } else {
          setSuccessMsg("Admin account created successfully! Please log in.");
          setTimeout(() => navigate("/login"), 1200);
        }
      }
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          "Unable to create Admin account. Please try again."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF1E4] flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#EDBECA] ring-0 overflow-hidden">
        <CardHeader className="p-7 sm:p-9 pb-0">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-[#CB7087]">PulseWorks AI</h1>
            <Link
              to="/login"
              className="text-[#CB7087] font-semibold hover:underline"
            >
              Login
            </Link>
          </div>

          <div className="w-14 h-14 rounded-2xl bg-[#FFD6DC] flex items-center justify-center mb-5">
            <UserRound size={28} className="text-[#CB7087]" />
          </div>

          <CardTitle className="text-2xl font-bold text-[#49333B]">
            Create Admin Account
          </CardTitle>

          <CardDescription className="text-sm text-[#795C66] mt-2">
            Set up your PulseWorks AI organization administrator.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-7 sm:p-9 pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div>
              <Label className="text-sm font-medium mb-2 text-[#49333B]">
                Full Name
              </Label>

              <div className="relative">
                <UserRound
                  className="absolute left-3 top-3.5 text-[#CB7087]"
                  size={19}
                />

                <Input
                  {...register("name")}
                  type="text"
                  placeholder="Enter your full name"
                  className="h-auto pl-10 pr-3 py-3 rounded-xl border-[#EDBECA] bg-[#FFF1E4]/50 focus-visible:ring-[#CB7087]"
                />
              </div>

              {errors.name && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <Label className="text-sm font-medium mb-2 text-[#49333B]">
                Email Address
              </Label>

              <div className="relative">
                <Mail
                  className="absolute left-3 top-3.5 text-[#CB7087]"
                  size={19}
                />

                <Input
                  {...register("email")}
                  type="email"
                  placeholder="you@example.com"
                  className="h-auto pl-10 pr-3 py-3 rounded-xl border-[#EDBECA] bg-[#FFF1E4]/50 focus-visible:ring-[#CB7087]"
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
              <Label className="text-sm font-medium mb-2 text-[#49333B]">
                Password
              </Label>

              <div className="relative">
                <LockKeyhole
                  className="absolute left-3 top-3.5 text-[#CB7087]"
                  size={19}
                />

                <Input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  className="h-auto pl-10 pr-10 py-3 rounded-xl border-[#EDBECA] bg-[#FFF1E4]/50 focus-visible:ring-[#CB7087]"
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

            {/* Confirm Password */}
            <div>
              <Label className="text-sm font-medium mb-2 text-[#49333B]">
                Confirm Password
              </Label>

              <div className="relative">
                <LockKeyhole
                  className="absolute left-3 top-3.5 text-[#CB7087]"
                  size={19}
                />

                <Input
                  {...register("confirmPassword")}
                  type="password"
                  placeholder="Confirm your password"
                  className="h-auto pl-10 pr-3 py-3 rounded-xl border-[#EDBECA] bg-[#FFF1E4]/50 focus-visible:ring-[#CB7087]"
                />
              </div>

              {errors.confirmPassword && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Admin Setup Key */}
            <div>
              <Label className="text-sm font-medium mb-2 text-[#49333B]">
                Admin Setup Key
              </Label>

              <div className="relative">
                <ShieldCheck
                  className="absolute left-3 top-3.5 text-[#CB7087]"
                  size={19}
                />

                <Input
                  {...register("setupKey")}
                  type="password"
                  placeholder="Enter admin setup key"
                  className="h-auto pl-10 pr-3 py-3 rounded-xl border-[#EDBECA] bg-[#FFF1E4]/50 focus-visible:ring-[#CB7087]"
                />
              </div>

              {errors.setupKey && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.setupKey.message}
                </p>
              )}
            </div>

            {serverError && (
              <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                {serverError}
              </p>
            )}

            {successMsg && (
              <div className="flex items-center gap-2 text-green-700 text-sm bg-green-50 p-3 rounded-lg">
                <CheckCircle2 size={18} />
                <span>{successMsg}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#CB7087] hover:bg-[#B65C76] disabled:opacity-60 text-white font-semibold py-6 rounded-xl shadow-md"
            >
              {isSubmitting
                ? "Creating Admin Account..."
                : "Create Admin Account"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="bg-[#FFD6DC]/60 border-t border-[#EDBECA] p-5 justify-center">
          <p className="text-sm text-[#795C66]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-[#CB7087] font-bold hover:underline"
            >
              Login
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

export default Signup;
