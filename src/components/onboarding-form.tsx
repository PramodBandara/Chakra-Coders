"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { useLanguage } from "@/components/language-provider";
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
  SUBJECT_OPTIONS,
  UNIVERSITY_YEARS,
  USER_TYPES,
  requiresStream,
  type AdultPurpose,
  type ALStream,
  type Grade,
  type MastersYear,
  type Medium,
  type StudyField,
  type UniversityYear,
  type UserType,
} from "@/lib/onboarding-options";
import {
  normalizeOnboarding,
  onboardingWarnings,
  validateOnboarding,
  type OnboardingAnswers,
  type OnboardingErrors,
  type OnboardingField,
  type OnboardingFieldError,
} from "@/lib/onboarding-validation";
import { subjectLabel } from "@/lib/messages";

export type { OnboardingAnswers } from "@/lib/onboarding-validation";

export type OnboardingFormProps = {
  mode: "create" | "edit";
  initialValues?: Partial<OnboardingAnswers>;
  onSubmit: (answers: OnboardingAnswers) => void | Promise<void>;
  submitting?: boolean;
  errorMessage?: string;
};

type FormValues = {
  age: string;
  userType: UserType | "";
  grade: Grade | "";
  stream: ALStream | "";
  medium: Medium | "";
  subjects: string[];
  universityYear: UniversityYear | MastersYear | "";
  fieldOfStudy: StudyField | "";
  fieldOther: string;
  institution: string;
  adultPurpose: AdultPurpose | "";
};

const FIELD_ORDER: readonly (OnboardingField | "consent")[] = [
  "age",
  "userType",
  "grade",
  "stream",
  "universityYear",
  "fieldOfStudy",
  "fieldOther",
  "institution",
  "adultPurpose",
  "consent",
];

function toFormValues(initial?: Partial<OnboardingAnswers>): FormValues {
  return {
    age: initial?.age !== undefined ? String(initial.age) : "",
    userType: initial?.userType ?? "",
    grade: initial?.grade ?? "",
    stream: initial?.stream ?? "",
    medium: initial?.medium ?? "",
    subjects: [...(initial?.subjects ?? [])],
    universityYear: initial?.universityYear ?? "",
    fieldOfStudy: initial?.fieldOfStudy ?? "",
    fieldOther: initial?.fieldOther ?? "",
    institution: initial?.institution ?? "",
    adultPurpose: initial?.adultPurpose ?? "",
  };
}

function describedBy(...ids: Array<string | false | null | undefined>) {
  const list = ids.filter((id): id is string => Boolean(id));
  return list.length > 0 ? list.join(" ") : undefined;
}

