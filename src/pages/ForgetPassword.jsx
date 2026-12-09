import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, ArrowLeft, KeyRound, CheckCircle } from "lucide-react";

import API from "../api/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/Card";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

function ForgotPassword() {
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data) => {
    try {
      setServerError("");
      const response = await API.post("/users/forgot-password", {
        email: data.email,
      });
      setSubmittedMessage(
        response.data?.message || "Your password reset request has been received."
      );
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          "Unable to process password reset request."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF1E4] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#EDBECA] ring-0 overflow-hidden">
        <CardHeader className="p-7 sm:p-9 pb-0">
          <h1 className="text-2xl font-bold text-[#CB7087]">PulseWorks AI</h1>

          <div className="w-16 h-16 bg-[#FFD6DC] rounded-2xl flex items-center justify-center mt-7 mb-5">
            <KeyRound size={30} className="text-[#CB7087]" />
          </div>

          <h2 className="text-2xl font-bold text-[#49333B]">
            Forgot your password?
          </h2>

          <p className="text-sm text-[#795C66] mt-3 leading-6">
            Don't worry! Enter your registered email address. We'll help you
            reset your password.
          </p>
        </CardHeader>

        <CardContent className="p-7 sm:p-9 pt-6">
          {!submittedMessage ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <Label className="text-sm font-medium text-[#49333B] mb-2">
                  Email Address
                </Label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-3 top-3.5 text-[#CB7087]"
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

              {serverError && (
                <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                  {serverError}
                </p>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#CB7087] hover:bg-[#B65C76] text-white font-semibold py-6 rounded-xl shadow-md"
              >
                {isSubmitting ? "Submitting..." : "Send Reset Request"}
              </Button>
            </form>
          ) : (
            <div className="bg-[#FFD6DC]/60 border border-[#EDBECA] rounded-xl p-4">
              <CheckCircle className="text-[#CB7087] mb-2" size={28} />

              <p className="font-semibold text-[#49333B]">Request submitted!</p>

              <p className="text-sm text-[#795C66] mt-1">{submittedMessage}</p>
            </div>
          )}
        </CardContent>

        <CardFooter className="bg-[#FFD6DC]/60 border-t border-[#EDBECA] p-5 justify-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#CB7087] hover:underline"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default ForgotPassword;
