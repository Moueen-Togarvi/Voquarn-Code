export type NavItem = {
  href: string;
  label: string;
};

export type SubService = {
  id: string;
  name: string;
  description: string;
  pricePkr: number;
  priceUsdt: number;
  priceUsd?: number;
  features: string[];
};

export type Service = {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  subServices?: SubService[];
};

export type PortfolioItem = {
  slug: string;
  title: string;
  category: "Web Development" | "App Development" | "Game Development" | "AI Solutions" | "Graphic Design" | "Ecommerce" | "Motion Graphics";
  summary: string;
  outcome: string;
  stack: string[];
  liveUrl: string;
  imageUrl: string;
  videoUrl?: string;
  uploadDate?: string;
  duration?: string;
};

export type TeamMember = {
  name: string;
  role: string;
  bio: string;
  linkedinUrl?: string | null;
  email?: string | null;
  facebookUrl?: string | null;
};

export type Stat = {
  label: string;
  value: number;
  suffix?: string;
};

export type ClientLogo = {
  name: string;
  logoUrl: string;
};

export type Testimonial = {
  name: string;
  company: string;
  review: string;
  /** Short passage quoted from the review, shown on the homepage card. */
  excerpt?: string;
  stars: number;
  mediaUrl?: string | null;
  mediaType?: "image" | "video" | null;
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  modifiedAt?: string;
  readTime: string;
  /** Deliberately written in-depth post; see BlogIndexEntry.cornerstone. */
  cornerstone?: boolean;
  studioByline?: boolean;
  seoKeywords?: string[];
  sections: string[];
  content?: Record<string, unknown>[] | null;
  coverImage?: string | null;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type JobOpening = {
  datePosted?: string;
  id: number;
  title: string;
  department: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  tags: string[];
};

export const site = {
  name: "Voquarn Code",
  location: "Bahawalnagar, Punjab, Pakistan",
  email: "hello@voquarn.com",
  phone: "+92 324 1940988",
  whatsapp: "923241940988",
  logoPath: "/voquarn-mark.png",
  iconPath: "/voquarn-mark.png",
  socials: {
    linkedin: "https://www.linkedin.com/company/voquarn-code",
    instagram: "https://www.instagram.com/voquarncode",
    facebook: "https://www.facebook.com/voquarncode",
    tiktok: "https://www.tiktok.com/@voquarn_code",
    pinterest: "https://www.pinterest.com/voquarn/",
    youtube: "https://www.youtube.com/@Voquarn",
  },
  description:
    "Voquarn Code builds websites, apps, games, SaaS products, and motion graphics videos for businesses that want sharp execution and clear outcomes.",
};

export const navItems: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/team", label: "Teams" },
  { href: "/blog", label: "Blog" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

export const values = [
  "Clarity before complexity",
  "Fast feedback loops",
  "Design that supports decisions",
  "Systems that can scale with the business",
];