export function OnboardingForm({
  mode,
  initialValues,
  onSubmit,
  submitting = false,
  errorMessage,
}: OnboardingFormProps) {
  const { t, locale } = useLanguage();
  const baseId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<FormValues>(() => toFormValues(initialValues));
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<OnboardingErrors>({});
  const [consentError, setConsentError] = useState(false);
  const [pending, setPending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const busy = submitting || pending;
  const warnings = onboardingWarnings(values);
  const fieldId = (field: string) => `${baseId}-${field}`;
  const errorId = (field: string) => `${baseId}-${field}-error`;
  const ageHintId = `${baseId}-age-hint`;

  function clearError(...fields: OnboardingField[]) {
    setErrors((current) => {
      let changed = false;
      const next = { ...current };
      for (const field of fields) {
        if (next[field]) {
          delete next[field];
          changed = true;
        }
      }
      return changed ? next : current;
    });
  }

  function chooseUserType(next: UserType) {
    setValues((current) => {
      if (current.userType === next) return current;
      return {
        age: current.age,
        userType: next,
        grade: "",
        stream: "",
        medium: "",
        subjects: [],
        universityYear: "",
        fieldOfStudy: "",
        fieldOther: "",
        institution: "",
        adultPurpose: "",
      };
    });
    setErrors({});
    setSubmitError(null);
  }

  function chooseGrade(next: Grade) {
    setValues((current) => ({
      ...current,
      grade: next,
      stream: requiresStream(next) ? current.stream : "",
    }));
    clearError("grade", "stream");
  }

  function chooseField(next: StudyField) {
    setValues((current) => ({
      ...current,
      fieldOfStudy: next,
      fieldOther: next === "other" ? current.fieldOther : "",
    }));
    clearError("fieldOfStudy", "fieldOther");
  }

  function toggleSubject(subject: string, checked: boolean) {
    setValues((current) => ({
      ...current,
      subjects: checked
        ? [...current.subjects.filter((item) => item !== subject), subject]
        : current.subjects.filter((item) => item !== subject),
    }));
  }

  function focusField(field: OnboardingField | "consent") {
    const target = formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
    if (!target) return;
    if (target.matches("fieldset")) {
      target.querySelector<HTMLElement>("input")?.focus();
      return;
    }
    target.focus();
  }

  function errorText(field: OnboardingField, code: OnboardingFieldError) {
    switch (field) {
      case "age":
        return code === "required" ? t.onboardingErrorAgeRequired : t.onboardingErrorAgeRange;
      case "userType":
        return t.onboardingErrorUserType;
      case "grade":
        return t.onboardingErrorGrade;
      case "stream":
        return t.onboardingErrorStream;
      case "universityYear":
        return t.onboardingErrorYear;
      case "fieldOfStudy":
        return t.onboardingErrorField;
      case "fieldOther":
        return code === "too_long" ? t.onboardingErrorFieldOtherLength : t.onboardingErrorFieldOtherRequired;
      case "institution":
        return t.onboardingErrorInstitutionLength;
      case "adultPurpose":
        return t.onboardingErrorAdultPurpose;
    }
  }

  function errorFor(field: OnboardingField) {
    const code = errors[field];
    if (!code) return null;
    return (
      <p id={errorId(field)} role="alert" className="mt-2 text-sm text-clay">
        {errorText(field, code)}
      </p>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setSubmitError(null);
    const nextErrors = validateOnboarding(values);
    const nextConsentError = mode === "create" && !consent;
    setErrors(nextErrors);
    setConsentError(nextConsentError);
    const firstInvalid = FIELD_ORDER.find((field) =>
      field === "consent" ? nextConsentError : Boolean(nextErrors[field]),
    );
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }
    const answers = normalizeOnboarding(values);
    if (!answers) return;
    setPending(true);
    try {
      await onSubmit(answers);
    } catch {
      setSubmitError(t.onboardingErrorSubmit);
    } finally {
      setPending(false);
    }
  }

  function renderSubjects() {
    return (
      <fieldset>
        <legend className="label">
          {t.onboardingSubjectsLegend}{" "}
          <span className="font-normal text-muted">({t.onboardingOptional})</span>
        </legend>
        <p className="mb-2 text-xs leading-5 text-muted">{t.onboardingSubjectsHint}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {SUBJECT_OPTIONS.map((subject) => (
            <label key={subject} className="flex items-start gap-2 text-sm leading-5">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 accent-pine"
                checked={values.subjects.includes(subject)}
                onChange={(event) => toggleSubject(subject, event.target.checked)}
              />
              <span>{subjectLabel(locale, subject)}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  const yearOptions =
    values.userType === "masters"
      ? MASTERS_YEARS.map((year) => ({ value: year, label: t.onboardingMastersYearLabels[year] }))
      : UNIVERSITY_YEARS.map((year) => ({ value: year, label: t.onboardingUniversityYearLabels[year] }));
  const warningMessages = warnings.map((warning) =>
    warning === "school_age_check" ? t.onboardingWarningSchoolAge : t.onboardingWarningUniversityAge,
  );

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="rounded-lg border border-line bg-card p-6 sm:p-8"
    >
      <p className="text-sm leading-6 text-muted">{t.onboardingIntro}</p>

      <div className="mt-6 grid gap-6">
        <div>
          <label htmlFor={fieldId("age")} className="block sm:max-w-40">
            <span className="label">{t.onboardingAgeLabel}</span>
            <input
              id={fieldId("age")}
              data-field="age"
              className="field"
              type="number"
              inputMode="numeric"
              min={MIN_AGE}
              max={MAX_AGE}
              step={1}
              required
              value={values.age}
              placeholder={t.onboardingAgePlaceholder}
              aria-invalid={Boolean(errors.age)}
              aria-describedby={describedBy(ageHintId, errors.age && errorId("age"))}
              onChange={(event) => {
                setValues((current) => ({ ...current, age: event.target.value }));
                clearError("age");
              }}
            />
          </label>
          <p id={ageHintId} className="mt-1.5 text-xs leading-5 text-muted">
            {t.onboardingAgeHint}
          </p>
          {errorFor("age")}
        </div>

        <fieldset
          data-field="userType"
          aria-describedby={errors.userType ? errorId("userType") : undefined}
        >
          <legend className="label">{t.onboardingUserTypeLegend}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {USER_TYPES.map((userType) => (
              <label
                key={userType}
                className="flex cursor-pointer items-center gap-3 rounded-md border border-line bg-card px-3 py-2.5 text-sm transition-colors has-[:checked]:border-pine has-[:checked]:bg-pine/5"
              >
                <input
                  type="radio"
                  name={`${baseId}-userType`}
                  value={userType}
                  checked={values.userType === userType}
                  onChange={() => chooseUserType(userType)}
                  className="h-4 w-4 shrink-0 accent-pine"
                  required
                />
                <span>{t.onboardingUserTypeLabels[userType]}</span>
              </label>
            ))}
          </div>
          {errorFor("userType")}
        </fieldset>

        {values.userType === "school_student" ? (
          <div className="grid gap-5 rounded-lg border border-line bg-paper p-4 sm:p-5">
            <div>
              <label htmlFor={fieldId("grade")} className="block sm:max-w-72">
                <span className="label">{t.onboardingGradeLegend}</span>
                <select
                  id={fieldId("grade")}
                  data-field="grade"
                  className="field"
                  value={values.grade}
                  required
                  aria-invalid={Boolean(errors.grade)}
                  aria-describedby={errors.grade ? errorId("grade") : undefined}
                  onChange={(event) => chooseGrade(event.target.value as Grade)}
                >
                  <option value="">{t.onboardingSelectPlaceholder}</option>
                  {GRADES.map((grade) => (
                    <option key={grade} value={grade}>
                      {t.onboardingGradeLabels[grade]}
                    </option>
                  ))}
                </select>
              </label>
              {errorFor("grade")}
            </div>

            {requiresStream(values.grade) ? (
              <div>
                <label htmlFor={fieldId("stream")} className="block sm:max-w-72">
                  <span className="label">{t.onboardingStreamLegend}</span>
                  <select
                    id={fieldId("stream")}
                    data-field="stream"
                    className="field"
                    value={values.stream}
                    required
                    aria-invalid={Boolean(errors.stream)}
                    aria-describedby={errors.stream ? errorId("stream") : undefined}
                    onChange={(event) => {
                      setValues((current) => ({ ...current, stream: event.target.value as FormValues["stream"] }));
                      clearError("stream");
                    }}
                  >
                    <option value="">{t.onboardingSelectPlaceholder}</option>
                    {AL_STREAMS.map((stream) => (
                      <option key={stream} value={stream}>
                        {t.onboardingStreamLabels[stream]}
                      </option>
                    ))}
                  </select>
                </label>
                {errorFor("stream")}
              </div>
            ) : null}

            <fieldset>
              <legend className="label">
                {t.onboardingMediumLegend}{" "}
                <span className="font-normal text-muted">({t.onboardingOptional})</span>
              </legend>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {MEDIUMS.map((medium) => (
                  <label key={medium} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={`${baseId}-medium`}
                      value={medium}
                      checked={values.medium === medium}
                      onChange={() => setValues((current) => ({ ...current, medium }))}
                      className="h-4 w-4 accent-pine"
                    />
                    <span>{t.onboardingMediumLabels[medium]}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {renderSubjects()}
          </div>
        ) : null}

        {values.userType === "undergraduate" || values.userType === "masters" ? (
          <div className="grid gap-5 rounded-lg border border-line bg-paper p-4 sm:p-5">
            <div>
              <label htmlFor={fieldId("universityYear")} className="block sm:max-w-72">
                <span className="label">{t.onboardingYearLegend}</span>
                <select
                  id={fieldId("universityYear")}
                  data-field="universityYear"
                  className="field"
                  value={values.universityYear}
                  required
                  aria-invalid={Boolean(errors.universityYear)}
                  aria-describedby={errors.universityYear ? errorId("universityYear") : undefined}
                  onChange={(event) => {
                    setValues((current) => ({
                      ...current,
                      universityYear: event.target.value as FormValues["universityYear"],
                    }));
                    clearError("universityYear");
                  }}
                >
                  <option value="">{t.onboardingSelectPlaceholder}</option>
                  {yearOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              {errorFor("universityYear")}
            </div>

            <div>
              <label htmlFor={fieldId("fieldOfStudy")} className="block sm:max-w-72">
                <span className="label">{t.onboardingFieldLegend}</span>
                <select
                  id={fieldId("fieldOfStudy")}
                  data-field="fieldOfStudy"
                  className="field"
                  value={values.fieldOfStudy}
                  required
                  aria-invalid={Boolean(errors.fieldOfStudy)}
                  aria-describedby={errors.fieldOfStudy ? errorId("fieldOfStudy") : undefined}
                  onChange={(event) => chooseField(event.target.value as StudyField)}
                >
                  <option value="">{t.onboardingSelectPlaceholder}</option>
                  {STUDY_FIELDS.map((field) => (
                    <option key={field} value={field}>
                      {t.onboardingFieldLabels[field]}
                    </option>
                  ))}
                </select>
              </label>
              {errorFor("fieldOfStudy")}
            </div>

            {values.fieldOfStudy === "other" ? (
              <div>
                <label htmlFor={fieldId("fieldOther")} className="block sm:max-w-96">
                  <span className="label">{t.onboardingFieldOtherLabel}</span>
                  <input
                    id={fieldId("fieldOther")}
                    data-field="fieldOther"
                    className="field"
                    type="text"
                    maxLength={MAX_FIELD_OTHER_LENGTH}
                    required
                    value={values.fieldOther}
                    placeholder={t.onboardingFieldOtherPlaceholder}
                    aria-invalid={Boolean(errors.fieldOther)}
                    aria-describedby={errors.fieldOther ? errorId("fieldOther") : undefined}
                    onChange={(event) => {
                      setValues((current) => ({ ...current, fieldOther: event.target.value }));
                      clearError("fieldOther");
                    }}
                  />
                </label>
                {errorFor("fieldOther")}
              </div>
            ) : null}

            <div>
              <label htmlFor={fieldId("institution")} className="block sm:max-w-96">
                <span className="label">
                  {t.onboardingInstitutionLabel}{" "}
                  <span className="font-normal text-muted">({t.onboardingOptional})</span>
                </span>
                <input
                  id={fieldId("institution")}
                  data-field="institution"
                  className="field"
                  type="text"
                  maxLength={MAX_INSTITUTION_LENGTH}
                  value={values.institution}
                  placeholder={t.onboardingInstitutionPlaceholder}
                  aria-invalid={Boolean(errors.institution)}
                  aria-describedby={errors.institution ? errorId("institution") : undefined}
                  onChange={(event) => {
                    setValues((current) => ({ ...current, institution: event.target.value }));
                    clearError("institution");
                  }}
                />
              </label>
              {errorFor("institution")}
            </div>
          </div>
        ) : null}

        {values.userType === "other_adult" ? (
          <div className="grid gap-5 rounded-lg border border-line bg-paper p-4 sm:p-5">
            <fieldset
              data-field="adultPurpose"
              aria-describedby={errors.adultPurpose ? errorId("adultPurpose") : undefined}
            >
              <legend className="label">{t.onboardingAdultPurposeLegend}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {ADULT_PURPOSES.map((purpose) => (
                  <label
                    key={purpose}
                    className="flex cursor-pointer items-center gap-3 rounded-md border border-line bg-card px-3 py-2.5 text-sm transition-colors has-[:checked]:border-pine has-[:checked]:bg-pine/5"
                  >
                    <input
                      type="radio"
                      name={`${baseId}-adultPurpose`}
                      value={purpose}
                      checked={values.adultPurpose === purpose}
                      onChange={() => {
                        setValues((current) => ({ ...current, adultPurpose: purpose }));
                        clearError("adultPurpose");
                      }}
                      className="h-4 w-4 shrink-0 accent-pine"
                      required
                    />
                    <span>{t.onboardingAdultPurposeLabels[purpose]}</span>
                  </label>
                ))}
              </div>
              {errorFor("adultPurpose")}
            </fieldset>

            {renderSubjects()}
          </div>
        ) : null}

        {warningMessages.length > 0 ? (
          <div role="status" className="rounded-md border border-gold/40 bg-gold/10 px-4 py-3">
            {warningMessages.map((message) => (
              <p key={message} className="text-sm leading-6 text-ink">
                {message}
              </p>
            ))}
          </div>
        ) : null}

        <section
          aria-labelledby={fieldId("privacy")}
          className="rounded-lg border border-line bg-paper p-4 sm:p-5"
        >
          <h2
            id={fieldId("privacy")}
            className="text-xs font-medium tracking-[0.16em] text-pine uppercase"
          >
            {t.onboardingPrivacyTitle}
          </h2>
          <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-sm leading-6 text-muted">
            <li>{t.onboardingPrivacyAge}</li>
            <li>{t.onboardingPrivacyVisibility}</li>
            <li>{t.onboardingPrivacyEdit}</li>
          </ul>

          {mode === "create" ? (
            <div className="mt-4">
              <label className="flex items-start gap-3 text-sm leading-6">
                <input
                  type="checkbox"
                  data-field="consent"
                  className="mt-1 h-4 w-4 shrink-0 accent-pine"
                  checked={consent}
                  required
                  aria-invalid={consentError}
                  aria-describedby={consentError ? errorId("consent") : undefined}
                  onChange={(event) => {
                    setConsent(event.target.checked);
                    setConsentError(false);
                  }}
                />
                <span>{t.onboardingConsentLabel}</span>
              </label>
              {consentError ? (
                <p id={errorId("consent")} role="alert" className="mt-2 text-sm text-clay">
                  {t.onboardingErrorConsent}
                </p>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>

      {errorMessage || submitError ? (
        <p role="alert" className="mt-5 text-sm text-clay">
          {errorMessage ?? submitError}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? t.onboardingSubmitting : mode === "edit" ? t.onboardingSubmitEdit : t.onboardingSubmit}
        </button>
      </div>
    </form>
  );
}
