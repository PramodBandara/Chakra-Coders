import type { Metadata } from "next";
import { UploadForm } from "@/components/upload-form";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Upload",
};

export default function UploadPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Students"
        title="Upload a note"
        description="Add the subject, description, and an optional lesson name and tags. The file stays pending until a person accepts it."
      />
      <div className="mt-8">
        <UploadForm />
      </div>
    </div>
  );
}
