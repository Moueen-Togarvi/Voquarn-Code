"use client";

import { useEffect, useState } from "react";
import { ContactForm } from "@/components/ui/contact-form";
import { MeetingBookingForm } from "@/components/ui/meeting-booking-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Colours, hover, and the active pill live on .contact-mode-* in globals.css so
// the three theme scopes stay in one place; only layout is expressed here.
// The track needs !h-auto: tabsListVariants pins h-9 on horizontal tabs, which
// is shorter than the pills and lets the active one overflow the track.
const tabClass =
  "contact-mode-tab relative h-11 flex-none gap-2 rounded-none border-0 px-0 text-[15px] font-normal tracking-[-0.01em] transition-colors duration-300 focus-visible:ring-[var(--accent-from)]/30";

const tabValues = new Set(["inquiry", "meeting"]);

export function ContactPanel() {
  const [tab, setTab] = useState("inquiry");

  // The navbar links to /contact#meeting and /contact#inquiry, so the hash picks
  // the opening tab. hashchange covers hopping between the two while already here.
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.slice(1);
      if (tabValues.has(hash)) setTab(hash);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  return (
    <Tabs value={tab} onValueChange={setTab} className="gap-0">
      <TabsList
        aria-label="Choose how to contact Voquarn Code"
        className="contact-mode-toggle !h-auto w-full justify-start gap-8 rounded-none bg-transparent p-0"
      >
        <TabsTrigger value="inquiry" aria-label="Project inquiry" className={tabClass}>
                    <span className="sm:hidden">Inquiry</span>
          <span className="hidden sm:inline">Project inquiry</span>
        </TabsTrigger>
        <TabsTrigger value="meeting" aria-label="Book a meeting" className={tabClass}>
                    <span className="sm:hidden">Meeting</span>
          <span className="hidden sm:inline">Book a meeting</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="inquiry" forceMount className="data-[state=inactive]:hidden">
        <ContactForm />
      </TabsContent>
      <TabsContent value="meeting" forceMount className="data-[state=inactive]:hidden">
        <MeetingBookingForm />
      </TabsContent>
    </Tabs>
  );
}
