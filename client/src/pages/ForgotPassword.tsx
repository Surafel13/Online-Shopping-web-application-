import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowLeft, Mail } from "lucide-react";
import { PageTransition } from "../components/layout/PageTransition";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { authService } from "../services/authService";
import { getApiErrorMessage } from "../lib/errors";
import { showError, showSuccess } from "../redux/slices/uiSlice";
import type { AppDispatch } from "../redux/store";

export function ForgotPassword() {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const initialEmail =
    (location.state as { email?: string } | null)?.email || "";

  const [email, setEmail] = useState(initialEmail);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubmitting(true);
    try {
      const message = await authService.forgotPassword(email);
      setSubmittedMessage(message);
      dispatch(showSuccess(message));
    } catch (error) {
      dispatch(
        showError(getApiErrorMessage(error, "Failed to send reset link.")),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
              <Mail className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Forgot password?
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Enter your email address and we&apos;ll send you a link to reset
              your password.
            </p>
          </div>

          {submittedMessage ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                {submittedMessage}
              </div>
              <Link
                to="/login"
                className="inline-flex items-center justify-center w-full text-sm font-medium text-blue-600 hover:underline"
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Email address
                </label>
                <Input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isSubmitting ? "Sending..." : "Send reset link"}
              </Button>
              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center text-sm text-blue-600 hover:underline"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back to sign in
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
