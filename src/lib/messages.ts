import { SUBJECTS } from "@/lib/constants";
import type {
  AdultPurpose,
  ALStream,
  Grade,
  MastersYear,
  Medium,
  StudyField,
  UniversityYear,
  UserType,
} from "@/lib/onboarding-options";

export const LOCALES = ["en", "si", "ta"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "si" || value === "ta";
}

type Messages = {
  language: string;
  headline: string;
  headlineAria: string;
  library: string;
  upload: string;
  dashboard: string;
  achievements: string;
  savedNotes: string;
  saveNote: string;
  removeSavedNote: string;
  savingNote: string;
  signInToSave: string;
  review: string;
  signIn: string;
  signOut: string;
  signingOut: string;
  student: string;
  admin: string;
  moderator: string;
  checkingSession: string;
  signInNotConfigured: string;
  onboardingEyebrow: string;
  onboardingHeading: string;
  onboardingSigninHeading: string;
  onboardingSigninBody: string;
  onboardingReturning: string;
  onboardingLoadFailed: string;
  subject: string;
  allSubjects: string;
  search: string;
  searchPlaceholder: string;
  sortBy: string;
  highestRated: string;
  newestFirst: string;
  loadingNotes: string;
  noNotesTitle: string;
  noNotesBody: string;
  noRatings: string;
  undated: string;
  openNote: string;
  approvedNotes: (count: number) => string;
  sortedBy: (sort: "rating" | "date") => string;
  ratings: (count: number) => string;
  faqTitle: string;
  pauseQuotes: string;
  playQuotes: string;
  faq: { question: string; answer: string; note?: string }[];
  onboardingIntro: string;
  onboardingAgeLabel: string;
  onboardingAgeHint: string;
  onboardingAgePlaceholder: string;
  onboardingUserTypeLegend: string;
  onboardingUserTypeLabels: Record<UserType, string>;
  onboardingGradeLegend: string;
  onboardingGradeLabels: Record<Grade, string>;
  onboardingStreamLegend: string;
  onboardingStreamLabels: Record<ALStream, string>;
  onboardingMediumLegend: string;
  onboardingMediumLabels: Record<Medium, string>;
  onboardingSubjectsLegend: string;
  onboardingSubjectsHint: string;
  onboardingYearLegend: string;
  onboardingUniversityYearLabels: Record<UniversityYear, string>;
  onboardingMastersYearLabels: Record<MastersYear, string>;
  onboardingFieldLegend: string;
  onboardingFieldLabels: Record<StudyField, string>;
  onboardingFieldOtherLabel: string;
  onboardingFieldOtherPlaceholder: string;
  onboardingInstitutionLabel: string;
  onboardingInstitutionPlaceholder: string;
  onboardingAdultPurposeLegend: string;
  onboardingAdultPurposeLabels: Record<AdultPurpose, string>;
  onboardingSelectPlaceholder: string;
  onboardingOptional: string;
  onboardingPrivacyTitle: string;
  onboardingPrivacyAge: string;
  onboardingPrivacyVisibility: string;
  onboardingPrivacyEdit: string;
  onboardingConsentLabel: string;
  onboardingSubmit: string;
  onboardingSubmitEdit: string;
  onboardingSubmitting: string;
  onboardingWarningSchoolAge: string;
  onboardingWarningUniversityAge: string;
  onboardingErrorAgeRequired: string;
  onboardingErrorAgeRange: string;
  onboardingErrorUserType: string;
  onboardingErrorGrade: string;
  onboardingErrorStream: string;
  onboardingErrorYear: string;
  onboardingErrorField: string;
  onboardingErrorFieldOtherRequired: string;
  onboardingErrorFieldOtherLength: string;
  onboardingErrorInstitutionLength: string;
  onboardingErrorAdultPurpose: string;
  onboardingErrorConsent: string;
  onboardingErrorSubmit: string;
};

