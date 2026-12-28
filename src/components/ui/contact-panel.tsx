"use client";

import { useEffect, useState } from "react";
import { SUITES } from "@/lib/suites";
import { ContactForm } from "@/components/ui/contact-form";
import { MeetingBookingForm } from "@/components/ui/meeting-booking-form";
import { Tabs as TabsPrimitive } from "radix-ui";

const tabValues = new Set(["inquiry", "meeting"]);

function ProjectInquiry() {
  const [suiteId, setSuiteId] = useState<string | null>(null);
  useEffect(() => {
    const applyHash = () => setSuiteId(window.location.hash.startsWith("#suite-")
      ? window.location.hash.slice("#suite-".length)
      : null);
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);
  const suite = SUITES.find(item => item.id === suiteId);
  // The calculator transfers its editable quote once, on a full page load.
  const [estimate] = useState(() => {
    if (suite || typeof window === "undefined" || window.location.hash !== "#inquiry") return null;
    try {
      return sessionStorage.getItem("voquarn-estimate");
    } catch {
      return null;
    }
  });
  useEffect(() => {
    if (!estimate) return;
    try {
      sessionStorage.removeItem("voquarn-estimate");
    } catch { /* Storage may be blocked. */ }
  }, [estimate]);
  return <ContactForm key={suite?.id} suiteTitle={suite?.title} estimate={estimate} />;
}

export function ContactPanel() {
  const [tab, setTab] = useState("inquiry");

  // The navbar links to /contact#meeting and /contact#inquiry, so the hash picks
  // the opening tab. hashchange covers hopping between the two while already here.
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.slice(1);
      if (tabValues.has(hash)) setTab(hash);
      else if (hash.startsWith("suite-")) setTab("inquiry");
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  return (
    <TabsPrimitive.Root value={tab} onValueChange={setTab} className="contact-switch">
      <div className="contact-form-header">
        <div className="contact-panel-heading">
          <span className="contact-kicker">HAVE A PROJECT IN MIND?</span>
          <h2 id="contact-form-heading">Let’s make it real.</h2>
        </div>
        <TabsPrimitive.List aria-label="Choose how to contact Voquarn Code" className="contact-switch__list">
        <TabsPrimitive.Trigger value="inquiry" aria-label="Project inquiry" className="contact-switch__tab">
          <span className="sm:hidden">Inquiry</span>
          <span className="hidden sm:inline">Project inquiry</span>
        </TabsPrimitive.Trigger>
        <TabsPrimitive.Trigger value="meeting" aria-label="Book a meeting" className="contact-switch__tab">
          <span className="sm:hidden">Meeting</span>
          <span className="hidden sm:inline">Book a meeting</span>
        </TabsPrimitive.Trigger>
        </TabsPrimitive.List>
      </div>

      <TabsPrimitive.Content value="inquiry" forceMount className="contact-switch__panel">
        <ProjectInquiry />
      </TabsPrimitive.Content>
      <TabsPrimitive.Content value="meeting" forceMount className="contact-switch__panel">
        <MeetingBookingForm />
      </TabsPrimitive.Content>
    </TabsPrimitive.Root>
  );
}
