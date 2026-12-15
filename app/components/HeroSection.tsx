'use client';

import { MapPin, Search, Star, Briefcase, Loader2, X, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { jobsService } from '../../services/jobs';
import { formatJobSalary } from '../../lib/formatSalary';
import { useState, useEffect, useRef } from 'react';

interface JobSuggestion {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryRange: string;
}

export default function HeroSection() {
  const router = useRouter();
  const { user, tenant, tenantLoading } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [suggestions, setSuggestions] = useState<JobSuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const [logoSrc, setLogoSrc] = useState<string>('/common/logo.png');

  useEffect(() => {
    const checkToken = () => {
      if (typeof window !== 'undefined') {
        setToken(localStorage.getItem('candidate_token'));
      }
    };
    checkToken();
    window.addEventListener('storage', checkToken);
    return () => window.removeEventListener('storage', checkToken);
  }, []);

  useEffect(() => {
    if (tenant?.logoUrl && tenant.logoUrl.startsWith('http')) {
      setLogoSrc(tenant.logoUrl);
    } else {
      setLogoSrc('/common/logo.png');
    }
  }, [tenant?.logoUrl]);

  // Close suggestions dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Fetch live job suggestions via GET /api/Candidate/jobs?search=...
  useEffect(() => {
    const query = searchKeyword.trim();
    if (!query) {
      setSuggestions([]);
      setLoadingSuggestions(false);
      return;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      try {
        setLoadingSuggestions(true);
        const data = await jobsService.getJobs({ search: query });
        const apiJobs = data?.payload?.jobs || (Array.isArray(data) ? data : []);
        if (!isMounted || !Array.isArray(apiJobs)) return;

        const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
        const mapped: JobSuggestion[] = apiJobs
          .map((j: any) => {
            const loc = Array.isArray(j.locations)
              ? j.locations.join(', ')
              : typeof j.locations === 'string'
                ? j.locations
                : j.location || 'Remote';
            return {
              id: String(j.jobId || j.id || ''),
              title: j.jobTitle || j.title || 'Job Opportunity',
              company: j.companyName || j.company || tenant?.companyName || 'Voctrum',
              location: loc || 'Remote',
              salaryRange: formatJobSalary(j.salaryRange),
              _searchText: `${j.jobTitle || j.title || ''} ${j.companyName || ''} ${loc} ${Array.isArray(j.skills) ? j.skills.join(' ') : j.skills || ''}`.toLowerCase(),
            };
          })
          .filter((item: any) => terms.every((t) => item._searchText.includes(t)))
          .slice(0, 6);

        setSuggestions(mapped);
      } catch (err) {
        console.warn('Could not fetch job suggestions:', err);
        if (isMounted) setSuggestions([]);
      } finally {
        if (isMounted) setLoadingSuggestions(false);
      }
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchKeyword, tenant?.companyName]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    const params = new URLSearchParams();
    if (searchKeyword.trim()) params.set('search', searchKeyword.trim());
    const query = params.toString();
    router.push(query ? `/jobs?${query}` : '/jobs');
  };

  const isLoggedIn = Boolean(token || user);
  const companyName = tenant?.companyName || 'Voctrum';
  const description =
    tenant?.description ||
    'Explore thousands of job opportunities tailored to your unique skills, experience, and career aspirations.';
  const location = tenant?.location || 'Global / Remote';
  const activeJobsCount = tenant?.activeJobsCount || 0;

  return (
    <section className="relative overflow-hidden bg-[#f7f8fb] dark:bg-[#0a0a0a]">
      {/* Top Left Pattern */}
      <div className="absolute left-0 top-0 h-80 w-96 rounded-br-[100%] bg-[repeating-radial-gradient(circle_at_0_0,rgba(15,23,42,0.12)_0,rgba(15,23,42,0.12)_1px,transparent_2px,transparent_8px)] opacity-25" />

      {/* Bottom Right Pattern */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(120%_110%_at_85%_0%,transparent_0%,transparent_42%,#e1e1e1_43%,#f3f3f3_76%,transparent_77%)] dark:opacity-10" />

      <div className="relative mx-auto max-w-[1380px] px-5 py-14 md:px-10 lg:px-16">
        <div className="grid items-center gap-0 lg:grid-cols-[50%_50%]">
          {/* LEFT CONTENT */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Tenant Identity & Visible Logo Badge */}
            <div className="mb-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-[#161618]/95 px-4 py-2.5 shadow-sm backdrop-blur-sm">
                {/* Prominently visible tenant logo */}
                <div className="flex h-10 items-center justify-center">
                  <Image
                    src={logoSrc}
                    alt={`${companyName} logo`}
                    width={140}
                    height={40}
                    unoptimized
                    priority
                    className="h-9 w-auto max-w-[160px] object-contain"
                    onError={() => setLogoSrc('/common/logo.png')}
                  />
                </div>

                <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />

                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Careers Portal
                  </span>
                  {location && (
                    <>
                      <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {location}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <h1 className="text-4xl font-black leading-[1.15] tracking-tight !text-black dark:!text-white sm:text-5xl lg:text-[54px]">
              Find your next role at{' '}
              <span className="bg-gradient-to-r from-[#172a78] via-[#2f54eb] to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-300">
                {companyName}
              </span>
              .
            </h1>

            <p className="mt-5 max-w-xl text-base text-gray-600 dark:text-slate-300 leading-relaxed">
              {description}
            </p>

              {/* SEARCH BAR WITH LIVE SUGGESTIONS */}
              <div ref={searchBoxRef} className="relative mt-8 max-w-2xl">
                <form
                  onSubmit={handleSearch}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1a1a1a] p-2 shadow-sm sm:flex-row sm:items-center sm:rounded-full focus-within:ring-2 focus-within:ring-blue-600/20 focus-within:border-blue-600 transition"
                >
                  <label className="flex flex-1 items-center gap-3 px-4 cursor-text">
                    <Search size={18} className="flex-shrink-0 text-blue-700 dark:text-blue-400" aria-hidden />
                    <input
                      type="text"
                      value={searchKeyword}
                      onFocus={() => {
                        if (searchKeyword.trim()) setShowSuggestions(true);
                      }}
                      onChange={(e) => {
                        setSearchKeyword(e.target.value);
                        setShowSuggestions(true);
                      }}
                      placeholder="Search jobs by title, skills, or keywords..."
                      className="h-12 min-w-0 w-full bg-transparent text-sm outline-none !text-black dark:!text-white placeholder:text-gray-500 dark:placeholder:text-slate-400"
                    />
                    {searchKeyword && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchKeyword('');
                          setSuggestions([]);
                          setShowSuggestions(false);
                        }}
                        aria-label="Clear search"
                        className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </label>

                  <button
                    type="submit"
                    className="flex-shrink-0 h-12 rounded-xl sm:rounded-full bg-blue-700 hover:bg-blue-800 transition px-8 text-sm font-bold text-white shadow-sm cursor-pointer"
                  >
                    Search Jobs
                  </button>
                </form>

                {/* Suggestions Popover */}
                {showSuggestions && searchKeyword.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl dark:border-slate-700 dark:bg-[#18181b] animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <span>
                        {loadingSuggestions
                          ? 'Searching jobs...'
                          : `${suggestions.length} Matching Job${suggestions.length === 1 ? '' : 's'}`}
                      </span>
                      {loadingSuggestions && <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />}
                    </div>

                  {!loadingSuggestions && suggestions.length === 0 ? (
                  <div className="px-4 py-6 text-center">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      No matching jobs found for &ldquo;{searchKeyword.trim()}&rdquo;.
                    </p>
                    <Link
                      href="/jobs"
                      onClick={() => setShowSuggestions(false)}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
                    >
                      <span>Browse all open positions</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-80 overflow-y-auto">
                    {suggestions.map((job) => (
                      <li key={job.id}>
                        <Link
                          href={isLoggedIn ? `/dashboard/jobs/${job.id}` : `/jobs/${job.id}`}
                          onClick={() => setShowSuggestions(false)}
                          className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-blue-50/60 dark:hover:bg-slate-800/60"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400">
                              <Briefcase className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                {job.title}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                <span className="font-medium text-slate-700 dark:text-slate-300">{job.company}</span>
                                <span>•</span>
                                <span className="inline-flex items-center gap-0.5">
                                  <MapPin className="h-3 w-3 text-slate-400" />
                                  {job.location}
                                </span>
                              </p>
                            </div>
                          </div>

                          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                            {job.salaryRange}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}

                {suggestions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowSuggestions(false);
                      router.push(`/jobs?search=${encodeURIComponent(searchKeyword.trim())}`);
                    }}
                    className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50 dark:border-slate-800 dark:bg-slate-900/60 dark:text-blue-400 dark:hover:bg-slate-800"
                  >
                    <span>View all results for &ldquo;{searchKeyword.trim()}&rdquo;</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              )}
            </div>

            {/* Register or Profile CTA + Rating */}
            <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center">
              {isLoggedIn ? (
                <div>
                  <Link
                    href="/dashboard/profile"
                    className="inline-flex h-11 w-56 items-center justify-center rounded-md bg-blue-700 font-bold !text-white shadow-sm transition hover:bg-blue-800 hover:shadow-md"
                  >
                    View Your Profile
                  </Link>
                  <p className="mt-3 text-sm italic text-slate-500 dark:text-slate-400">
                    Welcome back! Keep your profile updated
                  </p>
                </div>
              ) : (
                <div>
                  <Link
                    href="/register"
                    className="inline-flex h-11 w-56 items-center justify-center rounded-md border-2 border-blue-700 bg-white dark:bg-[#1a1a1a] font-bold !text-blue-700 shadow-sm transition hover:bg-blue-700 hover:!text-white hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    Register
                  </Link>

                  <p className="mt-3 text-sm italic text-slate-500 dark:text-slate-400">
                    Get started in minutes with simple ease
                  </p>
                </div>
              )}

              <div className="flex items-center gap-4">
                <div className="flex -space-x-3">
                  {[
                    'bg-amber-200',
                    'bg-sky-200',
                    'bg-emerald-200',
                    'bg-rose-200',
                    'bg-violet-200',
                  ].map((color, index) => (
                    <span
                      key={color}
                      className={`h-10 w-10 rounded-full border-2 border-white dark:border-[#0a0a0a] ${color}`}
                      style={{ zIndex: 10 - index }}
                    />
                  ))}
                </div>

                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Trusted by 10k+ job seekers
                  </p>

                  <div className="mt-1 flex gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} size={16} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT HERO IMAGE WITH TENANT SHOWCASE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative flex items-center justify-center lg:justify-end w-full mt-10 lg:mt-0"
          >
            <div className="relative w-full max-w-[580px] lg:max-w-[660px] aspect-[4/3]">
              <Image
                src="/homepage/hero.png"
                alt={`Find a workplace where you can thrive with ${companyName}`}
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 660px"
                className="object-contain select-none"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
