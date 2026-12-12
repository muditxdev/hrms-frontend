"use client";

import React, { useEffect, useState } from "react";
import { Users, BarChart3, CalendarOff, Check, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Slide {
  id: string;
  badge: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  visual: React.ReactNode;
}

const SLIDES: Slide[] = [
  {
    id: "employees",
    badge: "Employee Directory",
    title: "Unified workforce management",
    description:
      "Centralize employee profiles, departments, compensation, and synchronized role-based access in one clean directory.",
    icon: Users,
    visual: (
      <div className="w-full rounded-xl border border-white/10 bg-zinc-900/90 p-5 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-zinc-500" />
            <span className="text-xs font-medium text-zinc-200">People Directory</span>
          </div>
          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-zinc-300">
            9 Active
          </span>
        </div>
        <div className="space-y-2.5">
          {[
            { id: "EMP-002", name: "Priya Nair", role: "Senior Full-Stack Engineer", dept: "Engineering" },
            { id: "EMP-003", name: "Rohan Mehta", role: "Product Manager", dept: "Product" },
            { id: "EMP-004", name: "Ananya Verma", role: "Lead UI/UX Designer", dept: "Design" },
          ].map((person) => (
            <div
              key={person.id}
              className="flex items-center justify-between rounded-lg border border-white/8 bg-white/[0.03] px-3.5 py-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-zinc-800 text-[11px] font-medium text-zinc-200">
                  {person.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-zinc-100 truncate">{person.name}</p>
                  <p className="text-[11px] text-zinc-400 truncate">{person.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-block rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-zinc-400">
                  {person.dept}
                </span>
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-900">
                  Active
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "attendance",
    badge: "Attendance Analytics",
    title: "Real-time workforce visibility",
    description:
      "Track daily presence with duplicate-proof indexing, monthly summaries, and interactive calendar insights.",
    icon: BarChart3,
    visual: (
      <div className="w-full rounded-xl border border-white/10 bg-zinc-900/90 p-5 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
          <div>
            <p className="text-[11px] text-zinc-400">Weekly Attendance Rate</p>
            <p className="text-xl font-semibold tracking-tight text-zinc-50">94.2%</p>
          </div>
          <div className="flex gap-3 text-[11px] text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-zinc-100" />
              Present
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-zinc-600" />
              Half Day
            </span>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2.5 items-end h-32 pt-2">
          {[
            { day: "Mon", h1: "82%", h2: "12%" },
            { day: "Tue", h1: "90%", h2: "6%" },
            { day: "Wed", h1: "76%", h2: "16%" },
            { day: "Thu", h1: "94%", h2: "4%" },
            { day: "Fri", h1: "88%", h2: "8%" },
            { day: "Sat", h1: "64%", h2: "20%" },
            { day: "Sun", h1: "85%", h2: "10%" },
          ].map((bar) => (
            <div key={bar.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <div className="w-full flex flex-col justify-end gap-0.5 flex-1">
                <div
                  className="w-full rounded-t bg-zinc-600/80 transition-all"
                  style={{ height: bar.h2 }}
                />
                <div
                  className="w-full rounded-t bg-zinc-100 transition-all"
                  style={{ height: bar.h1 }}
                />
              </div>
              <span className="text-[10px] text-zinc-400">{bar.day}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "leaves",
    badge: "Leave & AI Assistant",
    title: "Automated approvals & HR insights",
    description:
      "Prevent overlapping requests, deduct balances atomically, and get instant policy answers from the AI HR Assistant.",
    icon: CalendarOff,
    visual: (
      <div className="w-full rounded-xl border border-white/10 bg-zinc-900/90 p-5 shadow-2xl backdrop-blur space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "Casual", days: "12d" },
            { label: "Sick", days: "10d" },
            { label: "Earned", days: "15d" },
          ].map((bal) => (
            <div
              key={bal.label}
              className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-center"
            >
              <p className="text-[11px] text-zinc-400">{bal.label}</p>
              <p className="text-base font-semibold text-zinc-100 mt-0.5">{bal.days}</p>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-zinc-100">Casual Leave · 2 days</p>
            <p className="text-[11px] text-zinc-400 truncate">Priya Nair · Overlap &amp; balance verified</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-900 shrink-0">
            <Check className="h-3 w-3" />
            Approved
          </span>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.02] px-3.5 py-2.5 flex items-center gap-2.5">
          <Sparkles className="h-3.5 w-3.5 text-zinc-300 shrink-0" />
          <p className="text-[11px] text-zinc-300 truncate">
            AI HR Assistant: &ldquo;Full-time employees receive 37 annual leave days.&rdquo;
          </p>
        </div>
      </div>
    ),
  },
];

export function LoginCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = SLIDES[activeIndex];
  const Icon = current.icon;

  return (
    <div
      className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-zinc-950 text-zinc-50 border-l border-border p-10 xl:p-14"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Subtle monochrome grid & radial vignette */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/70" />

      {/* Top Tagline */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
          <Icon className="h-3.5 w-3.5" />
          <span>{current.badge}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
            onClick={() => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
            onClick={() => setActiveIndex((prev) => (prev + 1) % SLIDES.length)}
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Center Visual Mockup */}
      <div className="relative z-10 my-auto py-8 max-w-lg w-full mx-auto">
        <div key={current.id} className="animate-in fade-in-0 duration-500">
          {current.visual}
        </div>
      </div>

      {/* Bottom Copy & Indicators */}
      <div className="relative z-10 space-y-6 max-w-lg">
        <div key={current.id + "-copy"} className="space-y-2 animate-in fade-in-0 duration-300">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">
            {current.title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400">{current.description}</p>
        </div>

        <div className="flex items-center gap-2">
          {SLIDES.map((slide, idx) => (
            <Button
              key={slide.id}
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}: ${slide.badge}`}
              className={cn(
                "h-1.5 p-0 rounded-full transition-all hover:bg-zinc-300",
                idx === activeIndex ? "w-8 bg-zinc-100" : "w-2 bg-zinc-700"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
