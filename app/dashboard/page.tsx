"use client";

import Image from "next/image";
import {
  Bookmark,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import VoctrumAIChat from "./components/VoctrumAIChat";
import ResumeBuilderModal from "../components/ResumeBuilderModal";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { jobsService, parseApplicationStatus } from "../../services/jobs";
import { ApplicationCardSkeleton, JobCardSkeleton } from "../components/Skeleton";
import { toast } from "../components/Toast";
import SubmitDetailsModal from "../components/SubmitDetailsModal";

import "swiper/css";
import "swiper/css/pagination";

export interface ApplicationItem {
  id: string;
  jobId: string;
  jobApplicationId?: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  appliedDate: string;
  currentStep: number; // 1 to 4
  status: "Applied" | "In Review" | "Interview" | "Shortlisted" | "Offered" | "Hired" | "Rejected" | "Closed";
  rawStatus: string;
  statusLabel: string;
  statusNote: string;
  badgeClass: string;
  dotColor: string;
  interviewDate?: string;
  offerDate?: string | null;
  validTill?: string | null;
  offerSentAt?: number;
  offerExpiresAt?: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isResumeBuilderOpen, setIsResumeBuilderOpen] = useState(false);

  const handleOpenResumeBuilder = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("candidate_token") : null;
    if (!token && !user) {
      router.push("/register?redirect=/dashboard/resume-builder");
      return;
    }
    setIsResumeBuilderOpen(true);
  };

  const candidateFirstName =
    user?.firstName ||
    (user?.name ? user.name.split(" ")[0] : "Candidate");

  return (
    <div className="px-6 py-6 md:px-10 md:py-8 space-y-10">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#101828] dark:text-white">
            Welcome back, {candidateFirstName}!
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#667085] dark:text-slate-400">
            Track your job applications, interview invites, and matching career opportunities.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Profile Active
          </span>
        </div>
      </div>

      {/* Application Status Tracker Section */}
      <ApplicationStatusSection />

      {/* Recommended Jobs Carousel */}
      <RecommendedJobs />

      {/* AI Resume Banner */}
      <ResumeBanner
        onOpenResumeBuilder={handleOpenResumeBuilder}
        onOpenChat={() => setIsChatOpen(true)}
      />

      {/* Platform & Community Stats */}
      {/* <ActiveUsers /> */}

      {/* App Download Promo */}
      {/* <AppDownload /> */}

      {/* Modals */}
      <VoctrumAIChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      <ResumeBuilderModal
        isOpen={isResumeBuilderOpen}
        onClose={() => setIsResumeBuilderOpen(false)}
      />
    </div>
  );
}

function formatOfferCountdown(expiresAt?: number, nowMs: number = Date.now(), sentAt?: number): {
  isExpired: boolean;
  isUrgent: boolean;
  progressPct: number;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  label: string;
} {
  const totalWindowMs =
    sentAt && expiresAt && expiresAt > sentAt
      ? expiresAt - sentAt
      : 7 * 24 * 60 * 60 * 1000;
  if (!expiresAt) {
    return {
      isExpired: false,
      isUrgent: false,
      progressPct: 100,
      days: "07",
      hours: "00",
      minutes: "00",
      seconds: "00",
      label: "7d 0h left",
    };
  }
  const effectiveNow = sentAt ? Math.max(nowMs, sentAt) : nowMs;
  const remainingMs = Math.max(0, expiresAt - effectiveNow);
  if (remainingMs <= 0) {
    return {
      isExpired: true,
      isUrgent: true,
      progressPct: 0,
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      label: "Expired",
    };
  }

  const totalSeconds = Math.floor(remainingMs / 1000);
  const d = Math.floor(totalSeconds / 86400);
  const h = Math.floor((totalSeconds % 86400) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const progressPct = Math.min(100, Math.max(0, (remainingMs / totalWindowMs) * 100));

  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    isExpired: false,
    isUrgent: d === 0,
    progressPct,
    days: pad(d),
    hours: pad(h),
    minutes: pad(m),
    seconds: pad(s),
    label: d > 0 ? `${d}d ${h}h ${m}m left` : `${h}h ${m}m ${s}s left`,
  };
}

