import React, { useState } from "react";

export type Lang = "tk" | "en" | "ru";
export type AuthProvider = "email" | "google" | "github" | "linkedin";
export type CardType = "visa" | "mastercard" | "binance" | "unionpay" | "none";
export type UserRole = "seeker" | "employer" | "admin";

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

export interface AuthModalProps {
  isOpen: boolean;
  canClose?: boolean;
  lang: Lang;
  onClose: () => void;
  onLogin: (user: AuthUser) => void;
}

export function AuthModal({
  isOpen,
  canClose = true,
  lang,
  onClose,
  onLogin,
}: AuthModalProps) {
  const [name, setName] = useState("Alparslan Myradow");
  const [email, setEmail] = useState("pp2561291@gmail.com");
  const [role, setRole] = useState<UserRole>("seeker");
  const [provider, setProvider] = useState<AuthProvider>("email");
  const [cardType, setCardType] = useState<CardType>("visa");
  const [cardNumber, setCardNumber] = useState("4242");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || "Alparslan Myradow";
    const cleanEmail = email.trim() || "pp2561291@gmail.com";
    const cleanCard = cardNumber.trim();
    onLogin({
      name: cleanName,
      email: cleanEmail,
      role,
      provider,
      accountHandle: cleanName,
      cardType,
      cardNumber: cleanCard,
      hasActiveCard: cardType !== "none" && cleanCard.length > 0,
      verified: true,
    });
  };

  const titleText =
    lang === "tk" ? "Ulgama girmek" : lang === "ru" ? "Вход в систему" : "Sign In";
  const submitText =
    lang === "tk"
      ? "Tassykla we ulgama gir"
      : lang === "ru"
        ? "Подтвердить и войти"
        : "Confirm and Enter";

  return (
    <div style={{ display: "grid", gap: "12px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h3 style={{ margin: 0, color: "#78350f" }}>{titleText}</h3>
        {canClose && (
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: "4px 10px",
              borderRadius: "6px",
              border: "1px solid #d6d3d1",
              backgroundColor: "#ffffff",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px" }}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Doly adyňyz"
          required
          style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-poçta"
          required
          style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
        />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
          >
            <option value="seeker">Seeker</option>
            <option value="employer">Employer</option>
            <option value="admin">Admin</option>
          </select>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as AuthProvider)}
            style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
          >
            <option value="email">Email</option>
            <option value="google">Google</option>
            <option value="github">GitHub</option>
            <option value="linkedin">LinkedIn</option>
          </select>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <select
            value={cardType}
            onChange={(e) => setCardType(e.target.value as CardType)}
            style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
          >
            <option value="visa">VISA</option>
            <option value="mastercard">MASTERCARD</option>
            <option value="binance">BINANCE</option>
            <option value="unionpay">UNIONPAY</option>
            <option value="none">NO CARD</option>
          </select>
          <input
            type="text"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            placeholder="Kart belgisi (4242)"
            style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #d6d3d1" }}
          />
        </div>
        <button
          type="submit"
          style={{
            padding: "10px 16px",
            borderRadius: "8px",
            border: "none",
            background: "linear-gradient(135deg, #f59e0b, #b45309)",
            color: "#ffffff",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {submitText}
        </button>
      </form>
    </div>
  );
}

export default AuthModal;