import type {
  ClientLogo,
  JobOpening,
  PortfolioItem,
  Stat,
  TeamMember,
  Testimonial,
} from "@/lib/site-data";

// Display-only examples for VOQUARN_LOCAL_PREVIEW. They are never used on the live site.
export const previewPortfolioItems: PortfolioItem[] = [
  {
    slug: "sample-abayiza-storefront",
    title: "Abayiza Storefront · Sample",
    category: "Ecommerce",
    summary: "An example storefront with a focused catalog, clear product pages, and a simple path to inquiry.",
    outcome: "Illustrative case study for the local preview.",
    stack: ["Storefront", "Responsive UI", "Catalog"],
    liveUrl: "",
    imageUrl: "/uploads/abayiza-portfolio.png",
  },
  {
    slug: "sample-zylowalls-gallery",
    title: "Zylowalls Gallery · Sample",
    category: "Web Development",
    summary: "A visual product gallery concept with category browsing and a calm editorial layout.",
    outcome: "Illustrative case study for the local preview.",
    stack: ["Web design", "Product gallery", "Next.js"],
    liveUrl: "",
    imageUrl: "/uploads/zylowalls-portfolio.png",
  },
  {
    slug: "sample-shahzad-abayas-shop",
    title: "Shahzad Abayas Shop · Sample",
    category: "Ecommerce",
    summary: "A sample fashion shop experience built around product imagery and quick mobile navigation.",
    outcome: "Illustrative case study for the local preview.",
    stack: ["Ecommerce", "Mobile UX", "Catalog"],
    liveUrl: "",
    imageUrl: "/uploads/shahzad-abayas-portfolio.png",
  },
  {
    slug: "sample-ai-workflow",
    title: "AI Workflow · Sample",
    category: "AI Solutions",
    summary: "A concept for sorting requests and routing the right information to a team dashboard.",
    outcome: "Illustrative case study for the local preview.",
    stack: ["AI workflows", "Automation", "Dashboard"],
    liveUrl: "",
    imageUrl: "/images/about-posters/connecting-ideas.webp",
  },
  {
    slug: "sample-game-world",
    title: "Game World · Sample",
    category: "Game Development",
    summary: "A sample game project card showing how a playable release could be presented.",
    outcome: "Illustrative case study for the local preview.",
    stack: ["Game design", "2D", "Web"],
    liveUrl: "",
    imageUrl: "/uploads/umbra-trailer.png",
  },
];

export const previewTeamMembers: TeamMember[] = [
  { name: "Engineering team", role: "Sample profile", bio: "Example profile for the product engineering and development team." },
  { name: "Design team", role: "Sample profile", bio: "Example profile for visual design, research, and product experience." },
  { name: "Client team", role: "Sample profile", bio: "Example profile for project communication and delivery." },
];

export const previewTestimonials: Testimonial[] = [
  { name: "Sample client 01", company: "Preview quote", review: "The project was easy to follow from the first conversation through the final handoff.", stars: 5 },
  { name: "Sample client 02", company: "Preview quote", review: "Clear screens, practical suggestions, and regular updates kept the work moving.", stars: 5 },
  { name: "Sample client 03", company: "Preview quote", review: "The team turned a rough idea into a product flow we could review and improve.", stars: 5 },
];

export const previewJobOpenings: JobOpening[] = [
  {
    id: 9001,
    title: "Frontend Engineer · Sample",
    department: "Engineering",
    location: "Remote",
    type: "Example role",
    salary: "",
    description: "This is a sample role for reviewing the careers page. It is not an active opening.",
    tags: ["React", "TypeScript", "UI"],
  },
  {
    id: 9002,
    title: "Product Designer · Sample",
    department: "Design",
    location: "Remote",
    type: "Example role",
    salary: "",
    description: "This is a sample role for reviewing the careers page. It is not an active opening.",
    tags: ["Figma", "UX", "Design systems"],
  },
];

export const previewStats: Stat[] = [
  { label: "Sample projects", value: 12 },
  { label: "Sample disciplines", value: 4 },
];

export const previewClientLogos: ClientLogo[] = [
  { name: "Al-Farooq Electronics", logoUrl: "/client-logo.png" },
  { name: "Abayiza", logoUrl: "/client-logo-3.png" },
  { name: "Zylowalls", logoUrl: "/client-logo-4.png" },
];
