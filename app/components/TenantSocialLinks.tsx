"use client";

import React from "react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube, FaGithub, FaGlobe } from "react-icons/fa6";
import { useAuth } from "../../context/AuthContext";

interface TenantSocialLinksProps {
  className?: string;
  iconSize?: "sm" | "md";
}

function normalizeSocialUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "#" || trimmed.toLowerCase() === "null" || trimmed.toLowerCase() === "undefined") {
    return null;
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.includes(".")) {
    return `https://${trimmed}`;
  }
  return null;
}

function parseSocialMap(rawSocial: any): Record<string, string> {
  const map: Record<string, string> = {};
  if (!rawSocial) return map;

  let source = rawSocial;
  if (typeof source === "string") {
    try {
      source = JSON.parse(source);
    } catch {
      return map;
    }
  }

  if (Array.isArray(source)) {
    for (const item of source) {
      if (item && typeof item === "object") {
        const key = String(item.platform || item.name || item.type || "").toLowerCase().trim();
        const val = item.url || item.link || item.href;
        if (key && typeof val === "string") {
          map[key] = val;
        }
      }
    }
    return map;
  }

  if (typeof source === "object") {
    for (const [k, v] of Object.entries(source)) {
      if (typeof v === "string" && v.trim()) {
        map[k.toLowerCase().trim()] = v.trim();
      }
    }
  }
  return map;
}

export default function TenantSocialLinks({ className = "", iconSize = "md" }: TenantSocialLinksProps) {
  const { tenant } = useAuth();
  const companyName = tenant?.companyName || "the organization";

  const socialMap = parseSocialMap(
    tenant?.socialLinks || tenant?.socialMedia || tenant?.socialUrls || tenant?.socials || tenant?.links
  );

  const twitterUrl = normalizeSocialUrl(
    tenant?.twitterUrl || tenant?.xUrl || tenant?.twitter || socialMap.twitter || socialMap.x || socialMap.twitterurl
  );
  const facebookUrl = normalizeSocialUrl(
    tenant?.facebookUrl || tenant?.facebook || socialMap.facebook || socialMap.facebookurl
  );
  const instagramUrl = normalizeSocialUrl(
    tenant?.instagramUrl || tenant?.instagram || socialMap.instagram || socialMap.instagramurl
  );
  const linkedinUrl = normalizeSocialUrl(
    tenant?.linkedinUrl || tenant?.linkedInUrl || tenant?.linkedin || tenant?.linkedIn || socialMap.linkedin || socialMap.linkedinurl
  );
  const youtubeUrl = normalizeSocialUrl(
    tenant?.youtubeUrl || tenant?.youtube || socialMap.youtube || socialMap.youtubeurl
  );
  const githubUrl = normalizeSocialUrl(
    tenant?.githubUrl || tenant?.github || socialMap.github || socialMap.githuburl
  );
  const websiteUrl = normalizeSocialUrl(tenant?.websiteUrl);

  const isSmall = iconSize === "sm";
  const btnSize = isSmall ? "h-7 w-7" : "h-[32px] w-[32px]";
  const iconClass = isSmall ? "h-3.5 w-3.5" : "h-[14px] w-[14px]";

  const platforms = [
    {
      name: "X (Twitter)",
      url: twitterUrl,
      bg: "bg-black text-white hover:opacity-85",
      icon: <FaXTwitter className={iconClass} />,
    },
    {
      name: "Facebook",
      url: facebookUrl,
      bg: "bg-[#1877F2] text-white hover:opacity-85",
      icon: <FaFacebookF className={iconClass} />,
    },
    {
      name: "Instagram",
      url: instagramUrl,
      bg: "bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white hover:opacity-85",
      icon: <FaInstagram className={iconClass} />,
    },
    {
      name: "LinkedIn",
      url: linkedinUrl,
      bg: "bg-[#0A66C2] text-white hover:opacity-85",
      icon: <FaLinkedinIn className={iconClass} />,
    },
    {
      name: "YouTube",
      url: youtubeUrl,
      bg: "bg-[#FF0000] text-white hover:opacity-85",
      icon: <FaYoutube className={iconClass} />,
    },
    {
      name: "GitHub",
      url: githubUrl,
      bg: "bg-[#24292e] text-white hover:opacity-85",
      icon: <FaGithub className={iconClass} />,
    },
  ].filter((p): p is typeof p & { url: string } => Boolean(p.url));

  if (platforms.length === 0 && websiteUrl) {
    platforms.push({
      name: "Website",
      url: websiteUrl,
      bg: "bg-[#2f54eb] text-white hover:opacity-85",
      icon: <FaGlobe className={iconClass} />,
    });
  }

  if (platforms.length === 0) {
    return null;
  }

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {platforms.map((p) => (
        <a
          key={p.name}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`Visit ${companyName} on ${p.name}`}
          aria-label={`Visit ${companyName} on ${p.name}`}
          className={`grid ${btnSize} place-items-center rounded-full ${p.bg} transition shadow-2xs hover:scale-105 active:scale-95`}
        >
          {p.icon}
        </a>
      ))}
    </div>
  );
}
