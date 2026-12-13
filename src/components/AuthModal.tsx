import { useState } from "react";
import type { FormEvent } from "react";
import type { Lang } from "../i18n/translations";

export type UserRole = "user" | "admin";
export type AuthProvider = "email" | "google" | "github" | "linkedin";
export type CardType = "visa" | "mastercard" | "binance" | "unionpay" | "none";

export interface AuthUser {
  name: string;
  email: string;
  role: UserRole;
  provider: AuthProvider;
  accountHandle: string;
  cardType: CardType;
  cardNumber: string;
  hasActiveCard: boolean;
  verified: boolean;
}

interface AuthModalProps {
  isOpen: boolean;
  canClose: boolean;
  lang: Lang;
  onClose: () => void;
  onLogin: (user: AuthUser) => void;
}

const modalLabels: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    selectProvider: string;
    handleLabel: Record<AuthProvider, string>;
    handlePlaceholder: Record<AuthProvider, string>;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    roleLabel: string;
    userRole: string;
    adminRole: string;
    cardSectionTitle: string;
    cardTypes: Record<CardType, string>;
    cardInputLabel: Record<CardType, string>;
    cardInputPlaceholder: Record<CardType, string>;
    verifyBtn: string;
    errorMissingFields: string;
    errorInvalidCard: string;
    closeBtn: string;
  }
