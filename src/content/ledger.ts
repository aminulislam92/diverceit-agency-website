// The sample book on the home page: made-up rows for each kind of business.
import type { Text } from "@/lib/i18n";

export type LedgerRow = { name: Text; what: Text; amount: number; paid: boolean };
export type Ledger = { tab: Text; book: Text; app: Text; does: Text; work: string; rows: LedgerRow[] };

const r = (bn: string, en: string, wbn: string, wen: string, amount: number, paid: boolean): LedgerRow =>
  ({ name: { bn, en }, what: { bn: wbn, en: wen }, amount, paid });

export const LEDGERS: Ledger[] = [
  {
    tab: { bn: "স্কুল", en: "School" }, work: "shikkhadesk",
    book: { bn: "বেতন আদায়, সপ্তম শ্রেণি", en: "Fees, class 7" }, app: { bn: "বেতন", en: "Fees" },
    does: { bn: "জমা নিলে রসিদ তৈরি হয়, অভিভাবক SMS পান।", en: "Taking a payment makes a receipt and texts the parent." },
    rows: [
      r("রাফি হাসান", "Rafi Hasan", "ডিসেম্বর", "December", 600, true),
      r("সাদিয়া আক্তার", "Sadia Akter", "ডিসেম্বর", "December", 600, true),
      r("তানভীর আহমেদ", "Tanvir Ahmed", "নভেম্বর, ডিসেম্বর", "Nov and Dec", 1200, false),
      r("মিম খাতুন", "Mim Khatun", "ডিসেম্বর", "December", 600, false),
      r("আরিফ হোসেন", "Arif Hossain", "ডিসেম্বর", "December", 600, true),
    ],
  },
  {
    tab: { bn: "কাপড়ের দোকান", en: "Clothing shop" }, work: "inventory-pos",
    book: { bn: "বাকির খাতা", en: "Dues book" }, app: { bn: "কাস্টমারের বাকি", en: "Customer dues" },
    does: { bn: "জমা নিলে ক্যাশের হিসাব সঙ্গে সঙ্গে বদলায়।", en: "Taking a payment updates the cash count at once." },
    rows: [
      r("করিম ভাই", "Karim", "শার্ট ২টা", "2 shirts", 1700, false),
      r("রুমা আপা", "Ruma", "থ্রি-পিস", "Three-piece", 2200, true),
      r("জসিম", "Jasim", "জিন্স প্যান্ট", "Jeans", 1350, true),
      r("শিউলি", "Shiuli", "বাচ্চার ফ্রক", "Girl's frock", 850, false),
      r("মোস্তফা", "Mostafa", "পাঞ্জাবি", "Panjabi", 1900, true),
    ],
  },
  {
    tab: { bn: "ক্লিনিক", en: "Clinic" }, work: "clinic-management",
    book: { bn: "রোগীর রেজিস্টার", en: "Patient register" }, app: { bn: "আজকের বিল", en: "Today's bills" },
    does: { bn: "জমা নিলে বিল বন্ধ হয়, রোগীর আগের হিসাব সঙ্গে থাকে।", en: "Taking a payment closes the bill and keeps the patient's history." },
    rows: [
      r("আব্দুল মালেক", "Abdul Malek", "ডাক্তারের ফি", "Doctor's fee", 500, true),
      r("নাসরিন বেগম", "Nasrin Begum", "রক্ত পরীক্ষা", "Blood test", 800, false),
      r("সোহেল রানা", "Sohel Rana", "এক্স-রে", "X-ray", 700, true),
      r("হালিমা খাতুন", "Halima Khatun", "আল্ট্রাসনো", "Ultrasound", 1200, true),
      r("ফারুক মিয়া", "Faruk Mia", "ডাক্তারের ফি", "Doctor's fee", 500, false),
    ],
  },
  {
    tab: { bn: "অফিসের বেতন", en: "Payroll" }, work: "payroll",
    book: { bn: "বেতনের খাতা, ডিসেম্বর", en: "Salary book, December" }, app: { bn: "বেতন দেওয়া", en: "Salaries" },
    does: { bn: "বেতন দিলে পে-স্লিপ তৈরি হয়।", en: "Marking a salary paid makes the pay slip." },
    rows: [
      r("শফিকুল ইসলাম", "Shafiqul Islam", "সুপারভাইজার", "Supervisor", 22000, true),
      r("পারভীন আক্তার", "Parvin Akter", "হিসাবরক্ষক", "Accountant", 18000, true),
      r("রাকিব", "Rakib", "অপারেটর", "Operator", 14500, false),
      r("লিপি রানী", "Lipi Rani", "অপারেটর", "Operator", 14500, true),
      r("হাবিব", "Habib", "ডেলিভারি", "Delivery", 12000, false),
    ],
  },
  {
    tab: { bn: "ট্রাভেল এজেন্সি", en: "Travel agency" }, work: "travel-agency",
    book: { bn: "যাত্রীর খাতা", en: "Passenger book" }, app: { bn: "যাত্রীর জমা", en: "Passenger payments" },
    does: { bn: "জমা নিলে যাত্রীর ফাইলে টাকাটা উঠে যায়।", en: "Taking a payment records it on the passenger's file." },
    rows: [
      r("মিজানুর রহমান", "Mizanur Rahman", "ঢাকা-জেদ্দা টিকিট", "Dhaka to Jeddah", 62000, true),
      r("সেলিনা পারভীন", "Selina Parvin", "ভারতের ভিসা", "India visa", 1500, false),
      r("কামরুল", "Kamrul", "কক্সবাজার ট্যুর", "Cox's Bazar tour", 8500, true),
      r("আনোয়ার", "Anwar", "ঢাকা-দুবাই টিকিট", "Dhaka to Dubai", 48000, false),
      r("ফাতেমা", "Fatema", "কক্সবাজার ট্যুর", "Cox's Bazar tour", 8500, true),
    ],
  },
];
