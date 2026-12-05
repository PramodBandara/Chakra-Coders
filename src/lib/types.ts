export type NoteStatus = "pending" | "approved" | "declined" | "removed";

export type NoteFileType = "pdf" | "jpeg" | "png";

export type AppRole = "guest" | "student" | "moderator" | "admin";

export type StaffRole = "moderator" | "admin";

import type { OnboardingAnswers } from "@/lib/onboarding-validation";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: Exclude<AppRole, "guest">;
  karma: number;
  createdAt: Date | null;
  onboarding: OnboardingAnswers | null;
  onboardingCompleted: boolean;
};

export type AiFlagKind = "blurry" | "wrong-subject" | "off-topic" | "inappropriate";

export type AiFlag = {
  kind: AiFlagKind;
  reason: string;
};

export type QuizQuestion = {
  prompt: string;
  choices: string[];
  answer: number;
};

export type Note = {
  id: string;
  uploaderId: string;
  subject: string;
  description: string;
  lessonName: string | null;
  tags: string[];
  summary: string | null;
  searchText: string | null;
  aiFlags: AiFlag[];
  status: NoteStatus;
  fileUrl: string;
  fileType: NoteFileType;
  avgRating: number;
  ratingCount: number;
  score: number;
  declineReason: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type NoteDraft = {
  subject: string;
  description: string;
  lessonName: string;
  tags: string;
};