function ApplicationStatusSection() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("All");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [acceptingApp, setAcceptingApp] = useState<ApplicationItem | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadApps = async () => {
      try {
        setLoading(true);
        const res = await jobsService.getApplications();
        if (isMounted && res && Array.isArray(res)) {
          const mapped: ApplicationItem[] = res.map((app: any, idx: number) => {
            const raw = String(app.rawStatus || app.applicationStatus || app.status || "applied").toLowerCase();
            const statusInfo = parseApplicationStatus(raw);

            const displayStatus: ApplicationItem["status"] =
              statusInfo.status === "Interview" ? "Interview"
              : statusInfo.status === "In Review" ? "In Review"
              : statusInfo.status === "Shortlisted" ? "Shortlisted"
              : statusInfo.status === "Offered" ? "Offered"
              : statusInfo.status === "Hired" ? "Hired"
              : statusInfo.status === "Closed" ? "Closed"
              : statusInfo.status === "Rejected" ? "Rejected"
              : "Applied";

            return {
              id: String(app.id || app.jobApplicationId || `app-${idx}`),
              jobId: String(app.jobId || app.job?.jobId || app.job?.id || "1"),
              jobApplicationId: app.jobApplicationId,
              title: app.title || app.job?.jobTitle || "Job Opportunity",
              company: app.company || app.job?.companyName || "Voctrum Partner",
              location: app.location || "Remote",
              type: app.tags?.[0] || "Full-time",
              salary: app.salaryRange || "Competitive",
              appliedDate: app.postedDate || (app.applyDate ? `Applied ${new Date(app.applyDate).toLocaleDateString()}` : "Applied recently"),
              currentStep: app.currentStep || statusInfo.currentStep,
              status: displayStatus,
              rawStatus: statusInfo.rawStatus,
              statusLabel: app.statusLabel || statusInfo.statusLabel,
              statusNote: app.statusNote || statusInfo.statusNote,
              badgeClass: app.badgeClass || statusInfo.badgeClass,
              dotColor: app.dotColor || statusInfo.dotColor,
              interviewDate: app.interviewDate || undefined,
              offerDate: app.offerDate || null,
              validTill: app.validTill || null,
              offerSentAt: app.offerSentAt,
              offerExpiresAt: app.offerExpiresAt,
            };
          });
          setApplications(mapped);
        }
      } catch (err) {
        console.warn("Could not load candidate applications:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadApps();
    const handleRefresh = () => {
      loadApps();
    };
    window.addEventListener("job_applied", handleRefresh);
    window.addEventListener("application_status_updated", handleRefresh);

    return () => {
      isMounted = false;
      window.removeEventListener("job_applied", handleRefresh);
      window.removeEventListener("application_status_updated", handleRefresh);
    };
  }, []);

  // Live 7-day offer countdown ticker and automatic closure on expiry
  useEffect(() => {
    const hasOffered = applications.some((a) => a.rawStatus === "offered" && a.offerExpiresAt);
    if (!hasOffered) return;

    setNowMs(Date.now());
    const interval = setInterval(() => {
      const current = Date.now();
      setNowMs(current);

      applications.forEach((app) => {
        if (app.rawStatus === "offered" && app.offerExpiresAt && current >= app.offerExpiresAt) {
          const targetKey = app.jobApplicationId || app.id || app.jobId;
          const rejectedInfo = parseApplicationStatus("rejected");
          const expiredNote = "The offer acceptance window has expired and this application was automatically rejected.";
          setApplications((prev) =>
            prev.map((item) =>
              (item.jobApplicationId || item.id || item.jobId) === targetKey
                ? {
                    ...item,
                    status: "Rejected",
                    rawStatus: "rejected",
                    statusLabel: rejectedInfo.statusLabel,
                    statusNote: expiredNote,
                    currentStep: rejectedInfo.currentStep,
                    badgeClass: rejectedInfo.badgeClass,
                    dotColor: rejectedInfo.dotColor,
                    validTill: null,
                    offerExpiresAt: undefined,
                  }
                : item
            )
          );
          jobsService.updateApplicationStatus({
            applicationIdOrJobId: targetKey,
            newStatus: "rejected",
            statusNote: expiredNote,
            candidateEmail: user?.email,
            candidateName: user?.name,
            jobTitle: app.title,
            companyName: app.company,
            oldStatus: app.statusLabel,
          });
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [applications, user]);

  const filteredApps = applications.filter((app) => {
    if (filter === "All") return true;
    if (filter === "Applied") return app.status === "Applied";
    if (filter === "In Review") return app.status === "In Review";
    if (filter === "Interview") return app.status === "Interview";
    if (filter === "Shortlisted") return app.status === "Shortlisted";
    return true;
  });

  const steps = ["Applied", "Screening", "Interview", "Offer"];

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#1a1a1a]">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-[#101828] dark:text-white">
              Job Application Status
            </h2>
            {!loading && (
              <span className="inline-flex items-center rounded-full bg-[#f0f4ff] px-2.5 py-0.5 text-xs font-semibold text-[#2f54eb] dark:bg-slate-800 dark:text-blue-400">
                {applications.length} Active
              </span>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#667085] dark:text-slate-400">
            Real-time stage tracking of your applications and scheduled recruiter interactions
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
          {["All", "Applied", "In Review", "Interview", "Shortlisted"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? "bg-white text-slate-900 shadow-sm dark:bg-[#1a1a1a] dark:text-white"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Applications List / Skeletons / Empty State */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <>
            <ApplicationCardSkeleton />
            <ApplicationCardSkeleton />
          </>
        ) : filteredApps.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2f54eb] dark:text-blue-400">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
              No applications in &ldquo;{filter}&rdquo;
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {filter === "All"
                ? "You have not submitted any applications yet. Explore recommended roles below to apply!"
                : `No active applications currently in ${filter} status.`}
            </p>
            {filter === "All" && (
              <Link
                href="/dashboard/jobs"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2f54eb] px-4 py-2 text-xs font-semibold !text-white transition hover:bg-[#2447d8]"
              >
                <span>Browse Open Jobs</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        ) : (
          filteredApps.map((app) => {
            const badge = {
              classes: app.badgeClass,
              dotColor: app.dotColor,
              label: app.statusLabel,
            };

            return (
              <article
                key={app.id}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 rounded-xl border border-slate-200/70 bg-[#fafbfc] p-5 transition hover:border-[#2f54eb]/50 hover:bg-white hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/40 dark:hover:bg-slate-900/80"
              >
                {/* Left Column: Job Info */}
                <div className="flex items-start gap-4 min-w-[260px] max-w-sm">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-lg font-black text-[#172a78] dark:text-blue-400 shadow-xs">
                    {app.company.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm sm:text-base text-[#101828] dark:text-white">
                        {app.title}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-[#475467] dark:text-slate-300">
                      {app.company} • <span className="text-[#667085] dark:text-slate-400">{app.location}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        <Clock className="h-3 w-3 text-[#2f54eb]" />
                        {app.appliedDate}
                      </span>
                      <span className="rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        {app.salary}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Middle Column: Visual 4-Step Progress Tracker (hidden once offer stage is reached or accepted) */}
                {app.rawStatus !== "offered" && app.rawStatus !== "hired" && (
                <div className="flex-1 max-w-xl">
                  {/* Step Progress Bar */}
                  <div className="relative flex items-center justify-between">
                    {/* Connecting Track */}
                    <div className="absolute left-3 right-3 top-3.5 h-[3px] bg-slate-200 dark:bg-slate-800 -z-0" />
                    <div
                      className="absolute left-3 top-3.5 h-[3px] bg-[#2f54eb] -z-0 transition-all duration-500"
                      style={{
                        width: `${((app.currentStep - 1) / (steps.length - 1)) * 94}%`,
                      }}
                    />

                    {steps.map((stepName, idx) => {
                      const stepNum = idx + 1;
                      const isCompleted = stepNum < app.currentStep;
                      const isCurrent = stepNum === app.currentStep;

                      return (
                        <div key={stepName} className="relative z-10 flex flex-col items-center">
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
                              isCompleted
                                ? "bg-[#2f54eb] text-white"
                                : isCurrent
                                ? "bg-white border-2 border-[#2f54eb] text-[#2f54eb] shadow-md ring-4 ring-[#2f54eb]/15 dark:bg-[#1a1a1a]"
                                : "bg-white border-2 border-slate-300 text-slate-400 dark:bg-slate-800 dark:border-slate-700"
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <span>{stepNum}</span>
                            )}
                          </div>
                          <span
                            className={`mt-1.5 text-[11px] font-semibold ${
                              isCurrent
                                ? "text-[#2f54eb] dark:text-blue-400"
                                : isCompleted
                                ? "text-slate-700 dark:text-slate-300"
                                : "text-slate-400 dark:text-slate-500"
                            }`}
                          >
                            {stepName}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Status Note / Next Event */}
                  <div className="mt-3.5 flex items-center justify-between rounded-lg bg-white dark:bg-slate-800/80 px-3.5 py-2 border border-slate-200/80 dark:border-slate-700">
                    <div className="flex items-center gap-2 text-xs text-[#344054] dark:text-slate-300">
                      <span className={`h-2 w-2 rounded-full ${badge.dotColor} shrink-0`} />
                      <span className="line-clamp-1">{app.statusNote}</span>
                    </div>
                    {app.interviewDate && (
                      <span className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        <CalendarDays className="h-3 w-3" />
                        {app.interviewDate}
                      </span>
                    )}
                  </div>
                </div>
                )}

                {/* Right Column: Status Badge / Accept Offer & Action */}
                {app.rawStatus === "offered" ? (() => {
                  const countdown = app.offerExpiresAt ? formatOfferCountdown(app.offerExpiresAt, nowMs, app.offerSentAt) : null;
                  return (
                    <div className="flex flex-1 flex-col xl:flex-row xl:items-center xl:justify-end gap-3">
                      {countdown ? (
                        <div
                          className={`flex flex-col justify-center rounded-xl border px-3.5 py-2 shadow-2xs transition-all ${
                            countdown.isUrgent
                              ? "border-rose-200 bg-rose-50/70 text-rose-900 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-100"
                              : "border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/25 dark:text-amber-100"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-1.5">
                              <span className="relative flex h-2 w-2 shrink-0">
                                <span
                                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                                    countdown.isUrgent ? "bg-rose-500" : "bg-amber-500"
                                  }`}
                                />
                                <span
                                  className={`relative inline-flex h-2 w-2 rounded-full ${
                                    countdown.isUrgent ? "bg-rose-500" : "bg-amber-500"
                                  }`}
                                />
                              </span>
                              <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">
                                Auto-Rejects In
                              </span>
                            </div>

                            <div className="flex items-center gap-1 font-mono text-sm font-black tabular-nums">
                              <span className="rounded-md bg-white/90 dark:bg-black/30 px-1.5 py-0.5 border border-black/5 dark:border-white/10">
                                {countdown.days}d
                              </span>
                              <span className="opacity-40">:</span>
                              <span className="rounded-md bg-white/90 dark:bg-black/30 px-1.5 py-0.5 border border-black/5 dark:border-white/10">
                                {countdown.hours}h
                              </span>
                              <span className="opacity-40">:</span>
                              <span className="rounded-md bg-white/90 dark:bg-black/30 px-1.5 py-0.5 border border-black/5 dark:border-white/10">
                                {countdown.minutes}m
                              </span>
                              <span className="opacity-40">:</span>
                              <span className="rounded-md bg-white dark:bg-black/40 px-1.5 py-0.5 border border-amber-300/80 dark:border-amber-700/60">
                                {countdown.seconds}s
                              </span>
                            </div>
                          </div>

                          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${
                                countdown.isUrgent
                                  ? "bg-gradient-to-r from-rose-500 to-orange-500"
                                  : "bg-gradient-to-r from-amber-500 to-orange-400"
                              }`}
                              style={{ width: `${countdown.progressPct}%` }}
                            />
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[10px] font-semibold opacity-80">
                            {app.offerDate && (
                              <span>
                                Offer Sent: {new Date(app.offerDate).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                              </span>
                            )}
                            {app.validTill && (
                              <span>
                                Auto-rejects on: {new Date(app.validTill).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-bold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                          <span className="h-2 w-2 rounded-full bg-emerald-600" />
                          <span>Offer Extended</span>
                        </span>
                      )}

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setAcceptingApp(app)}
                          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 text-sm font-bold text-white shadow-sm transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>Accept Offer</span>
                        </button>

                        <Link
                          href={`/dashboard/applications/${app.jobApplicationId || app.id || app.jobId}`}
                          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2f54eb] hover:bg-[#2447d8] px-6 text-sm font-semibold !text-white shadow-sm transition hover:scale-[1.02] active:scale-[0.98]"
                        >
                          <span>View Application</span>
                          <ChevronRight className="h-4 w-4 shrink-0" />
                        </Link>
                      </div>
                    </div>
                  );
                })() : app.rawStatus === "hired" ? (
                  <div className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-end gap-3">
                    <span className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-bold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{badge.label}</span>
                    </span>

                    <Link
                      href={`/dashboard/jobs/${app.jobId || app.id}`}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2f54eb] hover:bg-[#2447d8] px-6 text-sm font-semibold !text-white shadow-sm transition hover:scale-[1.01] active:scale-[0.99]"
                    >
                      <span>Job Details</span>
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center justify-between lg:flex-col lg:items-end lg:justify-center gap-2.5 shrink-0">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.classes}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${badge.dotColor}`} />
                      {badge.label}
                    </span>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/applications/${app.jobApplicationId || app.id || app.jobId}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2f54eb] hover:bg-[#2447d8] px-4 py-2 text-xs font-semibold !text-white transition shadow-xs"
                      >
                        <span>View Application</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* Footer link to My Jobs */}
      {!loading && applications.length > 0 && (
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-xs text-[#667085] dark:text-slate-400">
            Showing {filteredApps.length} active candidate applications
          </p>
          <Link
            href="/dashboard/my-jobs"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#2f54eb] hover:underline dark:text-blue-400"
          >
            <span>View all applications</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {acceptingApp && (
        <SubmitDetailsModal
          isOpen={Boolean(acceptingApp)}
          onClose={() => setAcceptingApp(null)}
          applicationId={acceptingApp.jobApplicationId || acceptingApp.id || acceptingApp.jobId}
          onSuccess={async () => {
            const targetKey = acceptingApp.jobApplicationId || acceptingApp.id || acceptingApp.jobId;
            try {
              await jobsService.respondOffer(targetKey);
            } catch (err) {
              console.warn("respondOffer notice:", err);
            }
            const res = await jobsService.updateApplicationStatus({
              applicationIdOrJobId: targetKey,
              newStatus: "hired",
              candidateEmail: user?.email,
              candidateName: user?.name,
              jobTitle: acceptingApp.title,
              companyName: acceptingApp.company,
              oldStatus: acceptingApp.statusLabel,
            });
            setApplications((prev) =>
              prev.map((item) =>
                (item.jobApplicationId || item.id || item.jobId) === targetKey
                  ? {
                      ...item,
                      status: "Hired",
                      rawStatus: "hired",
                      statusLabel: res.statusInfo.statusLabel,
                      statusNote: res.statusNote,
                      currentStep: res.statusInfo.currentStep,
                      badgeClass: res.statusInfo.badgeClass,
                      dotColor: res.statusInfo.dotColor,
                      validTill: null,
                      offerExpiresAt: undefined,
                    }
                  : item
              )
            );
          }}
        />
      )}
    </section>
  );
}

function RecommendedJobs() {
  const router = useRouter();
  const { user } = useAuth();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const [data, savedList] = await Promise.all([
          jobsService.getPreferredJobs(),
          jobsService.getSavedJobs(),
        ]);
        const apiJobs = data?.payload?.jobs || data?.jobs || data;
        if (isMounted && apiJobs && Array.isArray(apiJobs)) {
          const mapped = apiJobs.map((apiJob: any, index: number) => {
            const loc = Array.isArray(apiJob.locations)
              ? apiJob.locations.join(", ")
              : typeof apiJob.locations === "string"
              ? apiJob.locations
              : apiJob.location || (apiJob.remote ? "Remote" : "Hybrid");

            const employment =
              apiJob.employmentType === 0
                ? "Full-time"
                : apiJob.employmentType === 1
                ? "Part-time"
                : typeof apiJob.employmentType === "string" && apiJob.employmentType
                ? apiJob.employmentType
                : "Full-time";

            const salary = apiJob.expectedSalary
              ? `₹${apiJob.expectedSalary}`
              : apiJob.salaryRange || "Competitive";

            return {
              id: String(apiJob.jobId || apiJob.id || `pref-${index}`),
              title: apiJob.jobTitle || apiJob.title || "Job Opportunity",
              company: apiJob.companyName || apiJob.company || "Voctrum",
              tags: [
                employment,
                apiJob.experience ? `${apiJob.experience} yrs` : "Senior Level",
                loc,
              ],
              posted: apiJob.createdAt
                ? `Posted ${new Date(apiJob.createdAt).toLocaleDateString()}`
                : "Posted recently",
              apply: apiJob.lastApplicationDate
                ? `Apply by ${new Date(apiJob.lastApplicationDate).toLocaleDateString()}`
                : "Apply by 30 April",
              salary,
            };
          }).slice(0, 8);
          setJobs(mapped);

          const savedIds = new Set(savedList.map((s: any) => String(s.jobId || s.id)));
          const map: Record<string, boolean> = {};
          mapped.forEach((j: any) => {
            if (savedIds.has(j.id)) map[j.id] = true;
          });
          setSavedMap(map);
        }
      } catch (err) {
        console.warn("Could not fetch live recommended jobs:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchJobs();
    return () => { isMounted = false; };
  }, []);

  const handleToggleSave = async (e: React.MouseEvent, job: any) => {
    e.preventDefault();
    e.stopPropagation();

    const token = typeof window !== "undefined" ? localStorage.getItem("candidate_token") : null;
    if (!token && !user) {
      router.push(`/register?redirect=/dashboard/jobs/${job.id}`);
      return;
    }

    const currentlySaved = Boolean(savedMap[job.id]);
    setSavedMap((prev) => ({ ...prev, [job.id]: !currentlySaved }));

    try {
      if (currentlySaved) {
        await jobsService.unsaveJob(job.id);
        toast.info("Job Removed", `"${job.title}" removed from your saved list.`);
      } else {
        await jobsService.saveJob(job.id);
        toast.success("Job Saved", `"${job.title}" has been saved to your jobs.`);
      }
    } catch {
      setSavedMap((prev) => ({ ...prev, [job.id]: currentlySaved }));
      toast.error("Action Failed", "Could not update saved job.");
    }
  };

  return (
    <section className="mt-14 overflow-hidden">
      <SectionHeader
        title="Recommended jobs for you"
        copy="Curated roles based on your profile and activity to match your career goals"
      />

      {loading ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      ) : jobs.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1a1a1a] p-10 text-center">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            No recommended jobs currently available.
          </p>
          <Link
            href="/dashboard/jobs"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2f54eb] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#2447d8] transition"
          >
            Explore All Jobs
          </Link>
        </div>
      ) : (
        <Swiper
          modules={[Pagination, Autoplay]}
          slidesPerView={1}
          spaceBetween={20}
          pagination={{ clickable: true }}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          breakpoints={{ 900: { slidesPerView: 2 }, 1180: { slidesPerView: 3 } }}
          className="mt-8 !pb-16"
        >
          {jobs.map((job) => {
            const isSaved = Boolean(savedMap[job.id]);
            return (
              <SwiperSlide key={job.id} className="h-auto">
                <article className="flex h-full min-h-[320px] flex-col rounded-2xl border border-[#e4e7ec] bg-white dark:bg-[#1a1a1a] p-6 transition-all duration-300 hover:border-[#2f54eb] hover:shadow-lg dark:border-slate-800">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="line-clamp-1 text-lg font-bold text-[#101828] dark:text-white">
                        {job.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-1 text-sm text-[#667085] dark:text-slate-400">
                        {job.company}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleToggleSave(e, job)}
                      aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
                      title={isSaved ? "Saved" : "Save job"}
                      className="shrink-0 p-1.5 rounded-lg transition hover:scale-110"
                    >
                      <Bookmark
                        className={`h-5 w-5 transition ${
                          isSaved
                            ? "fill-[#2f54eb] text-[#2f54eb]"
                            : "text-[#98a2b3] hover:fill-[#2f54eb] hover:text-[#2f54eb]"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {job.tags.map((tag: string) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#f0f4ff] px-4 py-1.5 text-xs font-medium text-[#344054] dark:bg-slate-800 dark:text-slate-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-col gap-2.5 text-xs text-[#667085] dark:text-slate-400">
                    <span className="inline-flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#2f54eb]" />
                      {job.posted}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-[#2f54eb]" />
                      {job.apply}
                    </span>
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-[#e4e7ec] pt-4 dark:border-slate-800">
                    <p className="text-sm font-bold text-[#344054] dark:text-slate-200">{job.salary}</p>
                    <Link
                      href={`/dashboard/jobs/${job.id}`}
                      className="inline-flex items-center justify-center rounded-lg bg-[#2f54eb] px-5 py-2.5 text-sm font-semibold !text-white transition hover:bg-[#2447d8]"
                    >
                      View Job
                    </Link>
                  </div>
                </article>
              </SwiperSlide>
            );
          })}
        </Swiper>
      )}
    </section>
  );
}

function SectionHeader({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#101828] dark:text-white">{title}</h2>
        <p className="mt-2 text-sm text-[#98a2b3] dark:text-slate-400">{copy}</p>
      </div>
      <Link href="/dashboard/jobs" className="text-sm font-semibold text-[#344054] underline dark:text-slate-300">
        View all
      </Link>
    </div>
  );
}

function ResumeBanner({
  onOpenResumeBuilder,
  onOpenChat,
}: {
  onOpenResumeBuilder?: () => void;
  onOpenChat?: () => void;
}) {
  return (
    <section className="relative min-h-[420px] overflow-hidden rounded-xl bg-slate-50 dark:bg-slate-900 dark:bg-slate-900/50">
      <Image
        src="/homepage/section.png"
        alt="Professional building a resume on a laptop"
        fill
        sizes="1100px"
        className="object-cover opacity-100 dark:opacity-30 mix-blend-multiply dark:mix-blend-screen"
      />
      <div className="relative z-10 max-w-2xl px-9 py-14 md:px-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-4 py-1.5 text-sm font-semibold italic text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
          <span className="h-3 w-3 rounded-full bg-blue-800 ring-2 ring-blue-100" />
          AI-Powered
        </span>
        <h2 className="mt-8 text-2xl font-black text-slate-950 dark:text-white">
          No resume? <span className="text-blue-700 dark:text-blue-500">No problem</span>
        </h2>
        <ul className="mt-8 space-y-7 text-sm text-slate-600 dark:text-slate-300">
          {[
            "Create or improve your resume with AI-powered assistance",
            "Enhance your resume with smart, personalized suggestions",
            "Optimize your resume to match job requirements instantly",
          ].map((item) => (
            <li key={item} className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full border-2 border-blue-700" />
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenResumeBuilder}
            className="h-12 rounded-lg bg-blue-700 px-6 text-sm font-bold text-white transition hover:bg-blue-800 shadow-md"
          >
            Create Resume
          </button>
        </div>
      </div>
    </section>
  );
}