const en: Messages = {
  language: "Language",
  headline: "Notes worth keeping",
  headlineAria: "Notes worth keeping",
  library: "Library",
  upload: "Upload",
  dashboard: "Dashboard",
  achievements: "Achievements",
  savedNotes: "Saved notes",
  saveNote: "Save note",
  removeSavedNote: "Remove saved note",
  savingNote: "Saving…",
  signInToSave: "Sign in to save",
  review: "Review",
  signIn: "Sign in",
  signOut: "Sign out",
  signingOut: "Signing out…",
  student: "Student",
  admin: "Admin",
  moderator: "Moderator",
  checkingSession: "Checking session…",
  signInNotConfigured: "Sign-in not configured",
  onboardingEyebrow: "Before you start",
  onboardingHeading: "Study details",
  onboardingSigninHeading: "Sign in to share your study details",
  onboardingSigninBody: "These answers only tailor the notes you see. They are not shown to other students.",
  onboardingReturning: "Saved. Taking you back…",
  onboardingLoadFailed: "Could not check your study details. Please sign in again.",
  subject: "Subject",
  allSubjects: "All subjects",
  search: "Search",
  searchPlaceholder: "Tags or words from the notes",
  sortBy: "Sort by",
  highestRated: "Highest rated",
  newestFirst: "Newest first",
  loadingNotes: "Loading approved notes…",
  noNotesTitle: "No approved notes in this view.",
  noNotesBody: "Uploads stay private until an admin or moderator accepts them. The public library only shows approved notes.",
  noRatings: "No ratings yet",
  undated: "Undated",
  openNote: "Open note",
  approvedNotes: (count) => `${count} approved ${count === 1 ? "note" : "notes"}`,
  sortedBy: (sort) => `Sorted by ${sort === "rating" ? "rating" : "date"}`,
  ratings: (count) => `${count} ${count === 1 ? "rating" : "ratings"}`,
  faqTitle: "Frequently Asked Questions",
  pauseQuotes: "Pause quotes",
  playQuotes: "Play quotes",
  faq: [
    {
      question: "What can I use this app for?",
      answer:
        "It is a shared library for finding Advanced Level notes, searching by subject or tags, rating resources, and practicing with quizzes.",
    },
    {
      question: "Why are my uploaded notes not visible in the library?",
      answer: "All uploads go through moderator review first. They appear publicly only after they are approved.",
      note: "Approval needs a clear description of the notes, and images should be sharp enough to read.",
    },
    {
      question: "What files can I upload and are there limits?",
      answer:
        "You can upload PDF, JPEG, or PNG files up to 10 MB, with a limit of five new uploads per day. Sign in with Google to upload.",
    },
  ],
  onboardingIntro: "Answer a few questions so we can show notes that fit you.",
  onboardingAgeLabel: "Age",
  onboardingAgeHint: "Your age is private and is never shown to anyone.",
  onboardingAgePlaceholder: "17",
  onboardingUserTypeLegend: "Which best describes you?",
  onboardingUserTypeLabels: {
    school_student: "School student",
    undergraduate: "Undergraduate",
    masters: "Master's student",
    other_adult: "Other adult",
  },
  onboardingGradeLegend: "Grade",
  onboardingGradeLabels: {
    below_10: "Grade 9 or below",
    "10": "Grade 10",
    "11": "Grade 11",
    "12": "Grade 12",
    "13": "Grade 13",
  },
  onboardingStreamLegend: "A/L stream",
  onboardingStreamLabels: {
    physical_science: "Physical Science",
    biological_science: "Biological Science",
    commerce: "Commerce",
    arts: "Arts",
    technology: "Technology",
    not_sure: "Not sure yet",
  },
  onboardingMediumLegend: "Medium of study",
  onboardingMediumLabels: { sinhala: "Sinhala", tamil: "Tamil", english: "English" },
  onboardingSubjectsLegend: "Subjects of interest",
  onboardingSubjectsHint: "Choose any subjects you study or want notes for.",
  onboardingYearLegend: "Year of study",
  onboardingUniversityYearLabels: {
    "1": "1st year",
    "2": "2nd year",
    "3": "3rd year",
    "4": "4th year",
    "5_plus": "5th year or more",
  },
  onboardingMastersYearLabels: {
    "1": "1st year",
    "2": "2nd year",
    thesis_or_completed: "Thesis or coursework completed",
  },
  onboardingFieldLegend: "Field of study",
  onboardingFieldLabels: {
    engineering: "Engineering",
    it_computing: "IT and computing",
    medicine_health: "Medicine and health",
    management_commerce: "Management and commerce",
    arts_humanities: "Arts and humanities",
    science: "Science",
    law: "Law",
    other: "Other",
  },
  onboardingFieldOtherLabel: "Your field of study",
  onboardingFieldOtherPlaceholder: "For example, Architecture",
  onboardingInstitutionLabel: "University or institute",
  onboardingInstitutionPlaceholder: "For example, University of Colombo",
  onboardingAdultPurposeLegend: "How will you use Learnora?",
  onboardingAdultPurposeLabels: {
    parent_guardian: "A parent or guardian",
    teacher_tutor: "A teacher or tutor",
    self_learner: "Learning on my own",
    professional: "A working professional",
    other: "Something else",
  },
  onboardingSelectPlaceholder: "Select…",
  onboardingOptional: "Optional",
  onboardingPrivacyTitle: "Your privacy",
  onboardingPrivacyAge: "Your age is private and is never shown to anyone.",
  onboardingPrivacyVisibility: "Your name, grade, and level are visible only to signed-in users.",
  onboardingPrivacyEdit: "You can change these answers at any time.",
  onboardingConsentLabel: "I understand how my answers are used.",
  onboardingSubmit: "Continue",
  onboardingSubmitEdit: "Save changes",
  onboardingSubmitting: "Please wait…",
  onboardingWarningSchoolAge: "Please double-check your age and grade.",
  onboardingWarningUniversityAge: "Please double-check your age and year of study.",
  onboardingErrorAgeRequired: "Enter your age.",
  onboardingErrorAgeRange: "Your age must be a whole number from 10 to 99.",
  onboardingErrorUserType: "Choose the option that best describes you.",
  onboardingErrorGrade: "Choose your grade.",
  onboardingErrorStream: "Choose your A/L stream.",
  onboardingErrorYear: "Choose your year of study.",
  onboardingErrorField: "Choose your field of study.",
  onboardingErrorFieldOtherRequired: "Describe your field of study.",
  onboardingErrorFieldOtherLength: "Use 80 characters or fewer.",
  onboardingErrorInstitutionLength: "Use 100 characters or fewer.",
  onboardingErrorAdultPurpose: "Choose how you will use Learnora.",
  onboardingErrorConsent: "Tick the box to continue.",
  onboardingErrorSubmit: "Something went wrong. Please try again.",
};

