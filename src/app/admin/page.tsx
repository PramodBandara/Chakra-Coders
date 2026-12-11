import type { Metadata } from "next";
import { AdminNotes } from "@/components/admin-notes";
import { AdminQueue } from "@/components/admin-queue";
import { ModeratorAccess } from "@/components/moderator-access";
import { PageHeader } from "@/components/page-header";
import { ReportedNotes } from "@/components/reported-notes";

export const metadata: Metadata = {
  title: "Review",
};

export default function AdminPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Moderation"
        title="Review queue"
        description="Accept a note to publish it. Decline with a reason so the student can edit and resubmit."
      />
      <div className="mt-8 grid gap-8">
        <ModeratorAccess />
        <AdminQueue />
        <ReportedNotes />
        <AdminNotes />
      </div>
    </div>
  );
}