> = {
  tk: {
    title: "Hasaby we karty baglaň",
    subtitle: "Giriş etmän hiç kim girip bilmez. Kartyňyzy saýlaň (pul mukdary hiç kime görkezilmeýär).",
    selectProvider: "Hasap baglanyşygy",
    handleLabel: {
      google: "Google e-poçta ýa-da ID",
      github: "GitHub ulanyjy ady (@username)",
      linkedin: "LinkedIn profil salgysy ýa-da ady",
      email: "Şahsy e-poçta",
    },
    handlePlaceholder: {
      google: "mysal: adyňyz@gmail.com",
      github: "mysal: alpy2010",
      linkedin: "mysal: linkedin.com/in/adyňyz",
      email: "mysal: name@domain.com",
    },
    nameLabel: "Doly adyňyz",
    namePlaceholder: "Hakyky adyňyzy ýazyň",
    emailLabel: "E-poçta salgysy",
    emailPlaceholder: "hasap@example.com",
    roleLabel: "Hasap roly",
    userRole: "Iş gözleýän ulanyjy",
    adminRole: "Iş berýän / Admin",
    cardSectionTitle: "Kart we Gapjyk görnüşi (Visa / Mastercard / Binance / Beýleki)",
    cardTypes: {
      visa: "Visa Card",
      mastercard: "Mastercard",
      binance: "Binance Card / Pay",
      unionpay: "UnionPay / Başga kart",
      none: "Kartym ýok (Pully kart ýok)",
    },
    cardInputLabel: {
      visa: "Visa kart belgisiniň soňky 4-16 sany",
      mastercard: "Mastercard kart belgisiniň soňky 4-16 sany",
      binance: "Binance Pay ID ýa-da Binance kart belgisi",
      unionpay: "Kart belgisiniň soňky 4-16 sany",
      none: "Kart ýok — diňe gözleg we profil görnüşi açylar",
    },
    cardInputPlaceholder: {
      visa: "mysal: 4532 •••• •••• 8821",
      mastercard: "mysal: 5412 •••• •••• 3910",
      binance: "mysal: BNB-10492837 ýa-da kart belgisi",
      unionpay: "mysal: 6221 •••• •••• 7740",
      none: "Kart saýlanmady",
    },
    verifyBtn: "Tassykla we ulgama gir",
    errorMissingFields: "Adyňyzy, e-poçtaňyzy we hasap baglanyşygyny doly ýazyň!",
    errorInvalidCard: "Saýlanan kart üçin dogry kart belgisini ýa-da Binance ID-ni giriziň (ýa-da 'Kartym ýok' saýlaň).",
    closeBtn: "Ýap",
  },
  en: {
    title: "Link Account & Card",
    subtitle: "No entry without login. Choose your card type (balances are never exposed publicly).",
    selectProvider: "Account Provider",
    handleLabel: {
      google: "Google Email or ID",
      github: "GitHub Username (@handle)",
      linkedin: "LinkedIn Profile URL or Name",
      email: "Direct Email Address",
    },
    handlePlaceholder: {
      google: "e.g. yourname@gmail.com",
      github: "e.g. alpy2010",
      linkedin: "e.g. linkedin.com/in/yourname",
      email: "e.g. name@company.com",
    },
    nameLabel: "Full Name",
    namePlaceholder: "Enter your full name",
    emailLabel: "Email Address",
    emailPlaceholder: "account@example.com",
    roleLabel: "Account Role",
    userRole: "Job Seeker",
    adminRole: "Employer / Admin",
    cardSectionTitle: "Card & Wallet Type (Visa / Mastercard / Binance / Other)",
    cardTypes: {
      visa: "Visa Card",
      mastercard: "Mastercard",
      binance: "Binance Card / Pay",
      unionpay: "UnionPay / Other Card",
      none: "No Card (No funded card)",
    },
    cardInputLabel: {
      visa: "Visa card digits (last 4 to 16 digits)",
      mastercard: "Mastercard digits (last 4 to 16 digits)",
      binance: "Binance Pay ID or Binance card number",
      unionpay: "Card digits (last 4 to 16 digits)",
      none: "No card selected — limited read/browse mode",
    },
    cardInputPlaceholder: {
      visa: "e.g. 4532 •••• •••• 8821",
      mastercard: "e.g. 5412 •••• •••• 3910",
      binance: "e.g. BNB-10492837 or card digits",
      unionpay: "e.g. 6221 •••• •••• 7740",
      none: "No card",
    },
    verifyBtn: "Verify & Enter Platform",
    errorMissingFields: "Please enter your name, email, and account identifier.",
    errorInvalidCard: "Enter a valid card number or Binance ID (at least 4 characters), or select 'No Card'.",
    closeBtn: "Close",
  },
  ru: {
    title: "Привяжите аккаунт и карту",
    subtitle: "Вход без авторизации закрыт. Выберите карту (суммы средств никому не раскрываются).",
    selectProvider: "Провайдер аккаунта",
    handleLabel: {
      google: "Email или ID Google",
      github: "Имя пользователя GitHub (@username)",
      linkedin: "Ссылка или имя профиля LinkedIn",
      email: "Электронная почта",
    },
    handlePlaceholder: {
      google: "например: yourname@gmail.com",
      github: "например: alpy2010",
      linkedin: "например: linkedin.com/in/username",
      email: "например: name@company.com",
    },
    nameLabel: "Полное имя",
    namePlaceholder: "Введите ваше имя",
    emailLabel: "Электронная почта",
    emailPlaceholder: "account@example.com",
    roleLabel: "Роль аккаунта",
    userRole: "Соискатель",
    adminRole: "Работодатель / Админ",
    cardSectionTitle: "Тип карты / кошелька (Visa / Mastercard / Binance / Другая)",
    cardTypes: {
      visa: "Visa Card",
      mastercard: "Mastercard",
      binance: "Binance Card / Pay",
      unionpay: "UnionPay / Другая карта",
      none: "Нет карты (Карты нет)",
    },
    cardInputLabel: {
      visa: "Номер карты Visa (от 4 до 16 цифр)",
      mastercard: "Номер карты Mastercard (от 4 до 16 цифр)",
      binance: "Binance Pay ID или номер карты Binance",
      unionpay: "Номер карты (от 4 до 16 цифр)",
      none: "Карта не выбрана — доступ только к просмотру",
    },
    cardInputPlaceholder: {
      visa: "например: 4532 •••• •••• 8821",
      mastercard: "например: 5412 •••• •••• 3910",
      binance: "например: BNB-10492837 или номер карты",
      unionpay: "например: 6221 •••• •••• 7740",
      none: "Без карты",
    },
    verifyBtn: "Подтвердить и войти",
    errorMissingFields: "Заполните имя, email и данные аккаунта.",
    errorInvalidCard: "Введите корректный номер карты или Binance ID (минимум 4 символа) либо выберите «Нет карты».",
    closeBtn: "Закрыть",
  },
};

function GoogleMiniIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.8 5 12 5z"
      />
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.7-2.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 24 12 24z"
      />
    </svg>
  );
}

function GithubMiniIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#111827" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 2.9-.39c.98 0 1.97.13 2.9.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

function LinkedinMiniIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17.34V10.67H6.12V17.34H8.34ZM7.23 9.76C8 9.76 8.47 9.25 8.47 8.61C8.46 7.96 8 7.47 7.25 7.47C6.5 7.47 6 7.96 6 8.61C6 9.25 6.48 9.76 7.21 9.76H7.23ZM18 17.34V13.56C18 11.53 16.92 10.59 15.48 10.59C14.32 10.59 13.8 11.23 13.51 11.68V10.67H11.29C11.32 11.15 11.29 17.34 11.29 17.34H13.51V13.62C13.51 13.42 13.53 13.22 13.59 13.08C13.75 12.68 14.11 12.27 14.72 12.27C15.51 12.27 15.83 12.87 15.83 13.75V17.34H18Z" />
    </svg>
  );
}

