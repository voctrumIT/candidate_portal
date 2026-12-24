"use client";

import Link from "next/link";
import {
  Building2,
  MapPin,
  Globe,
  Mail,
  Phone,
  Briefcase,
  Star,
  ArrowRight,
  BadgeCheck,
  Users,
  DollarSign,
  MessageSquareQuote,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import TenantSocialLinks from "../../components/TenantSocialLinks";

export default function TenantDetailsSection() {
  const { tenant, tenantLoading } = useAuth();

  if (tenantLoading) {
    return (
      <section className="bg-white dark:bg-[#141416] py-14 border-y border-slate-100 dark:border-slate-800">
        <div className="mx-auto max-w-[1240px] px-6">
          <div className="h-56 w-full animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </section>
    );
  }

  if (!tenant) return null;

  const companyName = tenant.companyName || "Voctrum";
  const description = tenant.description?.trim() || "";

  const addresses = Array.isArray(tenant.addresses) ? tenant.addresses : [];
  const primaryAddress =
    addresses.length > 0
      ? [addresses[0].addressLine1, addresses[0].city, addresses[0].state, addresses[0].country].filter(Boolean).join(", ")
      : null;
  const location = tenant.location || primaryAddress || "";

  const officeLocations = addresses
    .map((addr: any) => [addr.city, addr.state, addr.country].filter(Boolean).join(", "))
    .filter(Boolean);

  const companyReviews = Array.isArray(tenant.companyProfile?.reviews)
    ? tenant.companyProfile.reviews
    : Array.isArray(tenant.reviews)
      ? tenant.reviews
      : [];
  const companyRating =
    typeof tenant.companyProfile?.rating === "number"
      ? tenant.companyProfile.rating
      : typeof tenant.rating === "number" && tenant.rating > 0
        ? tenant.rating
        : null;
  const annualRevenue = tenant.companyProfile?.annualRevenue ?? tenant.annualRevenue ?? null;

  const hasSocialLinks = Boolean(
    tenant.twitterUrl ||
      tenant.xUrl ||
      tenant.facebookUrl ||
      tenant.instagramUrl ||
      tenant.linkedinUrl ||
      tenant.linkedInUrl ||
      tenant.youtubeUrl ||
      tenant.githubUrl ||
      tenant.websiteUrl ||
      (tenant.socialLinks && Object.values(tenant.socialLinks).some(Boolean))
  );

  return (
    <section className="bg-white dark:bg-[#141416] py-16 border-y border-slate-100 dark:border-slate-800">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-br from-[#f8f9fc] via-white to-[#f0f4ff]/70 dark:from-[#1a1a1d] dark:via-[#161619] dark:to-[#1a1f2e] p-8 md:p-10 shadow-sm">
          {/* Header Row */}
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            {/* Left: Organization Brand & Description */}
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#2453ff] dark:text-blue-400">
                <Building2 className="h-3.5 w-3.5" />
                <span>About {companyName}</span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                {tenant.logoUrl ? (
                  <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-white p-2.5 shadow-xs">
                    <img
                      src={tenant.logoUrl}
                      alt={companyName}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#172a78] to-[#2f54eb] text-2xl font-black text-white shadow-sm">
                    {companyName.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#09153d] dark:text-white">
                      {companyName}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified Employer
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#2453ff]" />
                      {location || "Information not provided"}
                    </span>
                    {typeof tenant.activeJobsCount === "number" && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <Briefcase className="h-3.5 w-3.5" />
                        {tenant.activeJobsCount} Open Role{tenant.activeJobsCount === 1 ? "" : "s"}
                      </span>
                    )}
                    {companyRating !== null && companyRating > 0 && (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {companyRating.toFixed(1)} Rating
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-5 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                {description || "Information not provided"}
              </p>

              {/* Quick Organization Highlights */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#141416] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Briefcase className="h-3.5 w-3.5 text-[#2453ff]" />
                    <span>Open Roles</span>
                  </div>
                  <p className="mt-1 text-lg font-extrabold text-[#09153d] dark:text-white">
                    {typeof tenant.activeJobsCount === "number" ? tenant.activeJobsCount : "Information not provided"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#141416] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Star className="h-3.5 w-3.5 text-amber-500" />
                    <span>Employer Rating</span>
                  </div>
                  <p className={`mt-1 font-extrabold text-[#09153d] dark:text-white ${companyRating !== null && companyRating > 0 ? "text-lg" : "text-xs font-medium text-slate-400"}`}>
                    {companyRating !== null && companyRating > 0
                      ? `${companyRating.toFixed(1)} / 5.0`
                      : "Information not provided"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#141416] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Annual Revenue</span>
                  </div>
                  <p className={`mt-1 font-extrabold text-[#09153d] dark:text-white ${annualRevenue ? "text-lg" : "text-xs font-medium text-slate-400"}`}>
                    {annualRevenue || "Information not provided"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#141416] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Users className="h-3.5 w-3.5 text-[#2453ff]" />
                    <span>Locations</span>
                  </div>
                  <p className={`mt-1 font-bold text-[#09153d] dark:text-white truncate ${officeLocations.length > 0 || location ? "text-sm" : "text-xs font-medium text-slate-400"}`}>
                    {officeLocations.length > 0
                      ? `${officeLocations.length} Office${officeLocations.length > 1 ? "s" : ""}`
                      : location || "Information not provided"}
                  </p>
                </div>
              </div>

              {/* Office Locations Pills */}
              {officeLocations.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
                    Offices:
                  </span>
                  {officeLocations.map((loc: string, i: number) => (
                    <span
                      key={`${loc}-${i}`}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141416] px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300"
                    >
                      <MapPin className="h-3 w-3 text-[#2453ff]" />
                      {loc}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Contact, Socials & Direct CTA */}
            <div className="flex flex-col gap-4 lg:w-[340px] shrink-0">
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#141416] p-5 space-y-3.5 text-xs shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Contact &amp; Connect
                </h3>

                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <Mail className="h-4 w-4 text-[#2453ff] shrink-0" />
                  {tenant.contactEmail ? (
                    <a
                      href={`mailto:${tenant.contactEmail}`}
                      className="truncate font-medium hover:text-[#2453ff]"
                    >
                      {tenant.contactEmail}
                    </a>
                  ) : (
                    <span className="text-slate-400">Information not provided</span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <Phone className="h-4 w-4 text-[#2453ff] shrink-0" />
                  {tenant.contactPhone ? (
                    <a
                      href={`tel:${tenant.contactPhone}`}
                      className="font-medium hover:text-[#2453ff]"
                    >
                      {tenant.contactPhone}
                    </a>
                  ) : (
                    <span className="text-slate-400">Information not provided</span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <Globe className="h-4 w-4 text-[#2453ff] shrink-0" />
                  {tenant.websiteUrl ? (
                    <a
                      href={
                        tenant.websiteUrl.startsWith("http")
                          ? tenant.websiteUrl
                          : `https://${tenant.websiteUrl}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate font-medium hover:text-[#2453ff]"
                    >
                      {tenant.websiteUrl}
                    </a>
                  ) : (
                    <span className="text-slate-400">Information not provided</span>
                  )}
                </div>

                <div className="flex items-start gap-2.5 text-slate-600 dark:text-slate-300">
                  <MapPin className="h-4 w-4 text-[#2453ff] shrink-0 mt-0.5" />
                  {location ? (
                    <span className="font-medium">{location}</span>
                  ) : (
                    <span className="text-slate-400">Information not provided</span>
                  )}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3.5">
                  <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Follow {companyName}
                  </p>
                  {hasSocialLinks ? (
                    <TenantSocialLinks iconSize="md" />
                  ) : (
                    <p className="text-xs text-slate-400">Information not provided</p>
                  )}
                </div>
              </div>

              <Link
                href="/jobs"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2453ff] px-6 text-sm font-bold !text-white shadow-sm transition hover:bg-[#1b43d6]"
              >
                <span>Explore Open Positions</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Company Reviews from Company Profile */}
          <div className="mt-8 border-t border-slate-200/80 dark:border-slate-800 pt-7">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <MessageSquareQuote className="h-4 w-4 text-[#2453ff]" />
              <span>Team &amp; Candidate Reviews</span>
            </div>

            {companyReviews.length > 0 ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {companyReviews.map((review, idx) => (
                  <div
                    key={`${review.name}-${idx}`}
                    className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#141416] p-5 shadow-2xs"
                  >
                    <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                      &ldquo;{review.description}&rdquo;
                    </p>
                    <p className="mt-3 text-xs font-bold text-[#09153d] dark:text-white">
                      — {review.name}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs font-medium text-slate-400">
                Information not provided
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
