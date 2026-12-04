import { SUBJECTS } from "@/lib/constants";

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
  review: string;
  signIn: string;
  signOut: string;
  signingOut: string;
  student: string;
  admin: string;
  moderator: string;
  checkingSession: string;
  signInNotConfigured: string;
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
  openNote: string;
  noRatings: string;
  undated: string;
  approvedNotes: (count: number) => string;
  sortedBy: (sort: "rating" | "date") => string;
  ratings: (count: number) => string;
};

const en: Messages = {
  language: "Language",
  headline: "Notes worth keeping",
  headlineAria: "Notes worth keeping",
  library: "Library",
  upload: "Upload",
  dashboard: "Dashboard",
  review: "Review",
  signIn: "Sign in",
  signOut: "Sign out",
  signingOut: "Signing out…",
  student: "Student",
  admin: "Admin",
  moderator: "Moderator",
  checkingSession: "Checking session…",
  signInNotConfigured: "Sign-in not configured",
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
  openNote: "Open note",
  noRatings: "No ratings yet",
  undated: "Undated",
  approvedNotes: (count) => `${count} approved ${count === 1 ? "note" : "notes"}`,
  sortedBy: (sort) => `Sorted by ${sort === "rating" ? "rating" : "date"}`,
  ratings: (count) => `${count} ${count === 1 ? "rating" : "ratings"}`,
};

const si: Messages = {
  language: "භාෂාව",
  headline: "තබා ගැනීමට වටින සටහන්",
  headlineAria: "තබා ගැනීමට වටින සටහන්",
  library: "පුස්තකාලය",
  upload: "උඩුගත කරන්න",
  dashboard: "පාලක පුවරුව",
  review: "සමාලෝචනය",
  signIn: "ඇතුළු වන්න",
  signOut: "ඉවත් වන්න",
  signingOut: "ඉවත් වෙමින්…",
  student: "ශිෂ්‍යයා",
  admin: "පරිපාලක",
  moderator: "මධ්‍යස්ථකරු",
  checkingSession: "සැසිය පරීක්ෂා කරමින්…",
  signInNotConfigured: "පිවිසුම සකසා නැත",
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
  openNote: "සටහන විවෘත කරන්න",
  noRatings: "තවම ශ්‍රේණිගත කිරීම් නැත",
  undated: "දිනය නැත",
  approvedNotes: (count) => `අනුමත සටහන් ${count}`,
  sortedBy: (sort) => (sort === "rating" ? "ශ්‍රේණිය අනුව පිළිවෙළ කර ඇත" : "දිනය අනුව පිළිවෙළ කර ඇත"),
  ratings: (count) => `ශ්‍රේණිගත කිරීම් ${count}`,
};

const ta: Messages = {
  language: "மொழி",
  headline: "வைத்திருக்கத் தக்க குறிப்புகள்",
  headlineAria: "வைத்திருக்கத் தக்க குறிப்புகள்",
  library: "நூலகம்",
  upload: "பதிவேற்று",
  dashboard: "கட்டுப்பாட்டுப் பலகை",
  review: "மதிப்பாய்வு",
  signIn: "உள்நுழை",
  signOut: "வெளியேறு",
  signingOut: "வெளியேறுகிறது…",
  student: "மாணவர்",
  admin: "நிர்வாகி",
  moderator: "மதிப்பீட்டாளர்",
  checkingSession: "அமர்வு சரிபார்க்கப்படுகிறது…",
  signInNotConfigured: "உள்நுழைவு அமைக்கப்படவில்லை",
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
  openNote: "குறிப்பைத் திற",
  noRatings: "இன்னும் மதிப்பீடுகள் இல்லை",
  undated: "தேதி இல்லை",
  approvedNotes: (count) => `${count} அங்கீகரிக்கப்பட்ட குறிப்புகள்`,
  sortedBy: (sort) => (sort === "rating" ? "மதிப்பீட்டின்படி வரிசைப்படுத்தப்பட்டது" : "தேதியின்படி வரிசைப்படுத்தப்பட்டது"),
  ratings: (count) => `${count} மதிப்பீடுகள்`,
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