function CardMiniLogo({ type }: { type: CardType }) {
  if (type === "visa") {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "30px",
          height: "20px",
          borderRadius: "5px",
          background: "linear-gradient(135deg, #1d4ed8, #1e3a8a)",
          color: "#ffffff",
          fontSize: "9px",
          fontWeight: 900,
          letterSpacing: "0.04em",
          flexShrink: 0,
        }}
      >
        VISA
      </span>
    );
  }

  if (type === "mastercard") {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "30px",
          height: "20px",
          borderRadius: "5px",
          backgroundColor: "#1c1917",
          flexShrink: 0,
        }}
      >
        <svg width="20" height="14" viewBox="0 0 24 16" aria-hidden="true">
          <circle cx="9" cy="8" r="6" fill="#EB001B" />
          <circle cx="15" cy="8" r="6" fill="#F79E1B" fillOpacity="0.9" />
        </svg>
      </span>
    );
  }

  if (type === "binance") {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "30px",
          height: "20px",
          borderRadius: "5px",
          backgroundColor: "#181a20",
          flexShrink: 0,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#F3BA2F" aria-hidden="true">
          <path d="M12 2L7.5 6.5L9.2 8.2L12 5.4L14.8 8.2L16.5 6.5L12 2ZM4.8 9.2L3.1 10.9L4.8 12.6L6.5 10.9L4.8 9.2ZM12 9.2L9.2 12L12 14.8L14.8 12L12 9.2ZM19.2 9.2L17.5 10.9L19.2 12.6L20.9 10.9L19.2 9.2ZM14.8 15.8L12 18.6L9.2 15.8L7.5 17.5L12 22L16.5 17.5L14.8 15.8Z" />
        </svg>
      </span>
    );
  }

  if (type === "unionpay") {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "30px",
          height: "20px",
          borderRadius: "5px",
          background: "linear-gradient(135deg, #dc2626 0%, #0284c7 55%, #0d9488 100%)",
          color: "#ffffff",
          fontSize: "8.5px",
          fontWeight: 900,
          flexShrink: 0,
        }}
      >
        UP
      </span>
    );
  }

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "30px",
        height: "20px",
        borderRadius: "5px",
        backgroundColor: "#fef3c7",
        border: "1px solid #f59e0b",
        color: "#92400e",
        flexShrink: 0,
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="3" y1="21" x2="21" y2="3" />
      </svg>
    </span>
  );
}

