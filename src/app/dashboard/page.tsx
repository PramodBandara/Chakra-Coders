import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <div>
      <PageHeader eyebrow="Your desk" title="Dashboard" />
      <div className="mt-8">
        <Dashboard />
      </div>
    </div>
  );
}
