import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Check, Eye, EyeOff, KeyRound } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { profileService } from "../../services/profileService";
import { getApiErrorMessage } from "../../lib/errors";
import { cn } from "../../lib/utils";
import { setAuthToken } from "../../redux/slices/authSlice";
import { showSuccess } from "../../redux/slices/uiSlice";
import type { AppDispatch } from "../../redux/store";
import type { IChangePassword } from "../../types/user.types";

type PasswordField = keyof IChangePassword;

const PASSWORD_FIELDS = [
  ["currentPassword", "Current Password", "Enter your current password"],
  ["newPassword", "New Password", "Min. 8 characters"],
  ["confirmPassword", "Confirm New Password", "Repeat your new password"],
] as const;

const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = [
  "",
  "bg-red-500",
  "bg-amber-500",
  "bg-blue-500",
  "bg-emerald-500",
];
const emptyPasswords: IChangePassword = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

interface ChangePasswordFormProps {
  hasPassword?: boolean;
  email?: string;
}

export function ChangePasswordForm({
  hasPassword = true,
  email,
}: ChangePasswordFormProps) {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [form, setForm] = useState<IChangePassword>(emptyPasswords);
  const [show, setShow] = useState<Partial<Record<PasswordField, boolean>>>({});
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const score = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((rule) =>
    rule.test(form.newPassword),
  ).length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    setIsUpdating(true);
    try {
      const token = await profileService.changePassword(form);
      if (token) {
        dispatch(setAuthToken(token));
      }
      dispatch(showSuccess("Password updated successfully."));
      setSaved(true);
      setForm(emptyPasswords);
      setTimeout(() => setSaved(false), 4000);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Failed to update password."));
    } finally {
      setIsUpdating(false);
    }
  };

  if (!hasPassword) {
    return (
      <div className="max-w-lg space-y-4">
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground mb-1">
            Signed in with Google
          </p>
          <p>
            Your account does not have a local password yet. You can set one
            using the password reset flow.
          </p>
        </div>
        <Button
          type="button"
          className="bg-blue-600 hover:bg-blue-700 text-white"
          onClick={() =>
            navigate("/forgot-password", { state: { email: email || "" } })
          }
        >
          <KeyRound className="h-4 w-4 mr-2" />
          Set Password via Email
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-5">
      {PASSWORD_FIELDS.map(([key, label, placeholder]) => (
        <div key={key}>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {label}
          </label>
          <div className="relative">
            <Input
              placeholder={placeholder}
              value={form[key]}
              type={show[key] ? "text" : "password"}
              onChange={(e) =>
                setForm((f) => ({ ...f, [key]: e.target.value }))
              }
              className="pr-10"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={`${show[key] ? "Hide" : "Show"} ${label.toLowerCase()}`}
              onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))}
            >
              {show[key] ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {key === "newPassword" && form.newPassword && (
            <div className="mt-2 flex items-center gap-3">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 flex-1 rounded-full",
                      i <= score ? STRENGTH_COLORS[score] : "bg-muted",
                    )}
                  />
                ))}
              </div>
              <span className="text-xs font-medium">
                {STRENGTH_LABELS[score]}
              </span>
            </div>
          )}
        </div>
      ))}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-sm text-red-600"
        >
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <Button
          type="submit"
          disabled={isUpdating}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {isUpdating ? "Updating..." : "Update password"}
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
            <Check className="h-4 w-4" /> Updated!
          </span>
        )}
      </div>
    </form>
  );
}
