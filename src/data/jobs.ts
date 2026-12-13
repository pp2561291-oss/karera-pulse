import type { Lang } from "../i18n/translations";

export type JobCategory = "frontend" | "backend" | "remote" | "product";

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

export const initialJobs: JobItem[] = [
  {
    id: "1",
    category: "frontend",
    jobType: {
      tk: "Doly iş güni • Uzakdan",
      en: "Full-time • Remote",
      ru: "Полный день • Удалённо",
    },
    title: {
      tk: "Senior Frontend Developer (React / TypeScript)",
      en: "Senior Frontend Developer (React / TypeScript)",
      ru: "Senior Frontend-разработчик (React / TypeScript)",
    },
    company: "Karera Pulse Global",
    location: {
      tk: "Aşgabat / Global Remote",
      en: "Ashgabat / Global Remote",
      ru: "Ашхабад / Удалённо",
    },
    salary: "$2,200 - $3,400",
    description: {
      tk: "Ýokary tizlikli web interfeýsleri, köp dilli ulgamlar we döwrebap ulanyjy panellerini döretmek.",
      en: "Building high-speed web interfaces, multilingual systems, and modern user panels.",
      ru: "Создание быстрых веб-интерфейсов, мультиязычных систем и современных панелей.",
    },
  },
  {
    id: "2",
    category: "backend",
    jobType: {
      tk: "Gibrid • Doly iş güni",
      en: "Hybrid • Full-time",
      ru: "Гибрид • Полный день",
    },
    title: {
      tk: "Backend & API Inženeri (Node.js / PostgreSQL)",
      en: "Backend & API Engineer (Node.js / PostgreSQL)",
      ru: "Backend и API инженер (Node.js / PostgreSQL)",
    },
    company: "Baza Cloud Systems",
    location: {
      tk: "Mary / Gibrid",
      en: "Mary / Hybrid",
      ru: "Мары / Гибрид",
    },
    salary: "$2,000 - $3,100",
    description: {
      tk: "Maglumat bazalarynyň arhitekturasyny gurmak, REST/GraphQL API hyzmatlaryny we serwer howpsuzlygyny üpjün etmek.",
      en: "Designing database architecture, API services, and backend security for scale.",
      ru: "Проектирование баз данных, API-сервисов и надёжной серверной логики.",
    },
  },
  {
    id: "3",
    category: "remote",
    jobType: {
      tk: "Halkara • Uzakdan",
      en: "International • Remote",
      ru: "Международный • Удалённо",
    },
    title: {
      tk: "Full-Stack Inžener (TypeScript / React / Cloud)",
      en: "Full-Stack Engineer (TypeScript / React / Cloud)",
      ru: "Full-Stack разработчик (TypeScript / React / Cloud)",
    },
    company: "AltunTech International",
    location: {
      tk: "Dünýä boýunça (Remote)",
      en: "Worldwide (Remote)",
      ru: "По всему миру (Удалённо)",
    },
    salary: "$2,800 - $4,500",
    description: {
      tk: "Halkara müşderiler üçin platformalary ösdürmek, awtomatlaşdyrylan testler we bulut ýerleşdirmeleri.",
      en: "Developing global products, automated workflows, and cloud deployments.",
      ru: "Разработка международных продуктов, автоматизация процессов и облачный деплой.",
    },
  },
];