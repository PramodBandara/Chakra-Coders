import type { Metadata } from "next";
import { SavedNotes } from "@/components/saved-notes";

export const metadata: Metadata = {
  title: "Saved notes",
};

export default function SavedNotesPage() {
  return <SavedNotes />;
}
