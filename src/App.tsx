import React, { useEffect, useState } from "react";
import { AuthModal } from "./components/AuthModal";
import type { AuthUser, CardType, Lang } from "./components/AuthModal";

export type JobCategory = "frontend" | "backend" | "design" | "marketing" | "other";

export interface JobItem {
  id: string;
  category: JobCategory;
  jobType: Record<Lang, string>;
  title: Record<Lang, string>;
  company: string;
  location: Record<Lang, string>;
  salary: string;
  description: Record<Lang, string>;
}

interface PulseJobItem {
  id?: string;
  title?: string;
  company?: string;
  location?: string;
  salary?: string;
  description?: string;
}

interface PulseMessageItem {
  id?: string;
  sender?: string;
  content?: string;
  created_at?: string;
}

interface PulseWithdrawalItem {
  id?: string;
  amount?: number;
  status?: string;
  method?: string;
  created_at?: string;
}

interface WorkDoneItem {
  id: string;
  clientName: string;
  projectTitle: string;
  payoutAmount: number;
  note: string;
}

interface WithdrawRecord {
  id: string;
  amount: number;
  cardLabel: string;
  walletCode: string;
  statusNote: string;
  createdAt: string;
}

interface UserProfileData {
  bio: string;
  skills: string;
  avatarUrl: string;
  earnedTotal: number;
  completedWorks: WorkDoneItem[];
  withdrawals: WithdrawRecord[];
}

interface DirectMessage {
  id: string;
  senderName: string;
  senderRole: string;
  receiverName: string;
  jobTitle: string;
  text: string;
  sentAt: string;
}

interface LinkedRecord {
  id: string;
  jobId: string;
  jobTitle: string;
  employerName: string;
  employerWalletCode: string;
  applicantName: string;
  applicantEmail: string;
  applicantCardLabel: string;
  payoutAmount: number;
  createdAt: string;
}

const translations: Record<Lang, { searchPlaceholder: string }> = {
  tk: { searchPlaceholder: "Iş, kompaniýa ýa-da ýer boýunça gözle..." },
  en: { searchPlaceholder: "Search jobs, companies, or locations..." },
  ru: { searchPlaceholder: "Поиск по вакансиям, компаниям или локации..." },
};

const initialJobs: JobItem[] = [
  {
    id: "1",
    category: "frontend",
    jobType: {
      tk: "Doly iş güni • Remote",
      en: "Full-time • Remote",
      ru: "Полный день • Удалённо",
    },
    title: {
      tk: "Frontend Developer (React / TypeScript)",
      en: "Frontend Developer (React / TypeScript)",
      ru: "Frontend-разработчик (React / TypeScript)",
    },
    company: "Karera Pulse Labs",
    location: {
      tk: "Global / Remote",
      en: "Global / Remote",
      ru: "Глобально / Удалённо",
    },
    salary: "$2,000 - $3,500",
    description: {
      tk: "Halkara derejedäki web interfeýsleri we ulgamlary ösdürmek.",
      en: "Building modern web interfaces and scalable applications.",
      ru: "Разработка современных веб-интерфейсов и приложений.",
    },
  },
];

async function getJobs(): Promise<PulseJobItem[]> {
  return [];
}

async function createJob(payload: PulseJobItem): Promise<PulseJobItem> {
  return { ...payload, id: String(Date.now()) };
}

async function getMessages(): Promise<PulseMessageItem[]> {
  return [];
}

async function sendSupabaseMessage(payload: PulseMessageItem): Promise<PulseMessageItem> {
  return { ...payload, id: String(Date.now()), created_at: new Date().toISOString() };
}

async function getWithdrawals(): Promise<PulseWithdrawalItem[]> {
  return [];
}

async function createWithdrawal(payload: PulseWithdrawalItem): Promise<PulseWithdrawalItem> {
  return { ...payload, id: String(Date.now()), created_at: new Date().toISOString() };
}

const STORAGE_LINKS_KEY = "karera_pulse_links_v7";
const STORAGE_SAVED_KEY = "karera_pulse_saved_v7";
const STORAGE_PROFILES_KEY = "karera_pulse_profiles_v7";
const STORAGE_FOLLOWS_KEY = "karera_pulse_follows_v7";

