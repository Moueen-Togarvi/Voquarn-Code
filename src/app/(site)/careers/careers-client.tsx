"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PageIntro } from "@/components/studio/page-intro";
import { X, Upload, Loader2 } from "lucide-react";
import type { JobOpening } from "@/lib/site-data";
import { trackSubmitApplication } from "@/lib/pixels";
import { ConfettiBurst } from "@/components/ui/confetti-burst";

export function CareersClient({ jobs }: { jobs: JobOpening[] }) {
  const departments = ["All", ...Array.from(new Set(jobs.map((r) => r.department)))];
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [copiedRoleId, setCopiedRoleId] = useState<number | null>(null);
  const [highlightedRoleId, setHighlightedRoleId] = useState<number | null>(null);

  // Form state for application modal
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [applicationMessage, setApplicationMessage] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>("");
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [submitMsg, setSubmitMsg] = useState("");

  const filtered = jobs.filter((role) => {
    const matchesTag = activeTag === "All" || role.department === activeTag;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      role.title.toLowerCase().includes(q) ||
      role.department.toLowerCase().includes(q) ||
      role.tags.some((t) => t.toLowerCase().includes(q));
    return matchesTag && matchesSearch;
  });

  // Deep-link support: a shared role URL (/careers#job-<id>) scrolls to and
  // briefly highlights that specific card so the recipient lands exactly on
  // the role that was shared with them, not the top of a long list. The
  // highlight is triggered from a rAF callback rather than the effect body
  // itself, since setting state synchronously inside an effect risks
  // cascading renders.
  useEffect(() => {
    const hash = window.location.hash;
    const match = hash.match(/^#job-(\d+)$/);
    if (!match) return;

    const jobId = Number(match[1]);
    const el = document.getElementById(`job-${jobId}`);
    if (!el) return;

    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const frame = window.requestAnimationFrame(() => setHighlightedRoleId(jobId));
    const timer = window.setTimeout(() => setHighlightedRoleId(null), 2400);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  // While the apply modal is open: lock page scroll and close on Escape.
  useEffect(() => {
    if (!selectedRole) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedRole(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedRole]);

  const handleShareRole = async (role: JobOpening) => {
    const shareUrl = `${window.location.origin}/careers/${role.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${role.title} — Voquarn Code`,
          text: `We're hiring a ${role.title} at Voquarn Code.`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled the native share sheet — fall through to clipboard copy.
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedRoleId(role.id);
      window.setTimeout(() => setCopiedRoleId((current) => (current === role.id ? null : current)), 2000);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — nothing more we can do silently.
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
        alert("Please choose a PDF, DOC, or DOCX file.");
        e.target.value = "";
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("CV file must be 5MB or smaller.");
        e.target.value = "";
        return;
      }
      setSelectedFile(file);
      setFileBase64("");
      setIsReadingFile(true);

      // Reading a small CV file off local disk can finish in a few
      // milliseconds — too fast for the loading state to ever paint. Holding
      // it visible for a minimum stretch keeps the "uploading" feedback from
      // flashing in and out unseen on fast devices.
      const readStartedAt = Date.now();
      const minVisibleMs = 500;

      const reader = new FileReader();
      reader.onloadend = () => {
        const elapsed = Date.now() - readStartedAt;
        const remaining = Math.max(0, minVisibleMs - elapsed);
        const result = reader.result as string;
        window.setTimeout(() => {
          setFileBase64(result);
          setIsReadingFile(false);
        }, remaining);
      };
      reader.onerror = () => {
        setIsReadingFile(false);
        setSelectedFile(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setApplicantName("");
    setApplicantEmail("");
    setApplicantPhone("");
    setGithubUrl("");
    setPortfolioUrl("");
    setApplicationMessage("");
    setCompanyWebsite("");
    setSelectedFile(null);
    setFileBase64("");
    setIsReadingFile(false);
    setSubmitStatus("idle");
    setSubmitMsg("");
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !applicantEmail || !applicantPhone || !selectedFile) {
      alert("Name, email, mobile number, and CV file are required.");
      return;
    }

    if (isReadingFile || !fileBase64) {
      alert("Please wait for the CV to finish uploading.");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: applicantName,
          email: applicantEmail,
          phone: applicantPhone,
          role: selectedRole,
          github: githubUrl || undefined,
          website: portfolioUrl || undefined,
          message: applicationMessage || undefined,
          fileData: fileBase64,
          fileName: selectedFile.name,
          companyWebsite,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus("success");
        setSubmitMsg("Application and CV successfully submitted!");
        trackSubmitApplication({ content_name: "career_application" });
      } else {
        setSubmitStatus("error");
        setSubmitMsg(data.message || "Failed to submit application.");
      }
    } catch {
      setSubmitStatus("error");
      setSubmitMsg("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageIntro
        eyebrow="Careers"
        title={["Do your best work,", "minus the bureaucracy."]}
        intro="We look for practitioners who take pride in their craft. No endless meetings, no office politics, just disciplined execution and shipping."
      />

      <section className="n-wrap pb-10 md:pb-14">
        <div className="flex flex-col gap-6 border-b border-[var(--line)] pb-5 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[14px]" role="group" aria-label="Filter by department">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                aria-pressed={activeTag === dept}
                onClick={() => setActiveTag(dept)}
                className={`relative py-1 transition-colors ${activeTag === dept ? "text-[var(--ink)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"}`}
              >
                {dept}
                {activeTag === dept ? <span aria-hidden="true" className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[image:var(--accent-gradient)]" /> : null}
              </button>
            ))}
          </div>
          <div className="relative w-full md:max-w-xs">
            <label htmlFor="careers-search" className="sr-only">
              Search roles
            </label>
            <input
              id="careers-search"
              type="text"
              placeholder="Search roles, skills, departments"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full border-0 border-b border-[var(--ink)] bg-transparent pr-8 text-[15px] outline-none placeholder:text-[var(--ink-3)]"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 -translate-y-1/2 text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-10 flex items-baseline justify-between gap-4">
          <h2 className="n-label">
            Open positions ({filtered.length})
          </h2>
          <p className="text-[13px] text-[var(--ink-2)]">48-hour interview process</p>
        </div>

        {filtered.length === 0 ? (
          <div className="border-t border-[var(--line)] py-16 mt-4">
            <p className="n-h4">No roles found</p>
            <p className="n-body mt-2 text-[var(--ink-2)]">Try a different search or filter.</p>
          </div>
        ) : (
          <ul className="mt-4 border-b border-[var(--line)]">
            {filtered.map((role) => (
              <li
                key={role.id}
                id={`job-${role.id}`}
                className={`grid scroll-mt-32 gap-6 border-t border-[var(--line)] py-8 transition-colors duration-700 md:grid-cols-12 md:gap-8 md:py-10 ${highlightedRoleId === role.id ? "bg-[var(--ground-2)]" : ""}`}
              >
                <div className="md:col-span-7">
                  <p className="n-label">
                    {role.department} / {role.location} / {role.type}
                  </p>
                  <h3 className="n-h3 mt-3"><Link href={`/careers/${role.id}`}>{role.title}</Link></h3>
                  <p className="n-body mt-4 max-w-2xl text-[var(--ink-2)]">{role.description}</p>
                  {role.tags.length ? (
                    <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[var(--ink-2)]">
                      {role.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-5 md:col-span-4 md:col-start-9 md:items-end md:text-right">
                  <p className="text-[1.15rem] tracking-[-0.02em]">{role.salary}</p>
                  <div className="flex items-center gap-6">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRole(role.title);
                        resetForm();
                      }}
                      className="n-btn"
                    >
                      <span className="n-btn__roll">
                        <span>Apply for role</span>
                        <span aria-hidden="true">Apply for role</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareRole(role)}
                      aria-label={`Share ${role.title} role`}
                      className="n-link text-[14px]"
                    >
                      {copiedRoleId === role.id ? "Link copied" : "Share"}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border-t border-[var(--line)] py-10 md:py-14">
        <div className="n-wrap grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="n-label mb-6">Spontaneous application</p>
            <h2 className="n-h2 max-w-[16ch]">Don&rsquo;t see your role listed?</h2>
            <p className="n-lead mt-6 max-w-xl text-[var(--ink-2)]">
              Send your GitHub, Figma portfolio or past project links. If your work is exceptional, we will make room for you.
            </p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <button
              type="button"
              onClick={() => {
                setSelectedRole("Spontaneous Application / General Talent");
                resetForm();
              }}
              className="n-btn"
            >
              <span className="n-btn__roll">
                <span>Send your portfolio</span>
                <span aria-hidden="true">Send your portfolio</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Apply modal: portalled to <body> so it always sits above the header. */}
      {selectedRole
        ? createPortal(
            <div
              className="fixed inset-0 z-[70] flex items-end justify-center bg-[rgba(5,4,9,0.55)] backdrop-blur-sm animate-in fade-in duration-300 sm:items-center sm:p-6"
              onClick={(event) => {
                if (event.target === event.currentTarget) setSelectedRole(null);
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="apply-title"
                className="apply-dialog relative flex w-full flex-col overflow-hidden bg-[var(--ground)] text-[var(--ink)] shadow-[0_40px_120px_rgba(0,0,0,0.45)] animate-in slide-in-from-bottom-6 duration-500 sm:max-w-[560px] sm:rounded-[6px]"
              >
                <div className="n-rule shrink-0" />
                <div className="flex shrink-0 items-start justify-between gap-6 px-6 pb-3 pt-4 sm:px-8 sm:pt-5">
                  <div className="min-w-0">
                    <p className="n-label !font-semibold !text-[var(--ink)]">Apply for</p>
                    <h2 id="apply-title" className="mt-0.5 text-[1.4rem] font-semibold leading-tight tracking-[-0.035em]">
                      {selectedRole}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRole(null)}
                    aria-label="Close"
                    className="-mr-2 -mt-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--ground-2)]"
                  >
                    <X className="size-5" />
                  </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-5 [-webkit-overflow-scrolling:touch] sm:px-8 sm:pb-6">
                  {submitStatus === "success" ? (
                    <div className="border-t border-[var(--line)] py-10">
                      {/* Mounted only by this branch, so it fires once per submitted application. */}
                      <ConfettiBurst />
                      <p className="n-label">Application received</p>
                      <h3 className="mt-3 text-[clamp(2rem,5vw,2.8rem)] font-medium leading-[1] tracking-[-0.045em]">
                        Thank you.
                        <br />
                        We&rsquo;ll be in touch.
                      </h3>
                      <p className="n-body mt-5 max-w-sm text-[var(--ink-2)]">
                        We have your CV for the <span className="text-[var(--ink)]">{selectedRole}</span> role. Interview decisions are made within 48 hours.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRole(null);
                          resetForm();
                        }}
                        className="n-btn mt-8"
                      >
                        <span className="n-btn__roll">
                          <span>Close</span>
                          <span aria-hidden="true">Close</span>
                        </span>
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplySubmit} className="border-t border-[var(--line)] pt-4">
                      <label className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
                        Company website
                        <input
                          name="companyWebsite"
                          tabIndex={-1}
                          autoComplete="off"
                          value={companyWebsite}
                          onChange={(event) => setCompanyWebsite(event.target.value)}
                        />
                      </label>

                      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="apply-name" className="mb-1 block text-[12px] font-semibold text-[var(--ink)]">Full name *</label>
                          <input id="apply-name" type="text" required autoComplete="name" placeholder="Your name" value={applicantName} onChange={(e) => setApplicantName(e.target.value)} className="h-10 w-full rounded-[4px] border border-[rgba(18,18,18,0.22)] bg-white px-3 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[rgba(18,18,18,0.55)] focus:border-[var(--ink)]" />
                        </div>
                        <div>
                          <label htmlFor="apply-email" className="mb-1 block text-[12px] font-semibold text-[var(--ink)]">Email *</label>
                          <input id="apply-email" type="email" required autoComplete="email" placeholder="you@example.com" value={applicantEmail} onChange={(e) => setApplicantEmail(e.target.value)} className="h-10 w-full rounded-[4px] border border-[rgba(18,18,18,0.22)] bg-white px-3 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[rgba(18,18,18,0.55)] focus:border-[var(--ink)]" />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="apply-phone" className="mb-1 block text-[12px] font-semibold text-[var(--ink)]">WhatsApp number *</label>
                          <input id="apply-phone" type="tel" required autoComplete="tel" placeholder="+92 3xx xxxxxxx" value={applicantPhone} onChange={(e) => setApplicantPhone(e.target.value)} className="h-10 w-full rounded-[4px] border border-[rgba(18,18,18,0.22)] bg-white px-3 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[rgba(18,18,18,0.55)] focus:border-[var(--ink)]" />
                        </div>
                        <div>
                          <label htmlFor="apply-github" className="mb-1 block text-[12px] font-semibold text-[var(--ink)]">GitHub URL <span className="font-normal text-[rgba(18,18,18,0.75)]">(optional)</span></label>
                          <input id="apply-github" type="url" placeholder="https://github.com/…" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className="h-10 w-full rounded-[4px] border border-[rgba(18,18,18,0.22)] bg-white px-3 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[rgba(18,18,18,0.55)] focus:border-[var(--ink)]" />
                        </div>
                        <div>
                          <label htmlFor="apply-site" className="mb-1 block text-[12px] font-semibold text-[var(--ink)]">Website <span className="font-normal text-[rgba(18,18,18,0.75)]">(optional)</span></label>
                          <input id="apply-site" type="url" placeholder="https://…" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} className="h-10 w-full rounded-[4px] border border-[rgba(18,18,18,0.22)] bg-white px-3 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[rgba(18,18,18,0.55)] focus:border-[var(--ink)]" />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="apply-message" className="mb-1 block text-[12px] font-semibold text-[var(--ink)]">Message <span className="font-normal text-[rgba(18,18,18,0.75)]">(optional)</span></label>
                          <textarea
                            id="apply-message"
                            value={applicationMessage}
                            onChange={(e) => setApplicationMessage(e.target.value)}
                            maxLength={3000}
                            rows={2}
                            placeholder="Why does this role interest you?"
                            className="w-full resize-none rounded-[4px] border border-[rgba(18,18,18,0.22)] bg-white px-3 py-2 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[rgba(18,18,18,0.55)] focus:border-[var(--ink)]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <p className="mb-1 block text-[12px] font-semibold text-[var(--ink)]">CV / resume *</p>
                          <div
                            className={`relative flex items-center gap-4 rounded-[4px] border border-dashed px-4 py-3 transition-colors ${
                              isReadingFile ? "cursor-wait border-[var(--ink-3)]" : "cursor-pointer border-[var(--ink-3)] hover:border-[var(--ink)] hover:bg-[#f7f6f3]"
                            }`}
                          >
                            <input
                              type="file"
                              required
                              aria-label="Upload CV or resume"
                              accept=".pdf,.docx,.doc"
                              onChange={handleFileChange}
                              disabled={isReadingFile}
                              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-wait"
                            />
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--ground)]">
                              {isReadingFile ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[14px]">
                                {isReadingFile
                                  ? `Reading ${selectedFile?.name ?? "file"}…`
                                  : selectedFile && fileBase64
                                    ? selectedFile.name
                                    : "Choose a PDF or Word file"}
                              </span>
                              <span className="block text-[12px] text-[rgba(18,18,18,0.85)]">Max size 5MB</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {submitStatus === "error" ? (
                        <p role="alert" className="mt-5 border-l-2 border-red-500 pl-3 text-[13px] text-red-700">
                          {submitMsg}
                        </p>
                      ) : null}

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                        <button type="button" onClick={() => setSelectedRole(null)} className="n-link text-[14px]">
                          Maybe later
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting || isReadingFile || !selectedFile || !fileBase64}
                          className="n-btn disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <span className="n-btn__roll">
                            <span>{isSubmitting ? "Sending…" : isReadingFile ? "Reading CV…" : "Submit application"}</span>
                            <span aria-hidden="true">{isSubmitting ? "Sending…" : isReadingFile ? "Reading CV…" : "Submit application"}</span>
                          </span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
