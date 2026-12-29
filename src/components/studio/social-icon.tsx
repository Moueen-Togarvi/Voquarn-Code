import { Gamepad2, Mail } from "lucide-react";

const PATHS = {
  linkedin:
    "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
  pinterest:
    "M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.746-1.378l-.748 2.853c-.271 1.043-1.002 2.352-1.492 3.148 1.124.347 2.317.535 3.554.535 6.621 0 11.988-5.367 11.988-11.987C24.005 5.367 18.638 0 12.017 0z",
  itch:
    "M3.13 1.338C2.08 1.956.2 4.027 0 4.822v1.08C0 7.23 1.25 8.512 2.4 8.512c1.37 0 2.51-1.06 2.51-2.4 0 1.34 1.08 2.4 2.46 2.4 1.36 0 2.47-1.06 2.47-2.4 0 1.34 1.13 2.4 2.5 2.4s2.5-1.06 2.5-2.4c0 1.34 1.1 2.4 2.5 2.4 1.36 0 2.46-1.06 2.46-2.4 0 1.34 1.1 2.4 2.5 2.4 1.14 0 2.37-1.28 2.37-2.59v-1.08c-.2-.8-2.08-2.87-3.13-3.48H3.13zM1.5 11.9v10.6h21V11.9c-.92.6-1.8.8-2.6.8-1.4 0-2.6-.8-3.36-1.5-.66.8-1.8 1.5-3.36 1.5-1.45 0-2.6-.7-3.3-1.5-.74.8-1.88 1.5-3.3 1.5s-2.56-.7-3.3-1.5c-.78.8-1.9 1.5-3.4 1.5-.9 0-1.8-.2-2.6-.8z",
  facebook:
    "M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z",
  github:
    "M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.42 7.87 10.95.58.11.79-.25.79-.56v-2.18c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.14 1.18A10.9 10.9 0 0 1 12 6.23c.97 0 1.95.13 2.86.39 2.18-1.49 3.14-1.18 3.14-1.18.62 1.58.23 2.75.11 3.04.73.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.77 1.06.77 2.14v3.0c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z",
} as const;

/** Brand marks are not in lucide, so the paths are inlined here (same as the games site). */
export function SocialIcon({ name, size = 18 }: { name: "linkedin" | "facebook" | "instagram" | "email" | "pinterest" | "tiktok" | "youtube" | "itch" | "crazygames" | "x" | "github"; size?: number }) {
  if (name === "email") return <Mail width={size} height={size} aria-hidden="true" />;
  if (name === "crazygames") return <Gamepad2 width={size} height={size} aria-hidden="true" />;
  if (name === "youtube")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path d="m10 9 5 3-5 3V9Z" />
      </svg>
    );
  if (name === "tiktok")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 2v12.2a4.2 4.2 0 1 1-4.2-4.2c.5 0 1 .1 1.5.3" />
        <path d="M15 2c.2 2.8 2.2 4.7 5 5v3c-2.2 0-3.9-.6-5-2" />
      </svg>
    );
  if (name === "x")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 3h4l12 18h-4L4 3Z" />
        <path d="M20 3 4 21" />
      </svg>
    );
  if (name === "instagram")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.6" cy="6.4" r="0.6" fill="currentColor" />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={PATHS[name as keyof typeof PATHS]} />
    </svg>
  );
}
