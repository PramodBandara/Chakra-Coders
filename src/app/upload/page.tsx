import type { Metadata } from "next";
import { UploadForm } from "@/components/upload-form";

export const metadata: Metadata = {
  title: "Upload",
};

export default function UploadPage() {
  return (
    <div>
      <p className="text-sm font-medium tracking-[0.16em] text-pine uppercase">Students</p>
      <h1 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Upload a note</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Choose a file, then use Suggest with Gemini to fill the subject, lesson, description, and tags. Edit those
        suggestions before you submit. The file stays pending until a person accepts it.
      </p>
      <div className="mt-8">
        <UploadForm />
      </div>
    </div>
  );
}
