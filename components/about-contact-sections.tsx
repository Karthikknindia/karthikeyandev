"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  Send,
  Share2,
  User,
} from "lucide-react";
import type { SVGProps } from "react";
import { motion } from "framer-motion";
import { confirmedTechStack, developerConfig } from "@/data/portfolio";
import { SpotlightCard } from "@/components/animated-primitives";

function GitHubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export function AboutContactSections() {
  const [copiedPortfolio, setCopiedPortfolio] = useState(false);

  const initials = developerConfig.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const configuredChannels = [
    developerConfig.contact.email && {
      label: "Email",
      value: developerConfig.contact.email,
      href: `mailto:${developerConfig.contact.email}`,
      icon: Mail,
      external: false,
      accent: "from-violet-500/20 to-blue-500/20 text-violet-500",
    },
    developerConfig.contact.github && {
      label: "GitHub",
      value: "Explore repositories",
      href: developerConfig.contact.github,
      icon: GitHubIcon,
      external: true,
      accent: "from-zinc-500/20 to-slate-500/20 text-zinc-700 dark:text-zinc-200",
    },
    developerConfig.contact.linkedin && {
      label: "LinkedIn",
      value: "Connect professionally",
      href: developerConfig.contact.linkedin,
      icon: LinkedInIcon,
      external: true,
      accent: "from-blue-500/20 to-cyan-500/20 text-blue-500",
    },
    developerConfig.contact.whatsapp && {
      label: "WhatsApp",
      value: "Start a chat",
      href: developerConfig.contact.whatsapp,
      icon: MessageCircle,
      external: true,
      accent: "from-violet-500/20 to-indigo-500/20 text-violet-500",
    },
  ].filter(Boolean) as Array<{
    label: string;
    value: string;
    href: string;
    icon: typeof Mail | typeof GitHubIcon;
    external: boolean;
    accent: string;
  }>;

  const copyPortfolioLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedPortfolio(true);
      setTimeout(() => setCopiedPortfolio(false), 2200);
    } catch {
      // Clipboard fallback ignored.
    }
  };

  const handleNativeShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.origin;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${developerConfig.name} — Developer Portfolio & App Studio`,
          text: "Explore mobile applications, Android APKs, and live websites.",
          url,
        });
        return;
      } catch {
        // User dismissed share sheet.
      }
    }
    await copyPortfolioLink();
  };

  const shareUrlEncoded = encodeURIComponent(developerConfig.siteUrl);
  const shareTextEncoded = encodeURIComponent(
    `Check out ${developerConfig.name}'s Developer Portfolio & App Showcase:`
  );

  return (
    <div className="space-y-24 pb-24">
      {/* About the Developer */}
      <section id="about" className="mx-auto max-w-6xl px-4 sm:px-6 scroll-mt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          {/* Left Developer Bio Card */}
          <div className="lg:col-span-6 rounded-3xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-zinc-900/65 p-6 sm:p-8 backdrop-blur-xl">
            <span className="section-index">
              02 / Behind the pixels
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              A curious mind.<br />A builder at heart.
            </h2>

            <div className="mt-6 flex items-center gap-4">
              {developerConfig.profilePhoto ? (
                <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-black/10 dark:border-white/15">
                  <Image
                    src={developerConfig.profilePhoto}
                    alt={developerConfig.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-700 via-violet-600 to-blue-600 text-xl font-bold text-white shadow-lg">
                  {initials || <User className="h-7 w-7" />}
                </div>
              )}
              <div>
                <div className="text-lg font-bold text-zinc-950 dark:text-white">
                  {developerConfig.name}
                </div>
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Independent Developer · Digital Product Creator
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {developerConfig.aboutParagraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {developerConfig.resumeUrl && (
              <a
                href={developerConfig.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-6 flex items-center gap-3.5 rounded-2xl border border-blue-500/25 bg-gradient-to-r from-blue-500/8 via-indigo-500/8 to-cyan-500/8 p-3.5 hover:border-blue-500/45 transition-all"
              >
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-black/10 dark:border-white/15 bg-zinc-950 shadow-sm">
                  <Image
                    src="/websites/resume-desktop.png"
                    alt="Karthikeyan Resume preview"
                    fill
                    className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-500">
                    Full Developer Resume
                  </div>
                  <div className="truncate text-sm font-bold text-zinc-950 dark:text-white group-hover:text-blue-500 transition-colors">
                    Explore Everything I&apos;ve Built
                  </div>
                  <div className="truncate text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    karthikeyanresume.netlify.app
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-blue-500 transition-colors" />
              </a>
            )}
          </div>

          {/* Right Confirmed Technology Stack */}
          <div className="lg:col-span-6 flex flex-col rounded-3xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-zinc-900/65 p-6 sm:p-8 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-500">
                  My everyday toolkit
                </span>
                <h3 className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  Technology Stack
                </h3>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 dark:border-white/10 bg-zinc-50 dark:bg-zinc-950 text-cyan-500">
                <Code2 className="h-5 w-5" />
              </div>
            </div>

            <p className="mt-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              The tools I use to take an idea from a sketch to something you can use.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 lg:flex-1 lg:auto-rows-fr">
              {confirmedTechStack.map((tech, idx) => (
                <motion.div
                  key={tech.name}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  whileHover={{ y: -2 }}
                  className="rounded-2xl border border-black/8 dark:border-white/8 bg-zinc-50/90 dark:bg-zinc-950/75 p-3.5 transition-colors hover:border-violet-500/35 lg:flex lg:flex-col lg:justify-center"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                      {tech.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-black/5 dark:bg-white/8 px-2 py-0.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                      {tech.category}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
                    {tech.verifiedIn}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Contact & Portfolio Sharing Section */}
      <section id="contact" className="mx-auto max-w-6xl px-4 sm:px-6 scroll-mt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
        >
          <SpotlightCard
            spotlightColor="rgba(6, 182, 212, 0.16)"
            className="relative overflow-hidden rounded-3xl border border-black/10 dark:border-white/12 bg-white/85 dark:bg-zinc-900/70 p-5 sm:p-10 backdrop-blur-xl shadow-2xl"
          >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-gradient-to-tr from-violet-600/20 via-blue-500/20 to-cyan-500/20 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">
                Connect & Share
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Let&apos;s Build Something Amazing.
              </h2>
              <p className="mt-3 max-w-xl text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Looking to collaborate on a mobile application, modern web
                platform, or product idea? Share this portfolio with your team
                or connect through the channels below.
              </p>

              {/* Configured Contact Channels (unconfigured ones are automatically hidden) */}
              {configuredChannels.length > 0 && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {configuredChannels.map((channel) => {
                    const Icon = channel.icon;
                    return (
                      <a
                        key={channel.label}
                        href={channel.href}
                        target={channel.external ? "_blank" : undefined}
                        rel={channel.external ? "noopener noreferrer" : undefined}
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-black/8 dark:border-white/10 bg-zinc-50/90 dark:bg-zinc-950/80 p-4 hover:border-violet-500/40 transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${channel.accent}`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                              {channel.label}
                            </div>
                            <div className="truncate text-sm font-semibold text-zinc-950 dark:text-white">
                              {channel.value}
                            </div>
                          </div>
                        </div>
                        <ExternalLink className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-violet-500 transition-colors" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Share Portfolio Card */}
            <div className="lg:col-span-5 rounded-2xl border border-black/8 dark:border-white/10 bg-zinc-50/90 dark:bg-zinc-950/85 p-5 sm:p-6">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
                <Share2 className="h-4 w-4 text-cyan-500" />
                <span>Share This Portfolio</span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                Send this studio showcase to friends, clients, recruiters, or
                potential employers.
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={copyPortfolioLink}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 dark:bg-white px-4 py-3 text-sm font-semibold text-white dark:text-zinc-950 hover:opacity-90 active:scale-[0.99] transition-all"
                >
                  {copiedPortfolio ? (
                    <>
                      <Check className="h-4 w-4 text-violet-400 dark:text-violet-600" />
                      <span>Portfolio Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Portfolio Link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-zinc-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                  <Send className="h-3.5 w-3.5 text-violet-500" />
                  <span>Share via Device Sheet</span>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 pt-4 border-t border-black/8 dark:border-white/8 text-xs">
                <span className="text-zinc-500 dark:text-zinc-400">
                  Quick share:
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${shareTextEncoded}%20${shareUrlEncoded}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-black/8 dark:border-white/10 px-2.5 py-1 font-medium text-zinc-700 dark:text-zinc-300 hover:border-violet-500/40 hover:text-violet-500 transition-colors"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrlEncoded}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-black/8 dark:border-white/10 px-2.5 py-1 font-medium text-zinc-700 dark:text-zinc-300 hover:border-blue-500/40 hover:text-blue-500 transition-colors"
                  >
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </div>
          </SpotlightCard>
        </motion.div>
      </section>
    </div>
  );
}