const AVAILABLE_CATEGORIES: JobCategory[] = Array.from(
  new Set(initialJobs.map((item) => item.category))
);
const DEFAULT_CATEGORY: JobCategory = AVAILABLE_CATEGORIES[0] ?? "frontend";

function formatCardBadge(cardType: CardType, cardNumber: string): string {
  if (cardType === "none" || !cardNumber) return "NO CARD";
  const tail = cardNumber.slice(-4);
  const labelMap: Record<Exclude<CardType, "none">, string> = {
    visa: "VISA",
    mastercard: "MASTERCARD",
    binance: "BINANCE",
    unionpay: "UNIONPAY",
  };
  return `${labelMap[cardType]} •••• ${tail}`;
}

function buildWalletCode(email: string, prefix: "USR" | "EMP"): string {
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) % 9000;
  }
  return `${prefix}-${1000 + Math.abs(hash)}`;
}

function mapPulseJobToUi(row: PulseJobItem, fallbackCategory: JobCategory): JobItem {
  const titleText = row.title || "Iş mümkinçiligi";
  const locationText = row.location || "Global / Remote";
  const descText = row.description || "Halkara derejedäki iş mümkinçiligi.";
  return {
    id: row.id || String(Date.now()),
    category: fallbackCategory,
    jobType: {
      tk: "Doly iş güni • Global",
      en: "Full-time • Global",
      ru: "Полный день • Глобально",
    },
    title: { tk: titleText, en: titleText, ru: titleText },
    company: row.company || "Karera Pulse",
    location: { tk: locationText, en: locationText, ru: locationText },
    salary: row.salary || "$2,000 - $3,500",
    description: { tk: descText, en: descText, ru: descText },
  };
}

function mapPulseMessageToUi(row: PulseMessageItem): DirectMessage {
  const parts = (row.content || "").split(" | ");
  const hasStructuredHeader = parts.length >= 3;
  return {
    id: row.id || String(Date.now()),
    senderName: row.sender || "Ulanyjy",
    senderRole: "Member",
    receiverName: hasStructuredHeader ? parts[0] : "Partner",
    jobTitle: hasStructuredHeader ? parts[1] : "Taslama we iş boýunça habar",
    text: hasStructuredHeader ? parts.slice(2).join(" | ") : row.content || "",
    sentAt: row.created_at ? new Date(row.created_at).toLocaleTimeString() : new Date().toLocaleTimeString(),
  };
}

function mapPulseWithdrawalToUi(row: PulseWithdrawalItem, fallbackWallet: string): WithdrawRecord {
  return {
    id: row.id || String(Date.now()),
    amount: Number(row.amount) || 0,
    cardLabel: row.method || "LINKED CARD",
    walletCode: fallbackWallet,
    statusNote: `Status: ${row.status || "pending"}`,
    createdAt: row.created_at ? new Date(row.created_at).toLocaleTimeString() : new Date().toLocaleTimeString(),
  };
}

