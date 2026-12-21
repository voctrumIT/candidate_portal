"use client";

import Image from 'next/image';
import Link from 'next/link';
import TenantSocialLinks from './TenantSocialLinks';
import { useAuth } from '../../context/AuthContext';

export default function Footer() {
  const { tenant } = useAuth();
  const companyName = tenant?.companyName || "Voctrum";

  return (
    <footer className="bg-[#172a78] px-5 py-16 text-white md:px-10 lg:px-16">
      <div className="mx-auto max-w-[1300px]">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          {/* Left Side: Logo & Description */}
          <div className="max-w-[460px]">
            <Link href="/" title="Home" className="inline-block">
              <div className="rounded-2xl bg-white px-4 py-2.5 inline-flex items-center justify-center gap-3 shadow-sm">
                {tenant?.logoUrl ? (
                  <img
                    src={tenant.logoUrl}
                    alt={companyName}
                    className="h-9 w-auto object-contain max-w-[130px] shrink-0"
                  />
                ) : (
                  <Image
                    src="/common/logo.png"
                    alt={companyName}
                    width={110}
                    height={34}
                    className="h-9 w-auto object-contain shrink-0"
                  />
                )}
                <span className="text-[17px] font-extrabold text-slate-900 tracking-tight whitespace-nowrap">
                  {companyName}
                </span>
              </div>
            </Link>
            <p className="mt-4 text-[14px] font-medium text-[#b4c4e5]">
              Connecting talent with the right opportunities at {companyName}
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-20 flex flex-col items-center justify-between gap-6 rounded-full bg-white dark:bg-[#1a1a1a] px-8 py-4 text-[14px] md:flex-row shadow-sm">
          
          <div className="flex items-center font-medium text-[#71717a] dark:text-slate-400">
            <Link href="/about" className="transition hover:text-slate-900 dark:hover:text-white">Terms of Service</Link>
            <span className="mx-3 text-[#d4d4d8] dark:text-slate-700">|</span>
            <Link href="/about" className="transition hover:text-slate-900 dark:hover:text-white">Privacy Policy</Link>
          </div>
          
          <div className="text-[#a1a1aa] dark:text-slate-400">
            © 2026 <span className="font-bold text-[#71717a] dark:text-slate-300">{companyName}.</span> All rights reserved
          </div>
          
          <TenantSocialLinks iconSize="md" />

        </div>
      </div>
    </footer>
  );
}
