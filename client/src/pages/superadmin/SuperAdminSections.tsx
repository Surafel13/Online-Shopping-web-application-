import { SectionPlaceholder } from "./SectionPlaceholder";
import { PageTransition } from "../../components/layout/PageTransition";
import { ChangePasswordForm } from "../../components/common/ChangePasswordForm";

export { SuperAdminProducts } from "./SuperAdminProducts";
export { SuperAdminCategories } from "./SuperAdminCategories";
export { SuperAdminOrders } from "./SuperAdminOrders";
export { SuperAdminPayments } from "./SuperAdminPayments";
export { SuperAdminReviews } from "./SuperAdminReviews";
export { SuperAdminUsers } from "./SuperAdminUsers";
export { SuperAdminReports } from "./SuperAdminReports";
export { SuperAdminActivityLogs } from "./SuperAdminActivityLogs";

export const SuperAdminAdmins = () => <SectionPlaceholder slug="admins" />;
export const SuperAdminInventory = () => (
  <SectionPlaceholder slug="inventory" />
);
export const SuperAdminSettings = () => <SectionPlaceholder slug="settings" />;
export const SuperAdminProfile = () => (
  <PageTransition>
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Super Admin Security
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Update your super-admin account password.
        </p>
      </div>
      <div className="bg-card border rounded-xl shadow-sm p-6">
        <ChangePasswordForm />
      </div>
    </div>
  </PageTransition>
);