export function App() {
  const [lang, setLang] = useState<Lang>("tk");
  const [activeTab, setActiveTab] = useState<"auth" | "jobs" | "profile" | "messages">("auth");
  const [jobs, setJobs] = useState<JobItem[]>(initialJobs);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [supabaseWithdrawals, setSupabaseWithdrawals] = useState<PulseWithdrawalItem[]>([]);
  const [loadingSupabase, setLoadingSupabase] = useState<boolean>(true);

  const [links, setLinks] = useState<LinkedRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LINKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LinkedRecord[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [profiles, setProfiles] = useState<Record<string, UserProfileData>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, UserProfileData>;
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch {
      // ignore
    }
    return {};
  });

  const [followingMap, setFollowingMap] = useState<Record<string, string[]>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_FOLLOWS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string[]>;
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch {
      // ignore
    }
    return {};
  });

  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"all" | "saved" | "applied">("all");
  const [selectedCategory, setSelectedCategory] = useState<"all" | JobCategory>("all");
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const [bioInput, setBioInput] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [avatarInput, setAvatarInput] = useState("");
  const [doneClientName, setDoneClientName] = useState("");
  const [doneProjectTitle, setDoneProjectTitle] = useState("");
  const [donePayout, setDonePayout] = useState("");
  const [doneNote, setDoneNote] = useState("");
  const [withdrawAmountInput, setWithdrawAmountInput] = useState("");

  const [msgReceiver, setMsgReceiver] = useState("Karera Pulse Global");
  const [msgJobTitle, setMsgJobTitle] = useState("Taslama we iş boýunça habar");
  const [msgText, setMsgText] = useState("");

  const [titleTk, setTitleTk] = useState("");
  const [company, setCompany] = useState("");
  const [purposeTk, setPurposeTk] = useState("");
  const [category, setCategory] = useState<JobCategory>(DEFAULT_CATEGORY);
  const [locationTk, setLocationTk] = useState("");
  const [salary, setSalary] = useState("");
  const [descriptionTk, setDescriptionTk] = useState("");

  useEffect(() => {
    let active = true;
    async function loadFromSupabase() {
      try {
        setLoadingSupabase(true);
        const [dbJobs, dbMessages, dbWithdrawals] = await Promise.all([
          getJobs(),
          getMessages(),
          getWithdrawals(),
        ]);
        if (!active) return;
        if (dbJobs.length > 0) {
          setJobs(dbJobs.map((row) => mapPulseJobToUi(row, DEFAULT_CATEGORY)));
        }
        setMessages(dbMessages.map(mapPulseMessageToUi));
        setSupabaseWithdrawals(dbWithdrawals);
      } catch (error) {
        console.error("Supabase maglumat yukleme yalnyshlygy:", error);
      } finally {
        if (active) setLoadingSupabase(false);
      }
    }
    loadFromSupabase();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LINKS_KEY, JSON.stringify(links));
    } catch {
      // ignore
    }
  }, [links]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles));
    } catch {
      // ignore
    }
  }, [profiles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FOLLOWS_KEY, JSON.stringify(followingMap));
    } catch {
      // ignore
    }
  }, [followingMap]);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 3800);
  };

  const t = translations[lang];
  const signInLabel = lang === "tk" ? "Girmek" : lang === "ru" ? "Войти" : "Sign In";
  const userWalletCode = currentUser ? buildWalletCode(currentUser.email, "USR") : "";
  const employerWalletCode = "EMP-8801";

  const currentProfile: UserProfileData = currentUser
    ? profiles[currentUser.email] || {
        bio: "Karera Pulse platformasynda işläp, halkara taslamalary we hünärmenlikleri birleşdirýärin.",
        skills: "Problem Solving, Communication, Execution, Teamwork",
        avatarUrl: "",
        earnedTotal: 0,
        completedWorks: [],
        withdrawals: supabaseWithdrawals.map((w) => mapPulseWithdrawalToUi(w, userWalletCode)),
      }
    : {
        bio: "",
        skills: "",
        avatarUrl: "",
        earnedTotal: 0,
        completedWorks: [],
        withdrawals: [],
      };

  const myFollowing: string[] = currentUser ? followingMap[currentUser.email] || [] : [];

  const handleAuthenticatedUser = (user: AuthUser) => {
    setCurrentUser(user);
    setActiveTab("jobs");
    const existing = profiles[user.email];
    setBioInput(existing?.bio || "");
    setSkillsInput(existing?.skills || "");
    setAvatarInput(existing?.avatarUrl || "");
    showNotice(`Hoş geldiňiz, ${user.name}!`);
  };

  const goToAuthPage = () => setActiveTab("auth");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setProfiles((prev) => {
      const base = prev[currentUser.email] || currentProfile;
      return {
        ...prev,
        [currentUser.email]: {
          ...base,
          bio: bioInput.trim() || base.bio,
          skills: skillsInput.trim() || base.skills,
          avatarUrl: avatarInput.trim(),
        },
      };
    });
    showNotice("Profil ýatda saklandy!");
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatarInput(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddCompletedWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !doneClientName.trim() || !doneProjectTitle.trim()) return;
    const amountNum = Math.max(0, Number(donePayout) || 0);
    const newWork: WorkDoneItem = {
      id: String(Date.now()),
      clientName: doneClientName.trim(),
      projectTitle: doneProjectTitle.trim(),
      payoutAmount: amountNum,
      note: doneNote.trim() || "Üstünlikli ýerine ýetirildi.",
    };
    setProfiles((prev) => {
      const base = prev[currentUser.email] || currentProfile;
      return {
        ...prev,
        [currentUser.email]: {
          ...base,
          earnedTotal: base.earnedTotal + amountNum,
          completedWorks: [newWork, ...base.completedWorks],
        },
      };
    });
    setDoneClientName("");
    setDoneProjectTitle("");
    setDonePayout("");
    setDoneNote("");
    showNotice("Edilen iş profiliňize goşuldy!");
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!currentUser.hasActiveCard) {
      showNotice("Kart baglanmadyk!");
      setActiveTab("auth");
      return;
    }
    const reqAmount = Number(withdrawAmountInput);
    if (!Number.isFinite(reqAmount) || reqAmount <= 0 || reqAmount > currentProfile.earnedTotal) {
      showNotice("Mukdary dogry giriziň.");
      return;
    }
    const cardBadge = formatCardBadge(currentUser.cardType, currentUser.cardNumber);
    const savedRow = await createWithdrawal({ amount: reqAmount, status: "pending", method: cardBadge });
    const newRecord = mapPulseWithdrawalToUi(savedRow, userWalletCode);
    setSupabaseWithdrawals((prev) => [savedRow, ...prev]);
    setProfiles((prev) => {
      const base = prev[currentUser.email] || currentProfile;
      return {
        ...prev,
        [currentUser.email]: {
          ...base,
          earnedTotal: Math.max(0, base.earnedTotal - reqAmount),
          withdrawals: [newRecord, ...(base.withdrawals || [])],
        },
      };
    });
    setWithdrawAmountInput("");
    showNotice(`$${reqAmount} çykaryş arzasy ýatda saklandy.`);
  };

  const handleToggleFollow = (targetName: string) => {
    if (!currentUser) {
      setActiveTab("auth");
      return;
    }
    setFollowingMap((prev) => {
      const list = prev[currentUser.email] || [];
      const exists = list.includes(targetName);
      const nextList = exists ? list.filter((x) => x !== targetName) : [...list, targetName];
      return { ...prev, [currentUser.email]: nextList };
    });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !msgText.trim()) return;
    const savedRow = await sendSupabaseMessage({
      sender: currentUser.name,
      content: `${msgReceiver.trim() || "Partner"} | ${msgJobTitle.trim() || "Iş teklibi"} | ${msgText.trim()}`,
    });
    setMessages((prev) => [mapPulseMessageToUi(savedRow), ...prev]);
    setMsgText("");
    showNotice("Habar ugradyldy!");
  };

  const filteredJobs = jobs.filter((job) => {
    const q = search.toLowerCase().trim();
    const matchesQuery =
      !q ||
      job.title[lang].toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.location[lang].toLowerCase().includes(q) ||
      job.description[lang].toLowerCase().includes(q);
    if (!matchesQuery) return false;
    if (selectedCategory !== "all" && job.category !== selectedCategory) return false;
    if (selectedFilter === "saved") return savedIds.includes(job.id);
    if (selectedFilter === "applied") return appliedIds.includes(job.id);
    return true;
  });

  const handleToggleSave = (jobId: string) => {
    if (!currentUser) {
      setActiveTab("auth");
      return;
    }
    setSavedIds((prev) => (prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]));
  };

  const handleApplyJob = (job: JobItem) => {
    if (!currentUser) {
      setActiveTab("auth");
      return;
    }
    if (!currentUser.hasActiveCard) {
      showNotice("Kart baglanmadyk!");
      setActiveTab("auth");
      return;
    }
    if (appliedIds.includes(job.id)) return;
    const taskReward = 150;
    const record: LinkedRecord = {
      id: String(Date.now()),
      jobId: job.id,
      jobTitle: job.title[lang],
      employerName: job.company,
      employerWalletCode,
      applicantName: currentUser.name,
      applicantEmail: currentUser.email,
      applicantCardLabel: formatCardBadge(currentUser.cardType, currentUser.cardNumber),
      payoutAmount: taskReward,
      createdAt: new Date().toLocaleTimeString(),
    };
    setAppliedIds((prev) => [...prev, job.id]);
    setLinks((prev) => [record, ...prev]);
    setProfiles((prev) => {
      const base = prev[currentUser.email] || currentProfile;
      return {
        ...prev,
        [currentUser.email]: {
          ...base,
          earnedTotal: base.earnedTotal + taskReward,
          completedWorks: [
            {
              id: `work-${Date.now()}`,
              clientName: job.company,
              projectTitle: job.title[lang],
              payoutAmount: taskReward,
              note: "Ýüz tutuldy.",
            },
            ...base.completedWorks,
          ],
        },
      };
    });
    showNotice(`Ýüz tutma hasaba alyndy (+$${taskReward})`);
  };

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleTk.trim() || !company.trim()) return;
    const purposeText = purposeTk.trim() || "Kompaniýanyň maksady.";
    const baseDesc = descriptionTk.trim() || "Halkara derejedäki iş mümkinçiligi.";
    const savedRow = await createJob({
      title: titleTk.trim(),
      company: company.trim(),
      location: locationTk.trim() || "Global / Remote",
      salary: salary.trim() || "$2,000 - $3,500",
      description: `${baseDesc} — Maksady: ${purposeText}`,
    });
    setJobs((prev) => [{ ...mapPulseJobToUi(savedRow, category), category }, ...prev]);
    setTitleTk("");
    setCompany("");
    setPurposeTk("");
    setLocationTk("");
    setSalary("");
    setDescriptionTk("");
    showNotice("Täze iş bildirisi goşuldy!");
  };

  const handleDeleteJob = (id: string) => {
    setJobs((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #ffffff 0%, #fffdf8 55%, #fef9ec 100%)",
        color: "#1c1917",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "24px",
      }}
    >
      <div style={{ maxWidth: "1060px", margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "14px",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: "20px",
            borderBottom: "1px solid #fde68a",
          }}
        >
          <div
            style={{
              width: "66px",
              height: "66px",
              borderRadius: "20px",
              background: "linear-gradient(135deg, #fbbf24 0%, #d97706 60%, #92400e 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "38px",
              fontWeight: 900,
              color: "#ffffff",
            }}
          >
            K
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            {(["tk", "en", "ru"] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                style={{
                  padding: "7px 12px",
                  borderRadius: "9px",
                  border: lang === code ? "1px solid #b45309" : "1px solid #e7e5e4",
                  background: lang === code ? "#d97706" : "#ffffff",
                  color: lang === code ? "#ffffff" : "#292524",
                  fontWeight: 700,
                  cursor: "pointer",
                  textTransform: "uppercase",
                }}
              >
                {code}
              </button>
            ))}

            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab("jobs")}
                  style={{
                    padding: "7px 13px",
                    borderRadius: "9px",
                    border: activeTab === "jobs" ? "1.5px solid #b45309" : "1px solid #e7e5e4",
                    backgroundColor: activeTab === "jobs" ? "#fef3c7" : "#ffffff",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Jobs
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  style={{
                    padding: "7px 13px",
                    borderRadius: "9px",
                    border: activeTab === "profile" ? "1.5px solid #b45309" : "1px solid #e7e5e4",
                    backgroundColor: activeTab === "profile" ? "#fef3c7" : "#ffffff",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {currentUser.name}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("messages")}
                  style={{
                    padding: "7px 13px",
                    borderRadius: "9px",
                    border: activeTab === "messages" ? "1.5px solid #b45309" : "1px solid #e7e5e4",
                    backgroundColor: activeTab === "messages" ? "#fef3c7" : "#ffffff",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Messages ({messages.length})
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={goToAuthPage}
                style={{
                  padding: "7px 14px",
                  borderRadius: "9px",
                  border: "none",
                  background: "#d97706",
                  color: "#ffffff",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {signInLabel}
              </button>
            )}
          </div>
        </header>

        {loadingSupabase && (
          <div style={{ marginTop: "10px", fontSize: "12.5px", color: "#92400e" }}>
            Loading...
          </div>
        )}

        {statusNotice && (
          <div
            style={{
              marginTop: "14px",
              padding: "10px 14px",
              borderRadius: "10px",
              backgroundColor: "#fef3c7",
              border: "1px solid #f59e0b",
              color: "#78350f",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            {statusNotice}
          </div>
        )}

        <main style={{ marginTop: "22px" }}>
          {activeTab === "auth" && (
            <section
              style={{
                maxWidth: "620px",
                margin: "12px auto",
                padding: "24px",
                borderRadius: "18px",
                backgroundColor: "#ffffff",
                border: "1.5px solid #fde68a",
              }}
            >
              <AuthModal
                isOpen={true}
                canClose={Boolean(currentUser)}
                lang={lang}
                onClose={() => setActiveTab(currentUser ? "jobs" : "auth")}
                onLogin={handleAuthenticatedUser}
              />
            </section>
          )}

          {activeTab === "jobs" && (
            <section style={{ display: "grid", gap: "18px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  style={{ flex: "1 1 260px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #d6d3d1" }}
                />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as "all" | JobCategory)}
                  style={{ padding: "9px 12px", borderRadius: "9px", border: "1px solid #d6d3d1" }}
                >
                  <option value="all">All categories</option>
                  {AVAILABLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {(["all", "saved", "applied"] as const).map((flt) => (
                  <button
                    key={flt}
                    type="button"
                    onClick={() => setSelectedFilter(flt)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: "9px",
                      border: "1px solid #d6d3d1",
                      backgroundColor: selectedFilter === flt ? "#fef3c7" : "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {flt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleAddJob}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "10px",
                  padding: "16px",
                  borderRadius: "14px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #fde68a",
                }}
              >
                <input
                  type="text"
                  value={titleTk}
                  onChange={(e) => setTitleTk(e.target.value)}
                  placeholder="Iş wezipesi"
                  required
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Kompaniýa"
                  required
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as JobCategory)}
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                >
                  {(["frontend", "backend", "design", "marketing", "other"] as JobCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={locationTk}
                  onChange={(e) => setLocationTk(e.target.value)}
                  placeholder="Ýerleşýän ýeri"
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <input
                  type="text"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="Aýlyk"
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <input
                  type="text"
                  value={purposeTk}
                  onChange={(e) => setPurposeTk(e.target.value)}
                  placeholder="Maksady"
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <input
                  type="text"
                  value={descriptionTk}
                  onChange={(e) => setDescriptionTk(e.target.value)}
                  placeholder="Düşündiriş"
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <button
                  type="submit"
                  style={{
                    padding: "9px 14px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#d97706",
                    color: "#ffffff",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  + Iş goş
                </button>
              </form>

              <div style={{ display: "grid", gap: "12px" }}>
                {filteredJobs.map((job) => {
                  const isSaved = savedIds.includes(job.id);
                  const isApplied = appliedIds.includes(job.id);
                  const isFollowing = myFollowing.includes(job.company);

                  return (
                    <article
                      key={job.id}
                      style={{
                        padding: "16px",
                        borderRadius: "14px",
                        backgroundColor: "#ffffff",
                        border: "1px solid #e7e5e4",
                        display: "grid",
                        gap: "8px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <div>
                          <h3 style={{ margin: 0 }}>{job.title[lang]}</h3>
                          <div style={{ fontSize: "13px", color: "#57534e" }}>
                            <strong>{job.company}</strong> • {job.location[lang]} • {job.salary}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleFollow(job.company)}
                          style={{
                            padding: "6px 11px",
                            borderRadius: "8px",
                            border: "1px solid #d6d3d1",
                            backgroundColor: isFollowing ? "#fef3c7" : "#ffffff",
                            cursor: "pointer",
                          }}
                        >
                          {isFollowing ? "Following" : "+ Follow"}
                        </button>
                      </div>
                      <p style={{ margin: 0 }}>{job.description[lang]}</p>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          onClick={() => handleApplyJob(job)}
                          disabled={isApplied}
                          style={{
                            padding: "7px 13px",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: isApplied ? "#d6d3d1" : "#b45309",
                            color: "#ffffff",
                            fontWeight: 700,
                            cursor: isApplied ? "default" : "pointer",
                          }}
                        >
                          {isApplied ? "Applied" : "Apply (+$150)"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSave(job.id)}
                          style={{
                            padding: "7px 12px",
                            borderRadius: "8px",
                            border: "1px solid #d6d3d1",
                            backgroundColor: isSaved ? "#fef3c7" : "#ffffff",
                            cursor: "pointer",
                          }}
                        >
                          {isSaved ? "Saved" : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job.id)}
                          style={{
                            padding: "7px 12px",
                            borderRadius: "8px",
                            border: "1px solid #fecaca",
                            backgroundColor: "#fff5f5",
                            color: "#b91c1c",
                            cursor: "pointer",
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {activeTab === "profile" && currentUser && (
            <section style={{ display: "grid", gap: "18px" }}>
              <div style={{ padding: "18px", borderRadius: "14px", backgroundColor: "#ffffff", border: "1px solid #fde68a" }}>
                <h2 style={{ marginTop: 0 }}>
                  {currentUser.name} ({currentUser.email})
                </h2>
                <p>
                  Wallet: <strong>{userWalletCode}</strong> • Earned: <strong>${currentProfile.earnedTotal}</strong>
                </p>
                <form onSubmit={handleSaveProfile} style={{ display: "grid", gap: "10px" }}>
                  <input
                    type="text"
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                    placeholder="Bio"
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                  />
                  <input
                    type="text"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    placeholder="Skills"
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                  />
                  <input type="file" accept="image/*" onChange={handleAvatarFileChange} />
                  <button
                    type="submit"
                    style={{
                      width: "fit-content",
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "#b45309",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Save Profile
                  </button>
                </form>
              </div>

              <div style={{ padding: "18px", borderRadius: "14px", backgroundColor: "#ffffff", border: "1px solid #e7e5e4" }}>
                <h3 style={{ marginTop: 0 }}>Add Completed Work</h3>
                <form onSubmit={handleAddCompletedWork} style={{ display: "grid", gap: "10px" }}>
                  <input
                    type="text"
                    value={doneClientName}
                    onChange={(e) => setDoneClientName(e.target.value)}
                    placeholder="Client"
                    required
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                  />
                  <input
                    type="text"
                    value={doneProjectTitle}
                    onChange={(e) => setDoneProjectTitle(e.target.value)}
                    placeholder="Project"
                    required
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                  />
                  <input
                    type="number"
                    value={donePayout}
                    onChange={(e) => setDonePayout(e.target.value)}
                    placeholder="Amount ($)"
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                  />
                  <input
                    type="text"
                    value={doneNote}
                    onChange={(e) => setDoneNote(e.target.value)}
                    placeholder="Note"
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                  />
                  <button
                    type="submit"
                    style={{
                      width: "fit-content",
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "#d97706",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    + Add Work
                  </button>
                </form>
              </div>

              <div style={{ padding: "18px", borderRadius: "14px", backgroundColor: "#ffffff", border: "1px solid #e7e5e4" }}>
                <h3 style={{ marginTop: 0 }}>Withdraw</h3>
                <form onSubmit={handleWithdraw} style={{ display: "flex", gap: "10px" }}>
                  <input
                    type="number"
                    value={withdrawAmountInput}
                    onChange={(e) => setWithdrawAmountInput(e.target.value)}
                    placeholder="Amount ($)"
                    style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                  />
                  <button
                    type="submit"
                    style={{
                      padding: "9px 16px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "#92400e",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Withdraw
                  </button>
                </form>
                <div style={{ marginTop: "12px", display: "grid", gap: "8px" }}>
                  {supabaseWithdrawals.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      style={{
                        padding: "10px 12px",
                        borderRadius: "8px",
                        backgroundColor: "#fffbeb",
                        border: "1px solid #fde68a",
                      }}
                    >
                      <strong>${item.amount}</strong> • {item.method || "Card"} • {item.status}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeTab === "messages" && (
            <section style={{ display: "grid", gap: "16px" }}>
              <form
                onSubmit={handleSendMessage}
                style={{
                  padding: "16px",
                  borderRadius: "14px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #fde68a",
                  display: "grid",
                  gap: "10px",
                }}
              >
                <input
                  type="text"
                  value={msgReceiver}
                  onChange={(e) => setMsgReceiver(e.target.value)}
                  placeholder="To"
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <input
                  type="text"
                  value={msgJobTitle}
                  onChange={(e) => setMsgJobTitle(e.target.value)}
                  placeholder="Subject"
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <textarea
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Message..."
                  rows={3}
                  style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
                />
                <button
                  type="submit"
                  style={{
                    width: "fit-content",
                    padding: "9px 16px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#b45309",
                    color: "#ffffff",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Send Message
                </button>
              </form>

              <div style={{ display: "grid", gap: "10px" }}>
                {messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      padding: "12px 14px",
                      borderRadius: "10px",
                      backgroundColor: "#ffffff",
                      border: "1px solid #e7e5e4",
                    }}
                  >
                    <div style={{ fontSize: "12.5px", color: "#57534e" }}>
                      <strong>{m.senderName}</strong> → <strong>{m.receiverName}</strong> • {m.jobTitle} • {m.sentAt}
                    </div>
                    <p style={{ margin: "6px 0 0" }}>{m.text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;