export function AuthModal({ isOpen, canClose, lang, onClose, onLogin }: AuthModalProps) {
  const [provider, setProvider] = useState<AuthProvider>("google");
  const [accountHandle, setAccountHandle] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [cardType, setCardType] = useState<CardType>("visa");
  const [cardNumber, setCardNumber] = useState("");
  const [errorText, setErrorText] = useState<string | null>(null);

  if (!isOpen) return null;

  const t = modalLabels[lang];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !accountHandle.trim()) {
      setErrorText(t.errorMissingFields);
      return;
    }

    const cleanedCard = cardNumber.replace(/\s+/g, "").trim();
    const hasCard = cardType !== "none";

    if (hasCard && cleanedCard.length < 4) {
      setErrorText(t.errorInvalidCard);
      return;
    }

    setErrorText(null);
    onLogin({
      name: name.trim(),
      email: email.trim(),
      role,
      provider,
      accountHandle: accountHandle.trim(),
      cardType,
      cardNumber: hasCard ? cleanedCard : "",
      hasActiveCard: hasCard,
      verified: true,
    });

    setAccountHandle("");
    setName("");
    setEmail("");
    setCardNumber("");
    setRole("user");
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(24, 18, 8, 0.72)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 70,
        overflowY: "auto",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "490px",
          background: "linear-gradient(180deg, #ffffff 0%, #fffdf7 100%)",
          color: "#1c1917",
          border: "1.5px solid #f59e0b",
          borderRadius: "22px",
          padding: "22px",
          boxShadow: "0 26px 65px rgba(146, 64, 14, 0.35)",
          maxHeight: "92vh",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "4px 10px",
            borderRadius: "999px",
            backgroundColor: "#fef3c7",
            color: "#92400e",
            fontSize: "11px",
            fontWeight: 800,
            marginBottom: "8px",
            border: "1px solid #fcd34d",
          }}
        >
          PRIVATE WALLET • NO BALANCE EXPOSURE
        </div>

        <h2 style={{ margin: "0 0 5px 0", fontSize: "20px", fontWeight: 900 }}>
          {t.title}
        </h2>
        <p style={{ margin: "0 0 14px 0", fontSize: "12.5px", color: "#57534e", lineHeight: 1.4 }}>
          {t.subtitle}
        </p>

        {/* Hasap ulgamy */}
        <div style={{ marginBottom: "12px" }}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: "#78350f", marginBottom: "6px" }}>
            {t.selectProvider}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
            {(
              [
                { id: "google", label: "Google", icon: <GoogleMiniIcon /> },
                { id: "github", label: "GitHub", icon: <GithubMiniIcon /> },
                { id: "linkedin", label: "LinkedIn", icon: <LinkedinMiniIcon /> },
              ] as const
            ).map((item) => {
              const active = provider === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setProvider(item.id);
                    setErrorText(null);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "8px",
                    borderRadius: "10px",
                    border: active ? "1.5px solid #b45309" : "1px solid #e7e5e4",
                    backgroundColor: active ? "#fef3c7" : "#ffffff",
                    color: "#1c1917",
                    fontWeight: 700,
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "10px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "4px",
                fontSize: "12px",
                fontWeight: 700,
                color: "#78350f",
              }}
            >
              {t.handleLabel[provider]}
            </label>
            <input
              type="text"
              required
              value={accountHandle}
              onChange={(e) => setAccountHandle(e.target.value)}
              placeholder={t.handlePlaceholder[provider]}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "9px 12px",
                borderRadius: "10px",
                border: "1px solid #fcd34d",
                backgroundColor: "#fffbeb",
                color: "#1c1917",
              }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "10px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "4px", fontSize: "12px", fontWeight: 700 }}>
                {t.nameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.namePlaceholder}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "9px 11px",
                  borderRadius: "10px",
                  border: "1px solid #e5e7eb",
                  backgroundColor: "#ffffff",
                  color: "#1c1917",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "4px", fontSize: "12px", fontWeight: 700 }}>
                {t.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "9px 11px",
                  borderRadius: "10px",
                  border: "1px solid #e5e7eb",
                  backgroundColor: "#ffffff",
                  color: "#1c1917",
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "12px", fontWeight: 700 }}>
              {t.roleLabel}
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "9px 11px",
                borderRadius: "10px",
                border: "1px solid #e5e7eb",
                backgroundColor: "#fffdf8",
                color: "#1c1917",
                fontWeight: 600,
              }}
            >
              <option value="user">{t.userRole}</option>
              <option value="admin">{t.adminRole}</option>
            </select>
          </div>

          {/* Visa, Mastercard, Binance, UnionPay we Kartym yok stilni logolar bilen */}
          <div
            style={{
              marginBottom: "14px",
              padding: "12px",
              borderRadius: "14px",
              backgroundColor: "#fffbeb",
              border: "1px solid #fcd34d",
            }}
          >
            <div style={{ fontSize: "12px", fontWeight: 800, color: "#92400e", marginBottom: "8px" }}>
              {t.cardSectionTitle}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "7px", marginBottom: "9px" }}>
              {(["visa", "mastercard", "binance", "unionpay", "none"] as CardType[]).map((ct) => {
                const selected = cardType === ct;
                return (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => {
                      setCardType(ct);
                      setErrorText(null);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px 10px",
                      borderRadius: "10px",
                      border: selected ? "1.5px solid #b45309" : "1px solid #e7e5e4",
                      backgroundColor: selected ? "#fef3c7" : "#ffffff",
                      color: selected ? "#92400e" : "#292524",
                      fontWeight: 700,
                      fontSize: "11.5px",
                      cursor: "pointer",
                      textAlign: "left",
                      gridColumn: ct === "none" ? "1 / -1" : undefined,
                      boxShadow: selected ? "0 3px 10px rgba(217, 119, 6, 0.14)" : "none",
                    }}
                  >
                    <CardMiniLogo type={ct} />
                    <span>{t.cardTypes[ct]}</span>
                  </button>
                );
              })}
            </div>

            <label style={{ display: "block", marginBottom: "4px", fontSize: "11.5px", fontWeight: 700, color: "#78350f" }}>
              {t.cardInputLabel[cardType]}
            </label>
            <input
              type="text"
              disabled={cardType === "none"}
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder={t.cardInputPlaceholder[cardType]}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "8px 11px",
                borderRadius: "9px",
                border: "1px solid #fcd34d",
                backgroundColor: cardType === "none" ? "#f5f5f4" : "#ffffff",
                color: "#1c1917",
              }}
            />
          </div>

          {errorText && (
            <div
              style={{
                marginBottom: "10px",
                padding: "8px 12px",
                borderRadius: "8px",
                backgroundColor: "#fef2f2",
                border: "1px solid #fca5a5",
                color: "#b91c1c",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              {errorText}
            </div>
          )}

          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
            {canClose && (
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1px solid #d6d3d1",
                  backgroundColor: "#ffffff",
                  color: "#57534e",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {t.closeBtn}
              </button>
            )}
            <button
              type="submit"
              style={{
                flex: 1,
                padding: "11px 16px",
                borderRadius: "10px",
                border: "none",
                background: "linear-gradient(135deg, #f59e0b, #b45309)",
                color: "#ffffff",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {t.verifyBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}