const si: Messages = {
  language: "භාෂාව",
  headline: "තබා ගැනීමට වටින සටහන්",
  headlineAria: "තබා ගැනීමට වටින සටහන්",
  library: "පුස්තකාලය",
  upload: "උඩුගත කරන්න",
  dashboard: "පාලක පුවරුව",
  achievements: "ජයග්‍රහණ",
  savedNotes: "සුරැකි සටහන්",
  saveNote: "සටහන සුරකින්න",
  removeSavedNote: "සුරැකි සටහන ඉවත් කරන්න",
  savingNote: "සුරකිමින්…",
  signInToSave: "සුරැකීමට පිවිසෙන්න",
  review: "සමාලෝචනය",
  signIn: "ඇතුළු වන්න",
  signOut: "ඉවත් වන්න",
  signingOut: "ඉවත් වෙමින්…",
  student: "ශිෂ්‍යයා",
  admin: "පරිපාලක",
  moderator: "මධ්‍යස්ථකරු",
  checkingSession: "සැසිය පරීක්ෂා කරමින්…",
  signInNotConfigured: "පිවිසුම සකසා නැත",
  onboardingEyebrow: "ආරම්භයට පෙර",
  onboardingHeading: "අධ්‍යාපන තොරතුරු",
  onboardingSigninHeading: "අධ්‍යාපන තොරතුරු බෙදා ගැනීමට පිවිසෙන්න",
  onboardingSigninBody: "මෙම පිළිතුරු ඔබ දකින සටහන් පමණක් ගැලපෙයි. ඒවා වෙනත් සිසුන්ට පෙන්වන්නේ නැත.",
  onboardingReturning: "සුරකින ලදී. ආපසු ගෙන යමින්…",
  onboardingLoadFailed: "ඔබේ අධ්‍යාපන තොරතුරු පරීක්ෂා කළ නොහැකි විය. නැවත පිවිසෙන්න.",
  subject: "විෂය",
  allSubjects: "සියලු විෂයයන්",
  search: "සොයන්න",
  searchPlaceholder: "සටහන්වල ඇති වචන",
  sortBy: "පිළිවෙළ",
  highestRated: "ඉහළම ශ්‍රේණිය",
  newestFirst: "අලුත්ම ඒවා පළමුව",
  loadingNotes: "අනුමත සටහන් පූරණය වෙමින්…",
  noNotesTitle: "මෙම දසුනේ අනුමත සටහන් නැත.",
  noNotesBody: "පරිපාලකයෙකු හෝ මධ්‍යස්ථකරුවෙකු පිළිගන්නා තුරු උඩුගත කිරීම් පෞද්ගලිකව පවතී. පොදු පුස්තකාලයේ ඇත්තේ අනුමත සටහන් පමණි.",
  noRatings: "තවම ශ්‍රේණිගත කිරීම් නැත",
  undated: "දිනය නැත",
  openNote: "සටහන විවෘත කරන්න",
  approvedNotes: (count) => `අනුමත සටහන් ${count}`,
  sortedBy: (sort) => (sort === "rating" ? "ශ්‍රේණිය අනුව පිළිවෙළ කර ඇත" : "දිනය අනුව පිළිවෙළ කර ඇත"),
  ratings: (count) => `ශ්‍රේණිගත කිරීම් ${count}`,
  faqTitle: "නිතර අසන ප්‍රශ්න",
  pauseQuotes: "විරාම කරන්න",
  playQuotes: "ආරම්භ කරන්න",
  faq: [
    {
      question: "මෙම යෙදුමෙන් මට කළ හැක්කේ කුමක්ද?",
      answer:
        "මෙය උසස් පෙළ සටහන් සොයා ගැනීමට, විෂය හෝ ටැග් අනුව සෙවීමට, සටහන් ශ්‍රේණිගත කිරීමට සහ ප්‍රශ්නාවලියකින් පුහුණු වීමට බෙදාගත් පුස්තකාලයකි.",
    },
    {
      question: "මා උඩුගත කළ සටහන් පුස්තකාලයේ නොපෙනෙන්නේ ඇයි?",
      answer: "සියලු උඩුගත කිරීම් පළමුව මධ්‍යස්ථකරුවෙකුගේ සමාලෝචනයට යයි. ඒවා අනුමත වූ පසුව පමණක් ප්‍රසිද්ධව පෙනේ.",
      note: "අනුමත කිරීමට සටහන් පිළිබඳ පැහැදිලි විස්තරයක් අවශ්‍යයි. රූප කියවිය හැකි තරම් පැහැදිලි විය යුතුය.",
    },
    {
      question: "මට උඩුගත කළ හැකි ගොනු මොනවාද, සීමා තිබේද?",
      answer: "ඔබට PDF, JPEG හෝ PNG ගොනු මෙගාබයිට් 10 දක්වා උඩුගත කළ හැක. දිනකට නව උඩුගත කිරීම් පහක සීමාවක් ඇත. උඩුගත කිරීමට Google සමඟ පිවිසෙන්න.",
    },
  ],
  onboardingIntro: "ඔබට ගැළපෙන සටහන් පෙන්වීමට කෙටි ප්‍රශ්න කිහිපයක් අසන්නෙමු.",
  onboardingAgeLabel: "වයස",
  onboardingAgeHint: "ඔබේ වයස පෞද්ගලිකයි. එය කිසිවෙකුට නොපෙන්වයි.",
  onboardingAgePlaceholder: "17",
  onboardingUserTypeLegend: "ඔබව හොඳින්ම විස්තර කරන්නේ කුමක්ද?",
  onboardingUserTypeLabels: {
    school_student: "පාසල් සිසුවෙක්",
    undergraduate: "විශ්වවිද්‍යාල ශිෂ්‍යයෙක්",
    masters: "මාස්ටර් උපාධි ශිෂ්‍යයෙක්",
    other_adult: "වෙනත් වැඩිහිටියෙක්",
  },
  onboardingGradeLegend: "ශ්‍රේණිය",
  onboardingGradeLabels: {
    below_10: "9 ශ්‍රේණිය හෝ ඊට පහළ",
    "10": "10 ශ්‍රේණිය",
    "11": "11 ශ්‍රේණිය",
    "12": "12 ශ්‍රේණිය",
    "13": "13 ශ්‍රේණිය",
  },
  onboardingStreamLegend: "උසස් පෙළ විෂය ධාරාව",
  onboardingStreamLabels: {
    physical_science: "භෞතික විද්‍යා ධාරාව",
    biological_science: "ජීව විද්‍යා ධාරාව",
    commerce: "වාණිජ ධාරාව",
    arts: "කලා ධාරාව",
    technology: "තාක්ෂණවේද ධාරාව",
    not_sure: "තවම තීරණය කර නැත",
  },
  onboardingMediumLegend: "ඉගෙනුම් මාධ්‍යය",
  onboardingMediumLabels: { sinhala: "සිංහල", tamil: "දෙමළ", english: "ඉංග්‍රීසි" },
  onboardingSubjectsLegend: "උනන්දුවක් ඇති විෂයයන්",
  onboardingSubjectsHint: "ඔබ ඉගෙන ගන්නා හෝ සටහන් අවශ්‍ය විෂයයන් තෝරන්න.",
  onboardingYearLegend: "ඉගෙනුම් වර්ෂය",
  onboardingUniversityYearLabels: {
    "1": "1 වන වර්ෂය",
    "2": "2 වන වර්ෂය",
    "3": "3 වන වර්ෂය",
    "4": "4 වන වර්ෂය",
    "5_plus": "5 වන වර්ෂය හෝ ඊට වැඩි",
  },
  onboardingMastersYearLabels: {
    "1": "1 වන වර්ෂය",
    "2": "2 වන වර්ෂය",
    thesis_or_completed: "නිබන්ධනය හෝ පාඨමාලාව අවසන් කර ඇත",
  },
  onboardingFieldLegend: "අධ්‍යයන ක්ෂේත්‍රය",
  onboardingFieldLabels: {
    engineering: "ඉංජිනේරු විද්‍යාව",
    it_computing: "තොරතුරු තාක්ෂණය හා පරිගණක",
    medicine_health: "වෛද්‍ය හා සෞඛ්‍ය",
    management_commerce: "කළමනාකරණ හා වාණිජ",
    arts_humanities: "කලා හා මානව ශාස්ත්‍ර",
    science: "විද්‍යාව",
    law: "නීතිය",
    other: "වෙනත්",
  },
  onboardingFieldOtherLabel: "ඔබේ අධ්‍යයන ක්ෂේත්‍රය",
  onboardingFieldOtherPlaceholder: "උදාහරණයක් ලෙස, ගෘහ නිර්මාණ ශිල්පය",
  onboardingInstitutionLabel: "විශ්වවිද්‍යාලය හෝ ආයතනය",
  onboardingInstitutionPlaceholder: "උදාහරණයක් ලෙස, කොළඹ විශ්වවිද්‍යාලය",
  onboardingAdultPurposeLegend: "ඔබ Learnora භාවිත කරන්නේ කෙසේද?",
  onboardingAdultPurposeLabels: {
    parent_guardian: "මවුපියෙක් හෝ භාරකරුවෙක්",
    teacher_tutor: "ගුරුවරයෙක් හෝ උපකාරකයෙක්",
    self_learner: "මා විසින්ම ඉගෙන ගනිමි",
    professional: "වෘත්තීය සේවකයෙක්",
    other: "වෙනත් දෙයක්",
  },
  onboardingSelectPlaceholder: "තෝරන්න…",
  onboardingOptional: "අත්‍යවශ්‍ය නොවේ",
  onboardingPrivacyTitle: "ඔබේ පෞද්ගලිකත්වය",
  onboardingPrivacyAge: "ඔබේ වයස පෞද්ගලිකයි. එය කිසිවෙකුට නොපෙන්වයි.",
  onboardingPrivacyVisibility: "ඔබේ නම, ශ්‍රේණිය සහ මට්ටම පිවිසී සිටින පරිශීලකයන්ට පමණක් පෙනේ.",
  onboardingPrivacyEdit: "මෙම පිළිතුරු ඕනෑම වේලාවක වෙනස් කළ හැක.",
  onboardingConsentLabel: "මගේ පිළිතුරු භාවිත කරන ආකාරය මම තේරුම් ගත්තෙමි.",
  onboardingSubmit: "ඉදිරියට යන්න",
  onboardingSubmitEdit: "වෙනස්කම් සුරකින්න",
  onboardingSubmitting: "මොහොතක් රැඳී සිටින්න…",
  onboardingWarningSchoolAge: "ඔබේ වයස සහ ශ්‍රේණිය නැවත පරීක්ෂා කරන්න.",
  onboardingWarningUniversityAge: "ඔබේ වයස සහ ඉගෙනුම් වර්ෂය නැවත පරීක්ෂා කරන්න.",
  onboardingErrorAgeRequired: "ඔබේ වයස ඇතුළත් කරන්න.",
  onboardingErrorAgeRange: "වයස 10 සිට 99 දක්වා සම්පූර්ණ සංඛ්‍යාවක් විය යුතුය.",
  onboardingErrorUserType: "ඔබට හොඳින්ම ගැළපෙන විකල්පය තෝරන්න.",
  onboardingErrorGrade: "ඔබේ ශ්‍රේණිය තෝරන්න.",
  onboardingErrorStream: "ඔබේ උසස් පෙළ විෂය ධාරාව තෝරන්න.",
  onboardingErrorYear: "ඔබේ ඉගෙනුම් වර්ෂය තෝරන්න.",
  onboardingErrorField: "ඔබේ අධ්‍යයන ක්ෂේත්‍රය තෝරන්න.",
  onboardingErrorFieldOtherRequired: "ඔබේ අධ්‍යයන ක්ෂේත්‍රය විස්තර කරන්න.",
  onboardingErrorFieldOtherLength: "අකුරු 80ක් හෝ ඊට අඩුවෙන් භාවිත කරන්න.",
  onboardingErrorInstitutionLength: "අකුරු 100ක් හෝ ඊට අඩුවෙන් භාවිත කරන්න.",
  onboardingErrorAdultPurpose: "ඔබ Learnora භාවිත කරන ආකාරය තෝරන්න.",
  onboardingErrorConsent: "ඉදිරියට යාමට කොටුව සලකුණු කරන්න.",
  onboardingErrorSubmit: "යම් දෝෂයක් සිදු විය. නැවත උත්සාහ කරන්න.",
};

