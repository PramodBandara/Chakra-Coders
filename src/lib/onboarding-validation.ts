import { SUBJECTS } from "@/lib/constants";
import {
  ADULT_PURPOSES,
  AL_STREAMS,
  GRADES,
  MASTERS_YEARS,
  MAX_AGE,
  MAX_FIELD_OTHER_LENGTH,
  MAX_INSTITUTION_LENGTH,
  MEDIUMS,
  MIN_AGE,
  STUDY_FIELDS,
  UNIVERSITY_YEARS,
  USER_TYPES,
  requiresStream,
  type AdultPurpose,
  type ALStream,
  type Grade,
  type Medium,
  type StudyField,
  type StudyYear,
  type UserType,
} from "@/lib/onboarding-options";

export type OnboardingField =
  | "age"
  | "userType"
  | "grade"
  | "stream"
  | "universityYear"
  | "fieldOfStudy"
  | "fieldOther"
  | "institution"
  | "adultPurpose";

export type OnboardingFieldError = "required" | "invalid" | "range" | "too_long";

export type OnboardingErrors = Partial<Record<OnboardingField, OnboardingFieldError>>;

export type OnboardingInput = {
  age?: string | number;
  userType?: string;
  grade?: string;
  stream?: string;
  medium?: string;
  subjects?: string[];
  universityYear?: string;
  fieldOfStudy?: string;
  fieldOther?: string;
  institution?: string;
  adultPurpose?: string;
};

export type OnboardingAnswers = {
  age: number;
  userType: UserType;
  grade?: Grade;
  stream?: ALStream;
  medium?: Medium;
  subjects?: string[];
  universityYear?: StudyYear;
  fieldOfStudy?: StudyField;
  fieldOther?: string;
  institution?: string;
  adultPurpose?: AdultPurpose;
};

const USER_TYPE_SET = new Set<string>(USER_TYPES);
const GRADE_SET = new Set<string>(GRADES);
const STREAM_SET = new Set<string>(AL_STREAMS);
const MEDIUM_SET = new Set<string>(MEDIUMS);
const UNIVERSITY_YEAR_SET = new Set<string>(UNIVERSITY_YEARS);
const MASTERS_YEAR_SET = new Set<string>(MASTERS_YEARS);
const STUDY_FIELD_SET = new Set<string>(STUDY_FIELDS);
const ADULT_PURPOSE_SET = new Set<string>(ADULT_PURPOSES);
const SUBJECT_SET = new Set<string>(SUBJECTS);

function text(value: string | undefined) {
  return value?.trim() ?? "";
}

function readAge(raw: string | number | undefined): { age: number | null; error: OnboardingFieldError | null } {
  const value = raw === undefined || raw === null ? "" : String(raw).trim();
  if (!value) return { age: null, error: "required" };
  const digitsOnly = Array.from(value).every((character) => character >= "0" && character <= "9");
  if (!digitsOnly) return { age: null, error: "range" };
  const age = Number(value);
  if (!Number.isSafeInteger(age) || age < MIN_AGE || age > MAX_AGE) return { age: null, error: "range" };
  return { age, error: null };
}

export function validateOnboarding(input: OnboardingInput): OnboardingErrors {
  const errors: OnboardingErrors = {};
  const age = readAge(input.age);
  if (age.error) errors.age = age.error;

  const userType = text(input.userType);
  if (!userType) {
    errors.userType = "required";
    return errors;
  }
  if (!USER_TYPE_SET.has(userType)) {
    errors.userType = "invalid";
    return errors;
  }

  if (userType === "school_student") {
    const grade = text(input.grade);
    if (!grade) errors.grade = "required";
    else if (!GRADE_SET.has(grade)) errors.grade = "invalid";

    if (requiresStream(grade)) {
      const stream = text(input.stream);
      if (!stream) errors.stream = "required";
      else if (!STREAM_SET.has(stream)) errors.stream = "invalid";
    }
    return errors;
  }

  if (userType === "undergraduate" || userType === "masters") {
    const year = text(input.universityYear);
    const yearSet = userType === "undergraduate" ? UNIVERSITY_YEAR_SET : MASTERS_YEAR_SET;
    if (!year) errors.universityYear = "required";
    else if (!yearSet.has(year)) errors.universityYear = "invalid";

    const field = text(input.fieldOfStudy);
    if (!field) errors.fieldOfStudy = "required";
    else if (!STUDY_FIELD_SET.has(field)) errors.fieldOfStudy = "invalid";
    else if (field === "other") {
      const other = text(input.fieldOther);
      if (!other) errors.fieldOther = "required";
      else if (other.length > MAX_FIELD_OTHER_LENGTH) errors.fieldOther = "too_long";
    }

    if (text(input.institution).length > MAX_INSTITUTION_LENGTH) errors.institution = "too_long";
    return errors;
  }

  const purpose = text(input.adultPurpose);
  if (!purpose) errors.adultPurpose = "required";
  else if (!ADULT_PURPOSE_SET.has(purpose)) errors.adultPurpose = "invalid";
  return errors;
}

function normalizeSubjects(values: string[] | undefined) {
  if (!values) return [];
  const seen = new Set<string>();
  const subjects: string[] = [];
  for (const value of values) {
    const subject = text(value);
    if (!SUBJECT_SET.has(subject) || seen.has(subject)) continue;
    seen.add(subject);
    subjects.push(subject);
  }
  return subjects;
}

export function normalizeOnboarding(input: OnboardingInput): OnboardingAnswers | null {
  if (Object.keys(validateOnboarding(input)).length > 0) return null;
  const { age } = readAge(input.age);
  if (age === null) return null;

  const userType = text(input.userType) as UserType;
  const answers: OnboardingAnswers = { age, userType };

  if (userType === "school_student") {
    const grade = text(input.grade) as Grade;
    answers.grade = grade;
    if (requiresStream(grade)) answers.stream = text(input.stream) as ALStream;
    const medium = text(input.medium);
    if (MEDIUM_SET.has(medium)) answers.medium = medium as Medium;
    const subjects = normalizeSubjects(input.subjects);
    if (subjects.length > 0) answers.subjects = subjects;
    return answers;
  }

  if (userType === "undergraduate" || userType === "masters") {
    answers.universityYear = text(input.universityYear) as StudyYear;
    const field = text(input.fieldOfStudy) as StudyField;
    answers.fieldOfStudy = field;
    if (field === "other") answers.fieldOther = text(input.fieldOther);
    const institution = text(input.institution);
    if (institution) answers.institution = institution;
    return answers;
  }

  answers.adultPurpose = text(input.adultPurpose) as AdultPurpose;
  const subjects = normalizeSubjects(input.subjects);
  if (subjects.length > 0) answers.subjects = subjects;
  return answers;
}

export type OnboardingWarning = "school_age_check" | "higher_education_age_check";

export function onboardingWarnings(input: OnboardingInput): OnboardingWarning[] {
  const { age } = readAge(input.age);
  if (age === null) return [];
  const userType = text(input.userType);
  const warnings: OnboardingWarning[] = [];
  if (userType === "school_student" && (age < 12 || age > 22)) warnings.push("school_age_check");
  if ((userType === "undergraduate" || userType === "masters") && age < 16) {
    warnings.push("higher_education_age_check");
  }
  return warnings;
}
