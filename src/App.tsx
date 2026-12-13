import { useEffect, useState } from "react";
import { translations } from "./i18n/translations";
import type { Lang } from "./i18n/translations";
import { initialJobs } from "./data/jobs";
import type { JobCategory, JobItem } from "./data/jobs";
import { AuthModal } from "./components/AuthModal";
import type { AuthUser, CardType } from "./components/AuthModal";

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

const STORAGE_JOBS_KEY = "karera_pulse_jobs_v7";
const STORAGE_LINKS_KEY = "karera_pulse_links_v7";
const STORAGE_SAVED_KEY = "karera_pulse_saved_v7";
const STORAGE_PROFILES_KEY = "karera_pulse_profiles_v7";
const STORAGE_FOLLOWS_KEY = "karera_pulse_follows_v7";
const STORAGE_MESSAGES_KEY = "karera_pulse_messages_v7";

function formatCardBadge(cardType: CardType, cardNumber: string): string {
  if (cardType === "none" || !cardNumber) {
    return "NO CARD";
  }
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

export function App() {
  const [lang, setLang] = useState<Lang>("tk");
  const [activeTab, setActiveTab] = useState<"jobs" | "profile" | "messages">("jobs");

  const [jobs, setJobs] = useState<JobItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_JOBS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as JobItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return initialJobs;
  });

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

  const [messages, setMessages] = useState<DirectMessage[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_MESSAGES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DirectMessage[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"all" | "saved" | "applied">("all");
  const [selectedCategory, setSelectedCategory] = useState<"all" | JobCategory>("all");
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  // Profil redaktirleme, edilen is we cykarys
  const [bioInput, setBioInput] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [avatarInput, setAvatarInput] = useState("");
  const [doneClientName, setDoneClientName] = useState("");
  const [doneProjectTitle, setDoneProjectTitle] = useState("");
  const [donePayout, setDonePayout] = useState("");
  const [doneNote, setDoneNote] = useState("");
  const [withdrawAmountInput, setWithdrawAmountInput] = useState("");

  // Is ucin hat ugratmak
  const [msgReceiver, setMsgReceiver] = useState("Karera Pulse Global");
  const [msgJobTitle, setMsgJobTitle] = useState("Taslama we iş boýunça habar");
  const [msgText, setMsgText] = useState("");

  // Taze is bildirisini gosmak
  const [titleTk, setTitleTk] = useState("");
  const [company, setCompany] = useState("");
  const [purposeTk, setPurposeTk] = useState("");
  const [category, setCategory] = useState<JobCategory>("frontend");
  const [locationTk, setLocationTk] = useState("");
  const [salary, setSalary] = useState("");
  const [descriptionTk, setDescriptionTk] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_JOBS_KEY, JSON.stringify(jobs));
    } catch {
      // ignore
    }
  }, [jobs]);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 3800);
  };

  const t = translations[lang];

  const userWalletCode = currentUser ? buildWalletCode(currentUser.email, "USR") : "";
  const employerWalletCode = "EMP-8801";

  const currentProfile: UserProfileData = currentUser
    ? profiles[currentUser.email] || {
        bio:
          lang === "tk"
            ? "Karera Pulse platformasynda işläp, halkara taslamalary we hünärmenlikleri birleşdirýärin."
            : lang === "ru"
              ? "Работаю на платформе Karera Pulse, объединяя проекты и навыки."
              : "Working on Karera Pulse, connecting projects and real skills.",
        skills: "Problem Solving, Communication, Execution, Teamwork",
        avatarUrl: "",
        earnedTotal: 0,
        completedWorks: [],
        withdrawals: [],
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
    setIsAuthOpen(false);
    const existing = profiles[user.email];
    setBioInput(existing?.bio || "");
    setSkillsInput(existing?.skills || "");
    setAvatarInput(existing?.avatarUrl || "");
    showNotice(
      lang === "tk"
        ? `Hoş geldiňiz, ${user.name}! Hasabyňyz açyldy.`
        : lang === "ru"
          ? `Добро пожаловать, ${user.name}! Профиль готов.`
          : `Welcome, ${user.name}! Your profile is ready.`
    );
  };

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
    showNotice(
      lang === "tk"
        ? "Profil maglumatlary we suraty ýatda saklandy!"
        : lang === "ru"
          ? "Профиль и фото сохранены!"
          : "Profile details and photo saved!"
    );
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarInput(reader.result);
      }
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
    showNotice(
      lang === "tk"
        ? "Edilen iş we gazanç profiliňize goşuldy!"
        : lang === "ru"
          ? "Выполненная работа и заработок добавлены в профиль!"
          : "Completed work and earnings added to your profile!"
    );
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!currentUser.hasActiveCard) {
      showNotice(
        lang === "tk"
          ? "Kart baglanmadyk! Çykaryş etmek üçin ilki Visa / Mastercard / Binance kart baglaň."
          : lang === "ru"
            ? "Карта не привязана! Сначала привяжите карту Visa / Mastercard / Binance."
            : "No linked card! Link a Visa / Mastercard / Binance card before withdrawing."
      );
      setIsAuthOpen(true);
      return;
    }

    const reqAmount = Number(withdrawAmountInput);
    if (!Number.isFinite(reqAmount) || reqAmount <= 0) {
      showNotice(
        lang === "tk"
          ? "Çykarmak isleýän mukdaryňyzy ($0-dan uly) giriziň."
          : lang === "ru"
            ? "Введите сумму вывода больше $0."
            : "Enter a withdrawal amount greater than $0."
      );
      return;
    }

    if (reqAmount > currentProfile.earnedTotal) {
      showNotice(
        lang === "tk"
          ? `Hasaba alnan gazanjyňyzdan ($${currentProfile.earnedTotal}) köp çykaryp bolmaýar.`
          : lang === "ru"
            ? `Сумма вывода не может превышать доступный баланс ($${currentProfile.earnedTotal}).`
            : `Withdrawal amount cannot exceed available recorded balance ($${currentProfile.earnedTotal}).`
      );
      return;
    }

    const cardBadge = formatCardBadge(currentUser.cardType, currentUser.cardNumber);
    const newRecord: WithdrawRecord = {
      id: String(Date.now()),
      amount: reqAmount,
      cardLabel: cardBadge,
      walletCode: userWalletCode,
      statusNote:
        lang === "tk"
          ? "Çykaryş arzasy hasaba alyndy (hakyky bank/API geçirim üçin backend şlýuzy birikdirilmeli)."
          : lang === "ru"
            ? "Заявка на вывод зафиксирована (для реального перевода нужен платежный шлюз/сервер)."
            : "Withdrawal request recorded (real bank/API transfer requires payment gateway/backend).",
      createdAt: new Date().toLocaleTimeString(),
    };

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
    showNotice(
      lang === "tk"
        ? `$${reqAmount} çykaryş arzasy (${cardBadge}) hasaba alyndy.`
        : lang === "ru"
          ? `Заявка на вывод $${reqAmount} (${cardBadge}) зафиксирована.`
          : `Withdrawal request for $${reqAmount} (${cardBadge}) recorded.`
    );
  };

  const handleToggleFollow = (targetName: string) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    setFollowingMap((prev) => {
      const list = prev[currentUser.email] || [];
      const exists = list.includes(targetName);
      const nextList = exists ? list.filter((x) => x !== targetName) : [...list, targetName];
      showNotice(
        exists
          ? lang === "tk"
            ? `${targetName} yzarlanmakdan aýryldy`
            : lang === "ru"
              ? `Отписались от ${targetName}`
              : `Unfollowed ${targetName}`
          : lang === "tk"
            ? `${targetName} yzarlanyp başlandy`
            : lang === "ru"
              ? `Вы подписались на ${targetName}`
              : `Following ${targetName}`
      );
      return {
        ...prev,
        [currentUser.email]: nextList,
      };
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !msgText.trim()) return;

    const newMsg: DirectMessage = {
      id: String(Date.now()),
      senderName: currentUser.name,
      senderRole: currentUser.role,
      receiverName: msgReceiver.trim() || "Partner",
      jobTitle: msgJobTitle.trim() || "Iş teklibi",
      text: msgText.trim(),
      sentAt: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [newMsg, ...prev]);
    setMsgText("");
    showNotice(
      lang === "tk"
        ? "Iş boýunça habar ugradyldy!"
        : lang === "ru"
          ? "Сообщение по работе отправлено!"
          : "Work message sent!"
    );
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
      setIsAuthOpen(true);
      return;
    }
    setSavedIds((prev) => {
      const exists = prev.includes(jobId);
      return exists ? prev.filter((id) => id !== jobId) : [...prev, jobId];
    });
  };

  const handleApplyJob = (job: JobItem) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }

    if (!currentUser.hasActiveCard) {
      showNotice(
        lang === "tk"
          ? "Kart baglanmadyk — işe ýüz tutmak üçin Visa / Mastercard / Binance kart baglaň."
          : lang === "ru"
            ? "Карта не привязана — привяжите карту Visa / Mastercard / Binance."
            : "No linked card — link a Visa / Mastercard / Binance card."
      );
      setIsAuthOpen(true);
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
              note:
                lang === "tk"
                  ? "Platforma arkaly işe ýüz tutuldy we hasaba alyndy."
                  : lang === "ru"
                    ? "Отклик зафиксирован в системе работы."
                    : "Application recorded in work ledger.",
            },
            ...base.completedWorks,
          ],
        },
      };
    });

    showNotice(
      lang === "tk"
        ? `Ýüz tutma we gazanç hasaba alyndy (+$${taskReward}) • ${job.company}`
        : lang === "ru"
          ? `Отклик и начисление зафиксированы (+$${taskReward}) • ${job.company}`
          : `Application & payout recorded (+$${taskReward}) • ${job.company}`
    );
  };

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleTk.trim() || !company.trim()) return;

    const purposeText =
      purposeTk.trim() ||
      (lang === "tk"
        ? "Kompaniýanyň maksadyny ýerine ýetirmek we netije gazanmak."
        : lang === "ru"
          ? "Выполнение задачи компании и достижение результата."
          : "Delivering company objectives and measurable outcomes.");

    const baseDesc = descriptionTk.trim() || "Halkara derejedäki iş mümkinçiligi.";
    const fullDesc = `${baseDesc} — ${lang === "tk" ? "Maksady" : lang === "ru" ? "Цель задачи" : "Purpose"}: ${purposeText}`;

    const newJob: JobItem = {
      id: String(Date.now()),
      category,
      jobType: {
        tk: "Doly iş güni • Global",
        en: "Full-time • Global",
        ru: "Полный день • Глобально",
      },
      title: {
        tk: titleTk.trim(),
        en: titleTk.trim(),
        ru: titleTk.trim(),
      },
      company: company.trim(),
      location: {
        tk: locationTk.trim() || "Global / Remote",
        en: locationTk.trim() || "Global / Remote",
        ru: locationTk.trim() || "Глобально / Удалённо",
      },
      salary: salary.trim() || "$2,000 - $3,500",
      description: {
        tk: fullDesc,
        en: fullDesc,
        ru: fullDesc,
      },
    };

    setJobs((prev) => [newJob, ...prev]);
    setTitleTk("");
    setCompany("");
    setPurposeTk("");
    setLocationTk("");
    setSalary("");
    setDescriptionTk("");
  };

  const handleDeleteJob = (id: string) => {
    setJobs((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 12% 8%, rgba(245, 158, 11, 0.2), transparent 38%), radial-gradient(circle at 88% 15%, rgba(217, 119, 6, 0.14), transparent 42%), linear-gradient(180deg, #ffffff 0%, #fffdf8 55%, #fef9ec 100%)",
        color: "#1c1917",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "24px",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      <style>{`
        @keyframes legSwing {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(15deg); }
        }
        @keyframes santaSitBob {
          0%, 100% { transform: translateY(0px) rotate(-1deg); }
          50% { transform: translateY(-3px) rotate(1.5deg); }
        }
        @keyframes sideSantaFloat3D {
          0%, 100% {
            transform: translateY(0px) rotateY(-12deg) rotateZ(-2deg);
          }
          50% {
            transform: translateY(-10px) rotateY(12deg) rotateZ(2deg);
          }
        }
        @keyframes waveHand {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-18deg); }
        }
        @keyframes profilePulseGlow {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.45), 0 12px 24px rgba(180, 83, 9, 0.2);
            transform: translateY(0px);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(245, 158, 11, 0.08), 0 16px 28px rgba(180, 83, 9, 0.28);
            transform: translateY(-3px);
          }
        }
        .k-santa-bob {
          animation: santaSitBob 2.4s ease-in-out infinite;
          transform-origin: center bottom;
        }
        .k-leg-swing {
          animation: legSwing 1.35s ease-in-out infinite;
          transform-origin: 48px 48px;
        }
        .side-santa-3d {
          animation: sideSantaFloat3D 3.5s ease-in-out infinite;
          transform-style: preserve-3d;
        }
        .wave-arm {
          animation: waveHand 1.5s ease-in-out infinite;
          transform-origin: 80px 78px;
        }
        .anim-profile-badge {
          animation: profilePulseGlow 2.8s ease-in-out infinite;
        }
      `}</style>

      {/* Gyradaky 3D animasiyaly Ayazbaba */}
      <div
        title="Karera Pulse 3D"
        style={{
          position: "fixed",
          right: "22px",
          bottom: "22px",
          width: "126px",
          height: "152px",
          borderRadius: "22px",
          background: "linear-gradient(150deg, #ffffff 0%, #fef3c7 100%)",
          border: "1.5px solid #f59e0b",
          boxShadow:
            "0 18px 36px rgba(180, 83, 9, 0.22), inset 0 1px 1px rgba(255,255,255,0.9)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 30,
          pointerEvents: "none",
        }}
      >
        <svg viewBox="0 0 120 145" width="108" height="132" className="side-santa-3d">
          <defs>
            <linearGradient id="suit3dGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <radialGradient id="face3dLight" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fff7ed" />
              <stop offset="100%" stopColor="#fed7aa" />
            </radialGradient>
          </defs>
          <g>
            <path d="M32 38 Q60 4 88 38 Z" fill="url(#suit3dGold)" />
            <rect x="28" y="34" width="64" height="11" rx="5.5" fill="#ffffff" stroke="#fde68a" />
            <circle cx="89" cy="24" r="9" fill="#ffffff" stroke="#fde68a" />
            <circle cx="60" cy="56" r="16" fill="url(#face3dLight)" />
            <circle cx="54" cy="54" r="2.2" fill="#1c1917" />
            <circle cx="66" cy="54" r="2.2" fill="#1c1917" />
            <circle cx="60" cy="59" r="3" fill="#f59e0b" />
            <path d="M41 60 Q60 94 79 60 Q72 72 60 70 Q48 72 41 60 Z" fill="#ffffff" />
            <ellipse cx="60" cy="96" rx="25" ry="27" fill="url(#suit3dGold)" />
            <rect x="36" y="92" width="48" height="8" rx="3" fill="#292524" />
            <rect x="52" y="90" width="16" height="12" rx="2.5" fill="url(#goldTrim)" />
            <g className="wave-arm">
              <path
                d="M80 78 Q98 62 94 42"
                stroke="url(#suit3dGold)"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="94" cy="40" r="6" fill="url(#face3dLight)" />
            </g>
            <path
              d="M40 78 Q24 90 32 104"
              stroke="url(#suit3dGold)"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="33" cy="105" r="6" fill="url(#face3dLight)" />
            <rect x="42" y="118" width="12" height="16" rx="5" fill="#292524" />
            <rect x="66" y="118" width="12" height="16" rx="5" fill="#292524" />
          </g>
        </svg>
      </div>

      <div style={{ maxWidth: "1060px", margin: "0 auto" }}>
        {/* Yokarky panel */}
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
          {/* Dine K harp we onun ustunde ayagyny sallap otyran Ayazbaba */}
          <div
            style={{
              position: "relative",
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "center",
              paddingTop: "38px",
              paddingRight: "14px",
            }}
          >
            <div
              className="k-santa-bob"
              style={{
                position: "absolute",
                top: "-2px",
                left: "4px",
                width: "66px",
                height: "52px",
                zIndex: 2,
                pointerEvents: "none",
              }}
            >
              <svg viewBox="0 0 90 70" width="66" height="52">
                <path d="M22 22 Q40 2 56 22 Z" fill="#d97706" />
                <rect x="20" y="20" width="38" height="6" rx="3" fill="#ffffff" stroke="#f59e0b" strokeWidth="1" />
                <circle cx="57" cy="14" r="5.5" fill="#ffffff" stroke="#f59e0b" strokeWidth="1" />
                <circle cx="39" cy="33" r="9.5" fill="#fed7aa" />
                <circle cx="36" cy="32" r="1.4" fill="#1c1917" />
                <circle cx="43" cy="32" r="1.4" fill="#1c1917" />
                <path d="M28 36 Q39 54 50 36 Q39 43 28 36 Z" fill="#ffffff" />
                <ellipse cx="39" cy="48" rx="13" ry="10" fill="#b45309" />
                <rect x="27" y="47" width="24" height="3.5" fill="#fde047" />
                <g className="k-leg-swing">
                  <path
                    d="M48 48 L56 64 L65 64"
                    stroke="#292524"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <circle cx="66" cy="64" r="3" fill="#f59e0b" />
                </g>
              </svg>
            </div>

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
                boxShadow:
                  "0 12px 26px rgba(217, 119, 6, 0.32), inset 0 1px 1px rgba(255,255,255,0.65)",
                userSelect: "none",
              }}
            >
              K
            </div>
          </div>

          {/* Dil uytgediji, sahypa tablari, togalajyk profil dugmesi we Giris */}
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
                  background:
                    lang === code
                      ? "linear-gradient(135deg, #f59e0b, #b45309)"
                      : "#ffffff",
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
                    color: "#92400e",
                    fontWeight: 700,
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  {lang === "tk" ? "Işler" : lang === "ru" ? "Работа" : "Jobs"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  style={{
                    padding: "7px 13px",
                    borderRadius: "9px",
                    border: activeTab === "profile" ? "1.5px solid #b45309" : "1px solid #e7e5e4",
                    backgroundColor: activeTab === "profile" ? "#fef3c7" : "#ffffff",
                    color: "#92400e",
                    fontWeight: 700,
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  {lang === "tk" ? "Profil" : lang === "ru" ? "Профиль" : "Profile"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("messages")}
                  style={{
                    padding: "7px 13px",
                    borderRadius: "9px",
                    border: activeTab === "messages" ? "1.5px solid #b45309" : "1px solid #e7e5e4",
                    backgroundColor: activeTab === "messages" ? "#fef3c7" : "#ffffff",
                    color: "#92400e",
                    fontWeight: 700,
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  {lang === "tk"
                    ? `Habarlar (${messages.length})`
                    : lang === "ru"
                      ? `Сообщения (${messages.length})`
                      : `Messages (${messages.length})`}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  style={{
                    display: "inline-flex",
                    gap: "8px",
                    alignItems: "center",
                    padding: "4px 11px 4px 5px",
                    borderRadius: "999px",
                    backgroundColor: activeTab === "profile" ? "#fef3c7" : "#fffbeb",
                    border: "1.5px solid #f59e0b",
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(217, 119, 6, 0.16)",
                  }}
                >
                  <span
                    className="anim-profile-badge"
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #fbbf24 0%, #d97706 70%, #92400e 100%)",
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: 900,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    {currentProfile.avatarUrl ? (
                      <img
                        src={currentProfile.avatarUrl}
                        alt={currentUser.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      currentUser.name.charAt(0).toUpperCase()
                    )}
                  </span>
                  <span style={{ fontSize: "12.5px", color: "#1c1917", fontWeight: 800 }}>
                    {currentUser.name}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentUser(null);
                    setIsAuthOpen(true);
                  }}
                  style={{
                    padding: "5px 10px",
                    borderRadius: "8px",
                    border: "1px solid #f59e0b",
                    backgroundColor: "#ffffff",
                    color: "#b45309",
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: "11.5px",
                  }}
                >
                  {lang === "tk" ? "Çykyş" : lang === "ru" ? "Выход" : "Sign Out"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                style={{
                  padding: "8px 18px",
                  borderRadius: "10px",
                  border: "none",
                  background: "linear-gradient(135deg, #f59e0b, #b45309)",
                  color: "#ffffff",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {t.loginBtn}
              </button>
            )}
          </div>
        </header>

        {statusNotice && (
          <div
            style={{
              marginTop: "14px",
              padding: "10px 16px",
              borderRadius: "12px",
              backgroundColor: "#fffbeb",
              border: "1px solid #f59e0b",
              color: "#92400e",
              fontWeight: 700,
              fontSize: "13px",
            }}
          >
            {statusNotice}
          </div>
        )}

        {!currentUser ? (
          <section
            style={{
              marginTop: "36px",
              padding: "32px",
              borderRadius: "20px",
              backgroundColor: "#ffffff",
              border: "1.5px solid #f59e0b",
              textAlign: "center",
              boxShadow: "0 16px 36px rgba(180, 83, 9, 0.12)",
            }}
          >
            <h1 style={{ margin: "0 0 10px 0", fontSize: "28px", fontWeight: 900 }}>
              {lang === "tk"
                ? "Ulgam giriş bilen goralan"
                : lang === "ru"
                  ? "Доступ защищён авторизацией"
                  : "Access Protected by Login"}
            </h1>
            <p style={{ margin: "0 0 20px 0", color: "#57534e", fontSize: "15px" }}>
              {lang === "tk"
                ? "Giriş etmän hiç kim içeri girip bilmez. Profiliňizi, kart baglanyşygyňyzy we iş ulgamyňyzy açmak üçin giriň."
                : lang === "ru"
                  ? "Вход без авторизации закрыт. Войдите, чтобы открыть профиль, карту и рабочий раздел."
                  : "No entry without login. Sign in to open your profile, card link, and work hub."}
            </p>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              style={{
                padding: "12px 24px",
                borderRadius: "12px",
                border: "none",
                background: "linear-gradient(135deg, #f59e0b, #b45309)",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              {lang === "tk" ? "Hasap we kart baglaň" : lang === "ru" ? "Привязать аккаунт и карту" : "Link Account & Card"}
            </button>
          </section>
        ) : activeTab === "profile" ? (
          /* ANIMASIYALY PROFIL BOLUMI + CYKARYS (WITHDRAW) DUWMESI */
          <section style={{ marginTop: "24px", display: "grid", gap: "18px" }}>
            <div
              className="anim-profile-badge"
              style={{
                padding: "22px",
                borderRadius: "20px",
                background: "linear-gradient(135deg, #ffffff 0%, #fffbeb 100%)",
                border: "1.5px solid #f59e0b",
                display: "flex",
                flexWrap: "wrap",
                gap: "18px",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
                <div
                  className="anim-profile-badge"
                  style={{
                    width: "86px",
                    height: "86px",
                    borderRadius: "50%",
                    border: "2.5px solid #f59e0b",
                    background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "30px",
                    fontWeight: 900,
                    color: "#b45309",
                    flexShrink: 0,
                  }}
                >
                  {currentProfile.avatarUrl ? (
                    <img
                      src={currentProfile.avatarUrl}
                      alt={currentUser.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    currentUser.name.charAt(0).toUpperCase()
                  )}
                </div>

                <div>
                  <div style={{ fontSize: "11.5px", fontWeight: 800, color: "#b45309" }}>
                    {currentUser.role === "admin"
                      ? lang === "tk"
                        ? "IŞ BERÝÄN / ADMIN PROFILI"
                        : lang === "ru"
                          ? "ПРОФИЛЬ РАБОТОДАТЕЛЯ / АДМИНА"
                          : "EMPLOYER / ADMIN PROFILE"
                      : lang === "tk"
                        ? "IŞ ALÝAN / HÜNÄRMEN PROFILI"
                        : lang === "ru"
                          ? "ПРОФИЛЬ ИСПОЛНИТЕЛЯ"
                          : "WORKER / SPECIALIST PROFILE"}
                  </div>
                  <h2 style={{ margin: "4px 0", fontSize: "24px", fontWeight: 900 }}>
                    {currentUser.name}
                  </h2>
                  <div style={{ fontSize: "13px", color: "#57534e" }}>
                    {userWalletCode} • {formatCardBadge(currentUser.cardType, currentUser.cardNumber)} •{" "}
                    <strong>{myFollowing.length}</strong>{" "}
                    {lang === "tk" ? "yzarlanýar" : lang === "ru" ? "подписок" : "following"}
                  </div>
                  <p style={{ margin: "8px 0 4px 0", fontSize: "13.5px", color: "#292524" }}>
                    {currentProfile.bio}
                  </p>
                  <div style={{ fontSize: "12.5px", color: "#92400e", fontWeight: 700 }}>
                    {lang === "tk" ? "Başaryklar:" : lang === "ru" ? "Навыки:" : "Skills:"}{" "}
                    {currentProfile.skills}
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: "14px 18px",
                  borderRadius: "14px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #fcd34d",
                  textAlign: "right",
                  minWidth: "220px",
                }}
              >
                <div style={{ fontSize: "11.5px", color: "#78716c", fontWeight: 700 }}>
                  {lang === "tk"
                    ? "PLATFORMADA HASABA ALNAN GAZANÇ"
                    : lang === "ru"
                      ? "ЗАРАБОТОК В СИСТЕМЕ"
                      : "RECORDED WORK EARNINGS"}
                </div>
                <div style={{ fontSize: "24px", fontWeight: 900, color: "#b45309", marginBottom: "10px" }}>
                  ${currentProfile.earnedTotal}
                </div>

                {/* Cykarys (Withdraw) formasy */}
                <form onSubmit={handleWithdraw} style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                  <input
                    type="number"
                    min={1}
                    value={withdrawAmountInput}
                    onChange={(e) => setWithdrawAmountInput(e.target.value)}
                    placeholder="$"
                    style={{
                      width: "82px",
                      padding: "6px 8px",
                      borderRadius: "8px",
                      border: "1px solid #fcd34d",
                      fontSize: "12.5px",
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      padding: "7px 12px",
                      borderRadius: "8px",
                      border: "none",
                      background: "linear-gradient(135deg, #f59e0b, #b45309)",
                      color: "#ffffff",
                      fontWeight: 800,
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    {lang === "tk" ? "Çykaryş" : lang === "ru" ? "Вывод" : "Withdraw"}
                  </button>
                </form>
              </div>
            </div>

            {/* Cykarys arzalar taryhy */}
            {(currentProfile.withdrawals || []).length > 0 && (
              <div
                style={{
                  padding: "18px 20px",
                  borderRadius: "18px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #fde68a",
                }}
              >
                <h3 style={{ margin: "0 0 10px 0", fontSize: "16px", fontWeight: 800, color: "#92400e" }}>
                  {lang === "tk"
                    ? "Çykaryş arzasynyň taryhy"
                    : lang === "ru"
                      ? "История заявок на вывод"
                      : "Withdrawal Request History"}
                </h3>
                <div style={{ display: "grid", gap: "8px" }}>
                  {currentProfile.withdrawals.map((wd) => (
                    <div
                      key={wd.id}
                      style={{
                        padding: "10px 14px",
                        borderRadius: "10px",
                        backgroundColor: "#fffbeb",
                        border: "1px solid #fde68a",
                        fontSize: "12.5px",
                      }}
                    >
                      <strong>-${wd.amount}</strong> • <strong>{wd.cardLabel}</strong> •{" "}
                      <span>{wd.createdAt}</span>
                      <div style={{ color: "#57534e", marginTop: "2px" }}>{wd.statusNote}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ozun hakda, basaryklar we surat goymak formasy */}
            <form
              onSubmit={handleSaveProfile}
              style={{
                padding: "20px",
                borderRadius: "18px",
                backgroundColor: "#ffffff",
                border: "1px solid #fde68a",
                display: "grid",
                gap: "12px",
              }}
            >
              <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 800, color: "#92400e" }}>
                {lang === "tk"
                  ? "Özüňiz hakda, başaryklaryňyz we suratyňyz"
                  : lang === "ru"
                    ? "О себе, навыки и фото профиля"
                    : "About Yourself, Skills & Photo"}
              </h3>

              <textarea
                rows={3}
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                placeholder={
                  lang === "tk"
                    ? "Özüňiz hakda, tejribäňiz we näme iş edip bilýändigiňiz barada ýazyň..."
                    : lang === "ru"
                      ? "Напишите о себе, опыте и задачах, которые выполняете..."
                      : "Write about yourself, experience, and what you deliver..."
                }
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "1px solid #e5e7eb",
                  backgroundColor: "#fffdf8",
                  color: "#1c1917",
                }}
              />

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px" }}>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder={
                    lang === "tk"
                      ? "Başaryklaryňyz (meselem: Dizaýn, Satlyk, Kodlama)"
                      : lang === "ru"
                        ? "Навыки (например: Дизайн, Переводы, Разработка)"
                        : "Skills (e.g. Design, Operations, Engineering)"
                  }
                  style={{
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    backgroundColor: "#fffdf8",
                    color: "#1c1917",
                  }}
                />

                <input
                  type="text"
                  value={avatarInput}
                  onChange={(e) => setAvatarInput(e.target.value)}
                  placeholder={
                    lang === "tk"
                      ? "Surat salgysy (URL) ýa-da sagdan surat saýlaň"
                      : lang === "ru"
                        ? "Ссылка на фото (URL) или выберите файл"
                        : "Photo URL or pick a file"
                  }
                  style={{
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    backgroundColor: "#fffdf8",
                    color: "#1c1917",
                  }}
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  style={{
                    padding: "8px",
                    borderRadius: "10px",
                    border: "1px solid #fcd34d",
                    backgroundColor: "#fffbeb",
                    fontSize: "12px",
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  padding: "10px 16px",
                  borderRadius: "10px",
                  border: "none",
                  background: "linear-gradient(135deg, #f59e0b, #b45309)",
                  color: "#ffffff",
                  fontWeight: 700,
                  cursor: "pointer",
                  width: "fit-content",
                }}
              >
                {lang === "tk" ? "Profili ýatda sakla" : lang === "ru" ? "Сохранить профиль" : "Save Profile"}
              </button>
            </form>

            {/* Su programma arkaly kimlere nahili isler edip bereni */}
            <div
              style={{
                padding: "20px",
                borderRadius: "18px",
                backgroundColor: "#ffffff",
                border: "1px solid #fde68a",
              }}
            >
              <h3 style={{ margin: "0 0 12px 0", fontSize: "17px", fontWeight: 800, color: "#92400e" }}>
                {lang === "tk"
                  ? "Şu programma arkaly kimlere nähili işler edildi?"
                  : lang === "ru"
                    ? "Какие работы и кому выполнены через платформу"
                    : "Completed Work & Clients via Platform"}
              </h3>

              <form
                onSubmit={handleAddCompletedWork}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "8px",
                  marginBottom: "14px",
                }}
              >
                <input
                  type="text"
                  required
                  value={doneClientName}
                  onChange={(e) => setDoneClientName(e.target.value)}
                  placeholder={lang === "tk" ? "Kim üçin / Müşderi" : lang === "ru" ? "Для кого / Клиент" : "Client / Partner"}
                  style={{ padding: "9px 11px", borderRadius: "9px", border: "1px solid #e5e7eb" }}
                />
                <input
                  type="text"
                  required
                  value={doneProjectTitle}
                  onChange={(e) => setDoneProjectTitle(e.target.value)}
                  placeholder={lang === "tk" ? "Edilen iş / Taslama" : lang === "ru" ? "Выполненная работа" : "Completed Task"}
                  style={{ padding: "9px 11px", borderRadius: "9px", border: "1px solid #e5e7eb" }}
                />
                <input
                  type="number"
                  min={0}
                  value={donePayout}
                  onChange={(e) => setDonePayout(e.target.value)}
                  placeholder={lang === "tk" ? "Gazanç ($)" : lang === "ru" ? "Сумма ($)" : "Amount ($)"}
                  style={{ padding: "9px 11px", borderRadius: "9px", border: "1px solid #e5e7eb" }}
                />
                <input
                  type="text"
                  value={doneNote}
                  onChange={(e) => setDoneNote(e.target.value)}
                  placeholder={lang === "tk" ? "Nähili ýerine ýetirildi" : lang === "ru" ? "Как выполнено" : "Delivery note"}
                  style={{ padding: "9px 11px", borderRadius: "9px", border: "1px solid #e5e7eb" }}
                />
                <button
                  type="submit"
                  style={{
                    padding: "9px 14px",
                    borderRadius: "9px",
                    border: "none",
                    background: "linear-gradient(135deg, #f59e0b, #b45309)",
                    color: "#ffffff",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {lang === "tk" ? "Işi goş" : lang === "ru" ? "Добавить" : "Add Work"}
                </button>
              </form>

              <div style={{ display: "grid", gap: "8px" }}>
                {currentProfile.completedWorks.map((w) => (
                  <div
                    key={w.id}
                    style={{
                      padding: "12px 14px",
                      borderRadius: "12px",
                      backgroundColor: "#fffbeb",
                      border: "1px solid #fde68a",
                    }}
                  >
                    <div style={{ fontWeight: 800, color: "#1c1917" }}>
                      {w.projectTitle} — <span style={{ color: "#b45309" }}>{w.clientName}</span>{" "}
                      {w.payoutAmount > 0 && <span>(+${w.payoutAmount})</span>}
                    </div>
                    <div style={{ fontSize: "13px", color: "#57534e", marginTop: "3px" }}>{w.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : activeTab === "messages" ? (
          /* IS UCIN HABARLASMAK BOLUMI */
          <section
            style={{
              marginTop: "24px",
              padding: "22px",
              borderRadius: "18px",
              backgroundColor: "#ffffff",
              border: "1.5px solid #f59e0b",
              display: "grid",
              gap: "14px",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 900, color: "#92400e" }}>
              {lang === "tk"
                ? "Iş üçin habarlaşmak (Messages)"
                : lang === "ru"
                  ? "Рабочие сообщения"
                  : "Work Direct Messages"}
            </h2>

            <form onSubmit={handleSendMessage} style={{ display: "grid", gap: "10px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px" }}>
                <input
                  type="text"
                  required
                  value={msgReceiver}
                  onChange={(e) => setMsgReceiver(e.target.value)}
                  placeholder={lang === "tk" ? "Kime (Kompaniýa ýa-da hünärmen)" : lang === "ru" ? "Кому" : "Recipient"}
                  style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                />
                <input
                  type="text"
                  value={msgJobTitle}
                  onChange={(e) => setMsgJobTitle(e.target.value)}
                  placeholder={lang === "tk" ? "Haýsy iş barada" : lang === "ru" ? "По какой задаче" : "Work topic"}
                  style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                />
              </div>
              <textarea
                rows={3}
                required
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder={
                  lang === "tk"
                    ? "Iş şertleri, möhleti ýa-da tabşyryk barada habar ýazyň..."
                    : lang === "ru"
                      ? "Напишите сообщение об условиях работы или задаче..."
                      : "Write a message about the role, timeline, or deliverables..."
                }
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "1px solid #e5e7eb",
                }}
              />
              <button
                type="submit"
                style={{
                  padding: "10px 18px",
                  borderRadius: "10px",
                  border: "none",
                  background: "linear-gradient(135deg, #f59e0b, #b45309)",
                  color: "#ffffff",
                  fontWeight: 700,
                  cursor: "pointer",
                  width: "fit-content",
                }}
              >
                {lang === "tk" ? "Habar ugrat" : lang === "ru" ? "Отправить" : "Send Message"}
              </button>
            </form>

            <div style={{ display: "grid", gap: "8px", marginTop: "6px" }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: "12px 14px",
                    borderRadius: "12px",
                    backgroundColor: "#fffbeb",
                    border: "1px solid #fde68a",
                  }}
                >
                  <div style={{ fontSize: "12.5px", fontWeight: 800, color: "#92400e" }}>
                    {m.senderName} → {m.receiverName} • {m.jobTitle} ({m.sentAt})
                  </div>
                  <div style={{ fontSize: "14px", color: "#1c1917", marginTop: "4px" }}>{m.text}</div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          /* IS BILDIRISLERI WE DOLANDYRYŞ */
          <>
            <section style={{ marginTop: "24px", marginBottom: "22px" }}>
              <h1 style={{ margin: "0 0 8px 0", fontSize: "32px", fontWeight: 900 }}>
                {t.heroTitle}
              </h1>
              <p style={{ margin: "0 0 16px 0", color: "#57534e", fontSize: "15px" }}>
                {t.heroSubtitle}
              </p>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "13px 16px",
                  borderRadius: "12px",
                  border: "1.5px solid #f59e0b",
                  backgroundColor: "#ffffff",
                  color: "#1c1917",
                  fontSize: "15px",
                  outline: "none",
                }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "10px",
                  marginTop: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {(
                    [
                      { key: "all", tk: "Ählisi", en: "All Roles", ru: "Все" },
                      { key: "saved", tk: "Halananlar", en: "Saved", ru: "Избранные" },
                      { key: "applied", tk: "Ýüz tutulanlar", en: "Applied", ru: "Откликнутые" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setSelectedFilter(tab.key)}
                      style={{
                        padding: "7px 14px",
                        borderRadius: "999px",
                        border: selectedFilter === tab.key ? "1px solid #b45309" : "1px solid #e7e5e4",
                        backgroundColor: selectedFilter === tab.key ? "#fef3c7" : "#ffffff",
                        color: selectedFilter === tab.key ? "#92400e" : "#44403c",
                        fontWeight: 700,
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      {tab[lang]}
                    </button>
                  ))}
                </div>

                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {(
                    [
                      { key: "all", tk: "Ähli ugur", en: "All Tracks", ru: "Все направления" },
                      { key: "frontend", tk: "Frontend", en: "Frontend", ru: "Frontend" },
                      { key: "backend", tk: "Backend", en: "Backend", ru: "Backend" },
                      { key: "remote", tk: "Global Remote", en: "Remote", ru: "Удалёнка" },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setSelectedCategory(cat.key)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "8px",
                        border: selectedCategory === cat.key ? "1px solid #d97706" : "1px solid #e7e5e4",
                        backgroundColor: selectedCategory === cat.key ? "#fffbeb" : "#ffffff",
                        color: selectedCategory === cat.key ? "#b45309" : "#57534e",
                        fontWeight: 600,
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      {cat[lang]}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Admin / Is beryan panel */}
            {currentUser.role === "admin" && (
              <section
                style={{
                  marginBottom: "26px",
                  padding: "22px",
                  borderRadius: "18px",
                  border: "1.5px solid #f59e0b",
                  backgroundColor: "#ffffff",
                  boxShadow: "0 14px 30px rgba(217, 119, 6, 0.12)",
                }}
              >
                <h2 style={{ margin: "0 0 14px 0", fontSize: "18px", color: "#b45309", fontWeight: 800 }}>
                  {t.adminBtn} —{" "}
                  {lang === "tk"
                    ? "Täze iş we maksadyny goş"
                    : lang === "ru"
                      ? "Добавить вакансию и цель задачи"
                      : "Add Role & Purpose"}
                </h2>
                <form
                  onSubmit={handleAddJob}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                    gap: "10px",
                  }}
                >
                  <input
                    type="text"
                    required
                    value={titleTk}
                    onChange={(e) => setTitleTk(e.target.value)}
                    placeholder={lang === "tk" ? "Wezipe / İş ady" : lang === "ru" ? "Название задачи/роли" : "Role / Task Title"}
                    style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                  />
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={lang === "tk" ? "Kompaniýa" : lang === "ru" ? "Компания" : "Company"}
                    style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                  />
                  <input
                    type="text"
                    value={purposeTk}
                    onChange={(e) => setPurposeTk(e.target.value)}
                    placeholder={
                      lang === "tk"
                        ? "Näme üçin şu iş edilýär (maksady)"
                        : lang === "ru"
                          ? "Зачем выполняется эта работа (цель)"
                          : "Why this work is done (purpose)"
                    }
                    style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as JobCategory)}
                    style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                  >
                    <option value="frontend">Frontend</option>
                    <option value="backend">Backend</option>
                    <option value="remote">Global Remote</option>
                    <option value="product">Product</option>
                  </select>
                  <input
                    type="text"
                    value={locationTk}
                    onChange={(e) => setLocationTk(e.target.value)}
                    placeholder={lang === "tk" ? "Ýerleşýän ýeri" : lang === "ru" ? "Локация" : "Location"}
                    style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                  />
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder={lang === "tk" ? "Töleg / Aýlyk" : lang === "ru" ? "Оплата / Зарплата" : "Pay / Salary"}
                    style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                  />
                  <input
                    type="text"
                    value={descriptionTk}
                    onChange={(e) => setDescriptionTk(e.target.value)}
                    placeholder={lang === "tk" ? "Doly düşündiriş (açyklama)" : lang === "ru" ? "Подробное описание" : "Full description"}
                    style={{ gridColumn: "1 / -1", padding: "10px 12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
                  />
                  <button
                    type="submit"
                    style={{
                      gridColumn: "1 / -1",
                      padding: "11px 16px",
                      borderRadius: "10px",
                      border: "none",
                      background: "linear-gradient(135deg, #f59e0b, #b45309)",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {lang === "tk" ? "Bildirişi goş" : lang === "ru" ? "Опубликовать" : "Publish Listing"}
                  </button>
                </form>

                {links.length > 0 && (
                  <div style={{ marginTop: "18px", paddingTop: "14px", borderTop: "1px solid #fde68a" }}>
                    <div style={{ fontSize: "13px", fontWeight: 800, color: "#92400e", marginBottom: "8px" }}>
                      {lang === "tk"
                        ? "Baglanyşykly ýüz tutmalar we hasaplaşyklar:"
                        : lang === "ru"
                          ? "Связанные отклики и начисления:"
                          : "Linked Applications & Records:"}
                    </div>
                    <div style={{ display: "grid", gap: "6px" }}>
                      {links.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            fontSize: "12.5px",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            backgroundColor: "#fffbeb",
                            border: "1px solid #fde68a",
                          }}
                        >
                          <strong>{item.applicantName}</strong> ({item.applicantCardLabel}) ↔{" "}
                          <strong>{item.employerName}</strong> •{" "}
                          <span style={{ color: "#b45309", fontWeight: 700 }}>{item.jobTitle}</span> •{" "}
                          <strong>+${item.payoutAmount}</strong> • <span>{item.createdAt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Is bildirislerinin sanawy */}
            <section style={{ display: "grid", gap: "14px" }}>
              {filteredJobs.map((job) => {
                const isSaved = savedIds.includes(job.id);
                const isApplied = appliedIds.includes(job.id);
                const isFollowingCompany = myFollowing.includes(job.company);

                return (
                  <article
                    key={job.id}
                    style={{
                      padding: "20px",
                      borderRadius: "16px",
                      border: "1px solid #fde68a",
                      backgroundColor: "#ffffff",
                      boxShadow: "0 10px 24px rgba(180, 83, 9, 0.08)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "12px",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: "inline-block",
                            marginBottom: "6px",
                            padding: "3px 10px",
                            borderRadius: "999px",
                            backgroundColor: "#fffbeb",
                            border: "1px solid #fcd34d",
                            color: "#b45309",
                            fontSize: "11.5px",
                            fontWeight: 700,
                          }}
                        >
                          {job.jobType[lang]}
                        </div>
                        <h3 style={{ margin: "0 0 6px 0", fontSize: "20px", fontWeight: 800 }}>
                          {job.title[lang]}
                        </h3>
                        <div style={{ fontSize: "14px", color: "#57534e" }}>
                          <strong style={{ color: "#292524" }}>{job.company}</strong> •{" "}
                          {job.location[lang]} •{" "}
                          <span style={{ color: "#b45309", fontWeight: 800 }}>{job.salary}</span>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={() => handleToggleFollow(job.company)}
                          style={{
                            padding: "7px 12px",
                            borderRadius: "8px",
                            border: "1px solid #d97706",
                            backgroundColor: isFollowingCompany ? "#fef3c7" : "#ffffff",
                            color: "#92400e",
                            cursor: "pointer",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          {isFollowingCompany
                            ? lang === "tk"
                              ? "Yzarlanýar ✓"
                              : lang === "ru"
                                ? "Подписаны ✓"
                                : "Following ✓"
                            : lang === "tk"
                              ? "Yzarla"
                              : lang === "ru"
                                ? "Подписаться"
                                : "Follow"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setMsgReceiver(job.company);
                            setMsgJobTitle(job.title[lang]);
                            setActiveTab("messages");
                          }}
                          style={{
                            padding: "7px 12px",
                            borderRadius: "8px",
                            border: "1px solid #f59e0b",
                            backgroundColor: "#fffbeb",
                            color: "#92400e",
                            cursor: "pointer",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          {lang === "tk" ? "Habar" : lang === "ru" ? "Написать" : "Message"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSave(job.id)}
                          style={{
                            padding: "7px 12px",
                            borderRadius: "8px",
                            border: "1px solid #f59e0b",
                            backgroundColor: isSaved ? "#fef3c7" : "#ffffff",
                            color: "#92400e",
                            cursor: "pointer",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          {isSaved
                            ? lang === "tk"
                              ? "Halanan ★"
                              : lang === "ru"
                                ? "В избранном ★"
                                : "Saved ★"
                            : lang === "tk"
                              ? "Halana"
                              : lang === "ru"
                                ? "Сохранить"
                                : "Save"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleApplyJob(job)}
                          disabled={isApplied}
                          style={{
                            padding: "7px 14px",
                            borderRadius: "8px",
                            border: "none",
                            background: isApplied
                              ? "#d6d3d1"
                              : "linear-gradient(135deg, #f59e0b, #b45309)",
                            color: isApplied ? "#57534e" : "#ffffff",
                            cursor: isApplied ? "default" : "pointer",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          {isApplied
                            ? lang === "tk"
                              ? "Ugradyldy ✓"
                              : lang === "ru"
                                ? "Отправлено ✓"
                                : "Applied ✓"
                            : lang === "tk"
                              ? "Ýüz tut"
                              : lang === "ru"
                                ? "Откликнуться"
                                : "Apply Now"}
                        </button>

                        {currentUser.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job.id)}
                            style={{
                              padding: "7px 11px",
                              borderRadius: "8px",
                              border: "1px solid #fca5a5",
                              backgroundColor: "#fef2f2",
                              color: "#b91c1c",
                              cursor: "pointer",
                              fontSize: "12px",
                              fontWeight: 700,
                            }}
                          >
                            {lang === "tk" ? "Poz" : lang === "ru" ? "Удалить" : "Delete"}
                          </button>
                        )}
                      </div>
                    </div>

                    <p style={{ margin: "12px 0 0 0", color: "#44403c", lineHeight: 1.55 }}>
                      {job.description[lang]}
                    </p>
                  </article>
                );
              })}
            </section>
          </>
        )}
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        canClose={Boolean(currentUser)}
        lang={lang}
        onClose={() => setIsAuthOpen(false)}
        onLogin={handleAuthenticatedUser}
      />
    </div>
  );
}

export default App;