const ta: Messages = {
  language: "மொழி",
  headline: "வைத்திருக்கத் தக்க குறிப்புகள்",
  headlineAria: "வைத்திருக்கத் தக்க குறிப்புகள்",
  library: "நூலகம்",
  upload: "பதிவேற்று",
  dashboard: "கட்டுப்பாட்டுப் பலகை",
  achievements: "சாதனைகள்",
  savedNotes: "சேமித்த குறிப்புகள்",
  saveNote: "குறிப்பைச் சேமி",
  removeSavedNote: "சேமித்த குறிப்பை அகற்று",
  savingNote: "சேமிக்கப்படுகிறது…",
  signInToSave: "சேமிக்க உள்நுழைக",
  review: "மதிப்பாய்வு",
  signIn: "உள்நுழை",
  signOut: "வெளியேறு",
  signingOut: "வெளியேறுகிறது…",
  student: "மாணவர்",
  admin: "நிர்வாகி",
  moderator: "மதிப்பீட்டாளர்",
  checkingSession: "அமர்வு சரிபார்க்கப்படுகிறது…",
  signInNotConfigured: "உள்நுழைவு அமைக்கப்படவில்லை",
  onboardingEyebrow: "தொடங்கும் முன்",
  onboardingHeading: "படிப்பு விவரங்கள்",
  onboardingSigninHeading: "படிப்பு விவரங்களைப் பகிர உள்நுழையவும்",
  onboardingSigninBody: "இந்தப் பதில்கள் நீங்கள் காணும் குறிப்புகளை மட்டுமே பொருத்தும். அவை மற்ற மாணவர்களுக்குக் காட்டப்படாது.",
  onboardingReturning: "சேமிக்கப்பட்டது. திரும்ப அழைத்துச் செல்கிறோம்…",
  onboardingLoadFailed: "உங்கள் படிப்பு விவரங்களைச் சரிபார்க்க முடியவில்லை. மீண்டும் உள்நுழையவும்.",
  subject: "பாடம்",
  allSubjects: "அனைத்துப் பாடங்களும்",
  search: "தேடு",
  searchPlaceholder: "குறிப்புகளிலுள்ள சொற்கள்",
  sortBy: "வரிசை",
  highestRated: "அதிக மதிப்பீடு",
  newestFirst: "புதியவை முதலில்",
  loadingNotes: "அங்கீகரிக்கப்பட்ட குறிப்புகள் ஏற்றப்படுகின்றன…",
  noNotesTitle: "இந்தப் பார்வையில் அங்கீகரிக்கப்பட்ட குறிப்புகள் இல்லை.",
  noNotesBody: "நிர்வாகி அல்லது மதிப்பீட்டாளர் ஏற்கும் வரை பதிவேற்றங்கள் தனிப்பட்டவையாக இருக்கும். பொது நூலகத்தில் அங்கீகரிக்கப்பட்ட குறிப்புகளே தெரியும்.",
  noRatings: "இன்னும் மதிப்பீடுகள் இல்லை",
  undated: "தேதி இல்லை",
  openNote: "குறிப்பைத் திற",
  approvedNotes: (count) => `${count} அங்கீகரிக்கப்பட்ட குறிப்புகள்`,
  sortedBy: (sort) => (sort === "rating" ? "மதிப்பீட்டின்படி வரிசைப்படுத்தப்பட்டது" : "தேதியின்படி வரிசைப்படுத்தப்பட்டது"),
  ratings: (count) => `${count} மதிப்பீடுகள்`,
  faqTitle: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
  pauseQuotes: "இடைநிறுத்து",
  playQuotes: "இயக்கு",
  faq: [
    {
      question: "இந்தச் செயலியை நான் எதற்குப் பயன்படுத்தலாம்?",
      answer:
        "இது உயர்தரப் படிப்புக் குறிப்புகளைக் கண்டுபிடிக்க, பாடம் அல்லது குறிச்சொல் மூலம் தேட, மதிப்பிட, மற்றும் வினாடி வினாக்களால் பயிற்சி செய்ய பகிரப்படும் நூலகம்.",
    },
    {
      question: "நான் பதிவேற்றிய குறிப்புகள் நூலகத்தில் ஏன் தெரியவில்லை?",
      answer: "அனைத்துப் பதிவேற்றங்களும் முதலில் மதிப்பீட்டாளர் பரிசீலனைக்குச் செல்லும். அங்கீகரிக்கப்பட்ட பிறகே அவை பொதுவாகத் தெரியும்.",
      note: "அங்கீகாரத்திற்கு குறிப்புகளின் தெளிவான விளக்கம் தேவை. படங்கள் படிக்கக்கூடிய அளவுக்குத் தெளிவாக இருக்க வேண்டும்.",
    },
    {
      question: "நான் எந்தக் கோப்புகளைப் பதிவேற்றலாம், வரம்புகள் உள்ளனவா?",
      answer:
        "நீங்கள் PDF, JPEG அல்லது PNG கோப்புகளை 10 MB வரை பதிவேற்றலாம். ஒரு நாளைக்கு புதிய பதிவேற்றங்கள் ஐந்து. பதிவேற்ற Google மூலம் உள்நுழையவும்.",
    },
  ],
  onboardingIntro: "உங்களுக்குப் பொருந்தும் குறிப்புகளைக் காட்ட சில கேள்விகள்.",
  onboardingAgeLabel: "வயது",
  onboardingAgeHint: "உங்கள் வயது தனிப்பட்டது. அது யாருக்கும் காட்டப்படாது.",
  onboardingAgePlaceholder: "17",
  onboardingUserTypeLegend: "உங்களைச் சிறப்பாக விவரிப்பது எது?",
  onboardingUserTypeLabels: {
    school_student: "பள்ளி மாணவர்",
    undergraduate: "பல்கலைக்கழக இளங்கலை மாணவர்",
    masters: "முதுகலை மாணவர்",
    other_adult: "மற்றொரு பெரியவர்",
  },
  onboardingGradeLegend: "தரம்",
  onboardingGradeLabels: {
    below_10: "9 ஆம் தரம் அல்லது அதற்குக் கீழ்",
    "10": "10 ஆம் தரம்",
    "11": "11 ஆம் தரம்",
    "12": "12 ஆம் தரம்",
    "13": "13 ஆம் தரம்",
  },
  onboardingStreamLegend: "உயர்தரப் பாடப்பிரிவு",
  onboardingStreamLabels: {
    physical_science: "இயற்பியல் அறிவியல் பிரிவு",
    biological_science: "உயிரியல் அறிவியல் பிரிவு",
    commerce: "வணிகப் பிரிவு",
    arts: "கலைப் பிரிவு",
    technology: "தொழில்நுட்பப் பிரிவு",
    not_sure: "இன்னும் முடிவு செய்யவில்லை",
  },
  onboardingMediumLegend: "படிப்பு மொழி",
  onboardingMediumLabels: { sinhala: "சிங்களம்", tamil: "தமிழ்", english: "ஆங்கிலம்" },
  onboardingSubjectsLegend: "ஆர்வமுள்ள பாடங்கள்",
  onboardingSubjectsHint: "நீங்கள் படிக்கும் அல்லது குறிப்புகள் வேண்டிய பாடங்களைத் தேர்ந்தெடுக்கவும்.",
  onboardingYearLegend: "படிப்பு ஆண்டு",
  onboardingUniversityYearLabels: {
    "1": "1 ஆம் ஆண்டு",
    "2": "2 ஆம் ஆண்டு",
    "3": "3 ஆம் ஆண்டு",
    "4": "4 ஆம் ஆண்டு",
    "5_plus": "5 ஆம் ஆண்டு அல்லது அதற்கு மேல்",
  },
  onboardingMastersYearLabels: {
    "1": "1 ஆம் ஆண்டு",
    "2": "2 ஆம் ஆண்டு",
    thesis_or_completed: "ஆய்வேடு அல்லது பாடநெறி முடிந்தது",
  },
  onboardingFieldLegend: "படிப்புத் துறை",
  onboardingFieldLabels: {
    engineering: "பொறியியல்",
    it_computing: "தகவல் தொழில்நுட்பமும் கணினியும்",
    medicine_health: "மருத்துவமும் சுகாதாரமும்",
    management_commerce: "நிர்வாகமும் வணிகமும்",
    arts_humanities: "கலைகளும் மனிதவியலும்",
    science: "அறிவியல்",
    law: "சட்டம்",
    other: "மற்றவை",
  },
  onboardingFieldOtherLabel: "உங்கள் படிப்புத் துறை",
  onboardingFieldOtherPlaceholder: "எடுத்துக்காட்டாக, கட்டிடக்கலை",
  onboardingInstitutionLabel: "பல்கலைக்கழகம் அல்லது நிறுவனம்",
  onboardingInstitutionPlaceholder: "எடுத்துக்காட்டாக, கொழும்பு பல்கலைக்கழகம்",
  onboardingAdultPurposeLegend: "Learnora-ஐ நீங்கள் எப்படிப் பயன்படுத்துவீர்கள்?",
  onboardingAdultPurposeLabels: {
    parent_guardian: "பெற்றோர் அல்லது பாதுகாவலர்",
    teacher_tutor: "ஆசிரியர் அல்லது பயிற்சியாளர்",
    self_learner: "நானே கற்றுக்கொள்கிறேன்",
    professional: "வேலை செய்யும் நிபுணர்",
    other: "வேறு ஏதாவது",
  },
  onboardingSelectPlaceholder: "தேர்ந்தெடுக்கவும்…",
  onboardingOptional: "விருப்பத்தேர்வு",
  onboardingPrivacyTitle: "உங்கள் தனியுரிமை",
  onboardingPrivacyAge: "உங்கள் வயது தனிப்பட்டது; யாருக்கும் காட்டப்படாது.",
  onboardingPrivacyVisibility: "உங்கள் பெயர், தரம், நிலை ஆகியவை உள்நுழைந்த பயனர்களுக்கு மட்டுமே தெரியும்.",
  onboardingPrivacyEdit: "இந்தப் பதில்களை எப்போது வேண்டுமானாலும் மாற்றலாம்.",
  onboardingConsentLabel: "என் பதில்கள் எவ்வாறு பயன்படுத்தப்படுகின்றன என்பதை நான் புரிந்துகொண்டேன்.",
  onboardingSubmit: "தொடரவும்",
  onboardingSubmitEdit: "மாற்றங்களைச் சேமி",
  onboardingSubmitting: "சற்று காத்திருக்கவும்…",
  onboardingWarningSchoolAge: "உங்கள் வயதையும் தரத்தையும் மீண்டும் சரிபார்க்கவும்.",
  onboardingWarningUniversityAge: "உங்கள் வயதையும் படிப்பு ஆண்டையும் மீண்டும் சரிபார்க்கவும்.",
  onboardingErrorAgeRequired: "உங்கள் வயதை உள்ளிடவும்.",
  onboardingErrorAgeRange: "வயது 10 முதல் 99 வரையிலான முழு எண்ணாக இருக்க வேண்டும்.",
  onboardingErrorUserType: "உங்களைச் சிறப்பாக விவரிக்கும் தேர்வைத் தேர்ந்தெடுக்கவும்.",
  onboardingErrorGrade: "உங்கள் தரத்தைத் தேர்ந்தெடுக்கவும்.",
  onboardingErrorStream: "உங்கள் உயர்தரப் பாடப்பிரிவைத் தேர்ந்தெடுக்கவும்.",
  onboardingErrorYear: "உங்கள் படிப்பு ஆண்டைத் தேர்ந்தெடுக்கவும்.",
  onboardingErrorField: "உங்கள் படிப்புத் துறையைத் தேர்ந்தெடுக்கவும்.",
  onboardingErrorFieldOtherRequired: "உங்கள் படிப்புத் துறையை விவரிக்கவும்.",
  onboardingErrorFieldOtherLength: "80 எழுத்துகளுக்கு மிகாமல் பயன்படுத்தவும்.",
  onboardingErrorInstitutionLength: "100 எழுத்துகளுக்கு மிகாமல் பயன்படுத்தவும்.",
  onboardingErrorAdultPurpose: "Learnora-ஐ நீங்கள் எப்படிப் பயன்படுத்துவீர்கள் என்பதைத் தேர்ந்தெடுக்கவும்.",
  onboardingErrorConsent: "தொடர்வதற்கு பெட்டியைக் குறிக்கவும்.",
  onboardingErrorSubmit: "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.",
};

