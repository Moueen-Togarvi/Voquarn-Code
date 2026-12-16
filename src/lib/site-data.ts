export type NavItem = {
  href: string;
  label: string;
};

export type SubService = {
  id: string;
  name: string;
  description: string;
  pricePkr: number;
  priceUsd: number;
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
  category: "Web Development" | "App Development" | "Game Development" | "AI Solutions" | "Graphic Design" | "Ecommerce";
  summary: string;
  outcome: string;
  stack: string[];
  liveUrl: string;
  imageUrl: string;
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

export type ClientCategory = {
  label: string;
};

export type Testimonial = {
  name: string;
  company: string;
  review: string;
  stars: number;
  mediaUrl?: string | null;
  mediaType?: "image" | "video" | null;
};

export type PricingPlan = {
  name: string;
  description: string;
  pricePkr: number;
  priceUsd: number;
  featured?: boolean;
  features: string[];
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
  },
  description:
    "Voquarn Code designs growth-ready websites, apps, games, and AI workflows for businesses that want sharp execution and clear outcomes.",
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

export const services: Service[] = [
  {
    id: "web-dev",
    title: "Web Development",
    description:
      "Beautiful, fast websites that help your business get more clients, phone calls, and sales.",
    deliverables: ["Custom Websites", "Simple landing pages", "Fast page loading", "Online store systems"],
    subServices: [
      {
        id: "basic-web",
        name: "Basic Website",
        description: "A clean, modern page to display your work, location, and phone number. Perfect for shops, doctors, or individuals.",
        pricePkr: 10000,
        priceUsd: 35,
        features: ["Up to 5 Pages", "Simple animations", "Works perfectly on mobile phones", "Direct WhatsApp contact link", "Free website setup help"],
      },
      {
        id: "tools-web",
        name: "Tools Website",
        description: "A website designed to show listings (like properties, cars, or jobs) or calculate prices automatically.",
        pricePkr: 20000,
        priceUsd: 70,
        features: ["Automatic price calculation", "Easy search & filter tools", "Simple input fields", "Extremely fast and reliable", "Easy to find on Google"],
      },
      {
        id: "ecommerce-web",
        name: "E-commerce Website",
        description: "A complete online shop where customers can view products, add them to a cart, and pay directly online.",
        pricePkr: 30000,
        priceUsd: 105,
        features: ["Accept cards & bank transfers", "Add unlimited products easily", "Shopping cart & checkout pages", "Order alerts on email/SMS", "Simple shop owner dashboard"],
      },
      {
        id: "saas-web",
        name: "SaaS Website",
        description: "A high-end marketing website designed specifically to showcase and sell software or mobile applications.",
        pricePkr: 40000,
        priceUsd: 140,
        features: ["Modern layout grid style", "Clear monthly pricing tables", "Customer sign-up forms", "Direct payments setup", "Visitor traffic reports"],
      },
      {
        id: "ai-web",
        name: "AI Website",
        description: "A website with a built-in smart assistant or chatbot that answers customer questions automatically.",
        pricePkr: 50000,
        priceUsd: 175,
        features: ["Smart chatbot included", "Answers questions 24/7", "Search products by description", "Super fast response time", "Saves staff time on support"],
      },
    ],
  },
  {
    id: "app-dev",
    title: "App Development",
    description:
      "Mobile phone apps built for iPhone and Android devices that your customers can download from app stores.",
    deliverables: ["Android & iPhone Apps", "App Store Publishing", "Push notifications", "Phone feature integration"],
    subServices: [
      {
        id: "custom-mobile",
        name: "Custom Mobile App",
        description: "An app built to run smoothly on both Android and iPhone devices, utilizing mobile phone features.",
        pricePkr: 50000,
        priceUsd: 175,
        features: ["Works on Android & iPhone", "Publishes to Play Store & App Store", "Sends pop-up notifications", "Uses phone camera or GPS", "Works even without internet"],
      },
      {
        id: "saas-app",
        name: "SaaS App",
        description: "A web-based software platform where users can log in, manage data, and pay monthly subscriptions.",
        pricePkr: 60000,
        priceUsd: 215,
        features: ["Secure login for users", "Monthly subscription payments", "Main control board for admins", "Share access with team members", "Strong database backup system"],
      },
      {
        id: "ai-app",
        name: "AI Apps",
        description: "A mobile application with smart features like voice assistance, automatic tasks, and smart filters.",
        pricePkr: 65000,
        priceUsd: 230,
        features: ["Built-in voice helper", "Automates boring daily tasks", "Creates text or pictures", "Highly secure data lock", "Scales as you get more users"],
      },
    ],
  },
  {
    id: "saas-apps",
    title: "SaaS Applications",
    description:
      "Custom web applications where your users can sign up, create profiles, and pay for services monthly.",
    deliverables: ["Software architecture", "Monthly subscription billing", "Client portals", "Secure user databases"],
    subServices: [
      {
        id: "mvp-saas",
        name: "MVP SaaS Build",
        description: "A basic, working version of your software to test your business idea with real users quickly.",
        pricePkr: 70000,
        priceUsd: 250,
        features: ["Core features only", "User login & sign up", "Simple bank/card payments", "Basic control dashboard", "Ready in 4 weeks"],
      },
      {
        id: "full-saas",
        name: "Scale-Ready SaaS",
        description: "A complete, heavy-duty software system built for thousands of customers without slowing down.",
        pricePkr: 80000,
        priceUsd: 285,
        features: ["Advanced billing options", "Team member account invites", "Connects to other software tools", "Detailed sales & usage charts", "Highest level security shields"],
      },
    ],
  },
  {
    id: "crm-systems",
    title: "CRM & Management Systems",
    description:
      "Complete management software for schools, colleges, hospitals, clinics, farms, and any business — PKR 2,000/month, and a working demo within 4 hours.",
    deliverables: ["Custom CRM", "Role-based dashboards", "Monthly or one-time plans", "Live demo in 4 hours"],
    subServices: [
      {
        id: "school-management",
        name: "School Management System",
        description: "One system for students, teachers, attendance, exams, and fee collection — no more registers.",
        pricePkr: 2000,
        priceUsd: 7,
        features: ["Student & teacher records", "Attendance and exam results", "Fee challans and receipts", "Parent SMS/WhatsApp alerts", "Working demo in 4 hours"],
      },
      {
        id: "college-management",
        name: "College Management System",
        description: "Built for colleges and universities: admissions, semesters, faculty timetables, and fee tracking.",
        pricePkr: 2000,
        priceUsd: 7,
        features: ["Admissions and enrollment", "Semester & course management", "Fee and scholarship tracking", "Faculty and timetable planner", "Working demo in 4 hours"],
      },
      {
        id: "hospital-management",
        name: "Hospital Management System",
        description: "Runs the whole hospital: patient files, doctor duties, wards, pharmacy, lab, and billing.",
        pricePkr: 2000,
        priceUsd: 7,
        features: ["Patient records and history", "Doctor and ward scheduling", "Pharmacy and lab billing", "Admission and discharge flow", "Working demo in 4 hours"],
      },
      {
        id: "clinic-management",
        name: "Clinic Management System",
        description: "Light and fast system for a single clinic — appointments, visit history, and printed prescriptions.",
        pricePkr: 2000,
        priceUsd: 7,
        features: ["Appointment booking", "Patient visit history", "Prescription printing", "Daily income reports", "Working demo in 4 hours"],
      },
      {
        id: "farm-management",
        name: "Farm Management System",
        description: "Track crops, livestock, feed, stock, labour wages, and see exactly where the profit goes.",
        pricePkr: 2000,
        priceUsd: 7,
        features: ["Crop and livestock records", "Feed, stock and expense logs", "Worker attendance & wages", "Yield and profit reports", "Working demo in 4 hours"],
      },
      {
        id: "business-crm",
        name: "Business CRM & Custom System",
        description: "A CRM shaped around your own business — leads, customers, invoices, staff roles, and reports.",
        pricePkr: 2000,
        priceUsd: 7,
        features: ["Leads and deal pipeline", "Customer profiles and notes", "Invoices and payment tracking", "Staff roles and permissions", "Working demo in 4 hours"],
      },
    ],
  },
];

export const portfolioItems: PortfolioItem[] = [
  {
    slug: "atlas-health",
    title: "Atlas Health Booking Platform",
    category: "Web Development",
    summary: "A healthcare booking experience with service discovery, trust-building content, and appointment capture.",
    outcome: "32% increase in completed bookings within eight weeks of launch.",
    stack: ["Next.js", "Tailwind CSS", "Forms"],
    liveUrl: "https://example.com/atlas-health",
    imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=85&w=1200",
  },
  {
    slug: "routewise-field-app",
    title: "RouteWise Field App",
    category: "App Development",
    summary: "A field operations app for scheduling technicians, tracking updates, and reducing dispatch confusion.",
    outcome: "Cut missed service windows by 41% for a regional operations team.",
    stack: ["TypeScript", "App flows", "Dashboards"],
    liveUrl: "https://example.com/routewise",
    imageUrl: "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&q=85&w=1200",
  },
  {
    slug: "umbra",
    title: "Umbra",
    category: "Game Development",
    summary: "A wordless, atmospheric silhouette platformer: a boy runs from home into the night and must find his way back across 40 short chapters.",
    outcome: "Released free on itch.io as an HTML5 game, playable in the browser.",
    stack: ["HTML5", "2D platformer", "itch.io"],
    liveUrl: "https://voquarn.itch.io/umbra",
    imageUrl: "/uploads/umbra-trailer.png",
  },
  {
    slug: "signaldesk-ai",
    title: "SignalDesk AI Assistant",
    category: "AI Solutions",
    summary: "An internal AI assistant that summarized support issues and routed them to the right teams.",
    outcome: "Saved support managers roughly 11 hours per week in triage time.",
    stack: ["Automation", "Prompt design", "Internal tooling"],
    liveUrl: "https://example.com/signaldesk-ai",
    imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=85&w=1200",
  },
  {
    slug: "saffron-brand-kit",
    title: "Saffron Brand Kit",
    category: "Graphic Design",
    summary: "A full visual refresh for a premium catering brand rolling out a new online presence.",
    outcome: "Improved proposal close rate with a more cohesive pitch and digital presentation.",
    stack: ["Identity", "Marketing assets", "Web visuals"],
    liveUrl: "https://example.com/saffron-brand",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=85&w=1200",
  },
];

export const stats = [
  { label: "Projects launched", value: 48 },
  { label: "Average response time", value: 12, suffix: "h" },
  { label: "Client retention", value: 93, suffix: "%" },
  { label: "Team disciplines", value: 5 },
];

export const testimonials: Testimonial[] = [
  {
    name: "ABAYIZA",
    company: "",
    review:
      "Voquarn Code delivered a clean, modern website with clear communication and fast turnaround.",
    stars: 5,
  },
  {
    name: "BABA FARID PUBLIC SCHOOL",
    company: "",
    review:
      "The school website became easier to understand, update, and share with parents and students.",
    stars: 5,
  },
  {
    name: "AL FAROOQ",
    company: "",
    review:
      "They handled the project professionally and gave us a simple digital presence that feels trustworthy.",
    stars: 5,
  },
];

export const team: TeamMember[] = [
  {
    name: "Moueen Togarvi",
    role: "Founder & Technical Lead",
    bio: "Builds the architecture, delivery system, and engineering direction behind every engagement.",
  },
  {
    name: "Aiman Tariq",
    role: "Design Director",
    bio: "Shapes the visual language, UX decisions, and consistency across product and marketing surfaces.",
  },
  {
    name: "Saad Ahmed",
    role: "Growth Strategist",
    bio: "Connects funnel design, analytics, and content strategy to measurable acquisition goals.",
  },
  {
    name: "Mahnoor Ali",
    role: "Client Success Manager",
    bio: "Keeps communication clear, timelines healthy, and launches coordinated with client teams.",
  },
];

export const values = [
  "Clarity before complexity",
  "Fast feedback loops",
  "Design that supports decisions",
  "Systems that can scale with the business",
];

export const pricingPlans: PricingPlan[] = [
  {
    name: "Launch",
    description: "For startups and small businesses that need a sharp first digital presence.",
    pricePkr: 10000,
    priceUsd: 35,
    features: ["5-page website", "Lead form setup", "Search-ready page structure", "2 weeks support"],
  },
  {
    name: "Growth",
    description: "For teams ready to invest in a stronger funnel, richer content, and better automation.",
    pricePkr: 45000,
    priceUsd: 160,
    featured: true,
    features: ["10+ pages", "Portfolio or blog", "Analytics and tracking setup", "CRM or WhatsApp workflow"],
  },
  {
    name: "Scale",
    description: "For brands that need custom workflows, AI support, and a more ambitious digital system.",
    pricePkr: 80000,
    priceUsd: 285,
    features: ["Custom web app scope", "AI workflow discovery", "Priority support", "Growth reporting"],
  },
];

export const faqItems: FaqItem[] = [
  {
    question: "How long does a typical project take?",
    answer:
      "Basic websites launch in 2-3 weeks. Custom web apps and SaaS products typically take 4-8 weeks depending on scope. We provide a clear timeline before any work begins.",
  },
  {
    question: "What is your pricing model?",
    answer:
      "We offer fixed-price packages starting from PKR 10,000 for basic websites. Custom projects are scoped and quoted individually. No hidden fees, no hourly billing surprises.",
  },
  {
    question: "Do you offer post-launch support?",
    answer:
      "Yes. Every project includes 2 weeks of complimentary support after launch. We also offer ongoing maintenance plans for clients who want continuous updates and monitoring.",
  },
  {
    question: "What technologies do you work with?",
    answer:
      "We primarily build with Next.js, React, TypeScript, and Node.js. For AI projects, we integrate with OpenAI, Gemini, and custom LLM pipelines. We choose tools based on your project's needs, not trends.",
  },
  {
    question: "Can I see your previous work?",
    answer:
      "Absolutely. Our portfolio showcases websites, mobile apps, AI tools, and enterprise systems we've built for clients across healthcare, retail, education, and more. Visit our Portfolio page for details.",
  },
  {
    question: "How do we communicate during the project?",
    answer:
      "We use WhatsApp for quick updates and scheduled calls for reviews. You'll receive progress updates at every milestone with live preview links so you can see the work in real time.",
  },
];

export function getService(id: string) {
  return services.find((service) => service.id === id);
}
