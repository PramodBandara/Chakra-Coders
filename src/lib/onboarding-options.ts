import { SUBJECTS } from "@/lib/constants";

export const MIN_AGE = 10;
export const MAX_AGE = 99;
export const MAX_FIELD_OTHER_LENGTH = 80;
export const MAX_INSTITUTION_LENGTH = 100;

export const USER_TYPES = ["school_student", "undergraduate", "masters", "other_adult"] as const;
export type UserType = (typeof USER_TYPES)[number];

export const GRADES = ["below_10", "10", "11", "12", "13"] as const;
export type Grade = (typeof GRADES)[number];

export const A_LEVEL_GRADES: readonly Grade[] = ["12", "13"];

export function requiresStream(grade: string): boolean {
  return A_LEVEL_GRADES.includes(grade as Grade);
}

export const AL_STREAMS = [
  "physical_science",
  "biological_science",
  "commerce",
  "arts",
  "technology",
  "not_sure",
] as const;
export type ALStream = (typeof AL_STREAMS)[number];

export const MEDIUMS = ["sinhala", "tamil", "english"] as const;
export type Medium = (typeof MEDIUMS)[number];

export const UNIVERSITY_YEARS = ["1", "2", "3", "4", "5_plus"] as const;
export type UniversityYear = (typeof UNIVERSITY_YEARS)[number];

export const MASTERS_YEARS = ["1", "2", "thesis_or_completed"] as const;
export type MastersYear = (typeof MASTERS_YEARS)[number];

export type StudyYear = UniversityYear | MastersYear;

export const STUDY_FIELDS = [
  "engineering",
  "it_computing",
  "medicine_health",
  "management_commerce",
  "arts_humanities",
  "science",
  "law",
  "other",
] as const;
export type StudyField = (typeof STUDY_FIELDS)[number];

export const ADULT_PURPOSES = [
  "parent_guardian",
  "teacher_tutor",
  "self_learner",
  "professional",
  "other",
] as const;
export type AdultPurpose = (typeof ADULT_PURPOSES)[number];

export type Subject = (typeof SUBJECTS)[number];

export const SUBJECT_OPTIONS = SUBJECTS;