export const MESSAGES: Record<Locale, Messages> = { en, si, ta };

const SUBJECT_LABELS: Record<Exclude<Locale, "en">, Record<(typeof SUBJECTS)[number], string>> = {
  si: {
    "Combined Mathematics": "සංයුක්ත ගණිතය",
    Physics: "භෞතික විද්‍යාව",
    Chemistry: "රසායන විද්‍යාව",
    Biology: "ජීව විද්‍යාව",
    "Agricultural Science": "කෘෂිකර්ම විද්‍යාව",
    Accounting: "ගිණුම්කරණය",
    "Business Studies": "ව්‍යාපාර අධ්‍යයනය",
    Economics: "ආර්ථික විද්‍යාව",
    "Business Statistics": "ව්‍යාපාර සංඛ්‍යාලේඛන",
    "Information and Communication Technology": "තොරතුරු හා සන්නිවේදන තාක්ෂණය",
    "Engineering Technology": "ඉංජිනේරු තාක්ෂණය",
    "Science for Technology": "තාක්ෂණය සඳහා විද්‍යාව",
    "Biosystems Technology": "ජෛව පද්ධති තාක්ෂණය",
    Geography: "භූගෝල විද්‍යාව",
    "Political Science": "දේශපාලන විද්‍යාව",
    History: "ඉතිහාසය",
    "Logic and Scientific Method": "තර්කනය හා විද්‍යාත්මක ක්‍රමය",
    "Media and Communication Studies": "මාධ්‍ය හා සන්නිවේදන අධ්‍යයනය",
    "Home Economics": "ගෘහ ආර්ථික විද්‍යාව",
    Art: "කලාව",
    Sinhala: "සිංහල",
    Tamil: "දෙමළ",
    English: "ඉංග්‍රීසි",
    "General English": "සාමාන්‍ය ඉංග්‍රීසි",
    Buddhism: "බුද්ධාගම",
    Christianity: "ක්‍රිස්තියානි ආගම",
    Islam: "ඉස්ලාම්",
    Hinduism: "හින්දු ආගම",
  },
  ta: {
    "Combined Mathematics": "ஒருங்கிணைந்த கணிதம்",
    Physics: "இயற்பியல்",
    Chemistry: "வேதியியல்",
    Biology: "உயிரியல்",
    "Agricultural Science": "விவசாய விஞ்ஞானம்",
    Accounting: "கணக்கியல்",
    "Business Studies": "வணிகக் கல்வி",
    Economics: "பொருளியல்",
    "Business Statistics": "வணிகப் புள்ளியியல்",
    "Information and Communication Technology": "தகவல் தொடர்பாடல் தொழில்நுட்பம்",
    "Engineering Technology": "பொறியியல் தொழில்நுட்பம்",
    "Science for Technology": "தொழில்நுட்பத்திற்கான அறிவியல்",
    "Biosystems Technology": "உயிரியல் அமைப்புகள் தொழில்நுட்பம்",
    Geography: "புவியியல்",
    "Political Science": "அரசியல் விஞ்ஞானம்",
    History: "வரலாறு",
    "Logic and Scientific Method": "தர்க்கமும் அறிவியல் முறையும்",
    "Media and Communication Studies": "ஊடகமும் தகவல் தொடர்புக் கல்வியும்",
    "Home Economics": "இல்லப் பொருளியல்",
    Art: "கலை",
    Sinhala: "சிங்களம்",
    Tamil: "தமிழ்",
    English: "ஆங்கிலம்",
    "General English": "பொது ஆங்கிலம்",
    Buddhism: "பௌத்தம்",
    Christianity: "கிறித்தவம்",
    Islam: "இஸ்லாம்",
    Hinduism: "இந்து சமயம்",
  },
};

export function subjectLabel(locale: Locale, subject: string) {
  if (locale === "en") return subject;
  const labels = SUBJECT_LABELS[locale];
  if (subject in labels) return labels[subject as (typeof SUBJECTS)[number]];
  return subject;
}

export function dateLocale(locale: Locale) {
  if (locale === "si") return "si-LK";
  if (locale === "ta") return "ta-LK";
  return "en-LK";
}
