import { PageTransition } from "../../components/layout/PageTransition";
import { ChangePasswordForm } from "../../components/common/ChangePasswordForm";

export function AdminChangePassword() {
  return (
    <PageTransition>
      <div className="p-6 md:p-8 max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Change Password</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Update your admin account password.
          </p>
        </div>
        <div className="bg-card border rounded-xl shadow-sm p-6">
          <ChangePasswordForm />
        </div>
      </div>
    </PageTransition>
  );
}
