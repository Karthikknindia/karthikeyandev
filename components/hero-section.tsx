"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownToLine, ArrowUpRight, Check, Code2, Layers, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { developerConfig, getPortfolioStats, type MobileAppProject } from "@/data/portfolio";
import { useMobileApps } from "@/components/app-catalog-provider";
import { AnimatedCounter } from "@/components/animated-primitives";
import { cn, formatBytes } from "@/lib/utils";
import styles from "./hero-section.module.css";
import { AppReleaseBadge } from "@/components/app-release-notice";

export function HeroSection({ onSelectDownload }: { onSelectDownload: (app: MobileAppProject) => void }) {
  const mobileApps = useMobileApps();
  const [activeIndex, setActiveIndex] = useState(0);
  const app = mobileApps[activeIndex];
  const stats = getPortfolioStats(mobileApps);
  const reduceMotion = useReducedMotion();

  return (
    <section id="home" className={styles.hero}>
      <div aria-hidden="true" className={styles.grid} />
      <div className={styles.container}>
        <div className={styles.intro}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className={styles.eyebrow}><span className={styles.statusDot} /> INDEPENDENT DEVELOPER & CREATOR</div>
            <h1 className={styles.heading}>
              <span className={styles.line}>Small ideas.</span>
              <span className={styles.line}>Real-world</span>
              <span className={styles.impact}>impact.<svg viewBox="0 0 360 20" aria-hidden="true"><motion.path d="M4 13 Q175 -7 352 10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 0.65 }} /></svg></span>
            </h1>
            <p className={styles.description}>Hey, I’m <strong>{developerConfig.name}.</strong> I turn everyday problems into thoughtful apps and web experiences. Built with purpose. Crafted with care.</p>
            <div className={styles.actions}>
              <Link href="/#projects-explorer" className="studio-button">Explore my work <ArrowUpRight size={18} /></Link>
              <Link href="/#about" className={styles.aboutLink}>A little about me <ArrowUpRight size={16} /></Link>
            </div>
            <div className={styles.heroNote}><span className={styles.avatar}><Image src={developerConfig.profilePhoto} alt="Karthikeyan" fill sizes="32px" className="object-cover" /></span><span>One developer. A world of possibilities.</span></div>
          </motion.div>
          <motion.div className={styles.studio} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }}>
            <div className={styles.studioTop}><span><span className={styles.liveDot} /> THE PRODUCT PLAYGROUND</span><span className={styles.edition}>VOL. 01 / {String(activeIndex + 1).padStart(2, "0")}</span></div>
            <div className={styles.canvas} style={{ "--product-accent": app.theme.accentHex } as CSSProperties}>
              <div className={styles.orbitOuter} aria-hidden="true" />
              <div className={styles.orbitInner} aria-hidden="true" />
              <div className={styles.crosshair} aria-hidden="true">+</div>
              <motion.div className={cn(styles.floatingTag, styles.tagTop)} animate={reduceMotion ? {} : { y: [0, -7, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}><Code2 size={15} /><span>Thoughtfully engineered</span><span className={styles.tagDot} /></motion.div>
              <motion.div className={cn(styles.floatingTag, styles.tagBottom)} animate={reduceMotion ? {} : { y: [0, 7, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}><Layers size={15} /><span>Ideas → shipped products</span></motion.div>
              <div className={styles.productCenter}>
                <AnimatePresence mode="wait">
                  <motion.div key={app.slug} className={styles.productIcon} initial={{ opacity: 0, scale: 0.7, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: -8 }} exit={{ opacity: 0, scale: 0.8, rotate: 8 }} transition={{ type: "spring", stiffness: 220, damping: 22 }}>
                    <Image src={app.icon} alt={`${app.name} app icon`} fill sizes="120px" className="object-cover" />
                  </motion.div>
                </AnimatePresence>
                <span className={styles.productHalo} aria-hidden="true" />
              </div>
              <span className={styles.canvasLabel}><Sparkles size={12} /> MADE FOR EVERYDAY LIFE</span>
              <span className={styles.canvasCoords} aria-hidden="true">{String(activeIndex + 1).padStart(2, "0")} / {String(mobileApps.length).padStart(2, "0")}</span>
            </div>
            <div className={styles.productInfo}>
              <AnimatePresence mode="wait">
                <motion.div key={app.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                  <div className={styles.productTitle}><div><span className={styles.productType}>ANDROID APP · V{app.version}</span><h2>{app.name}</h2></div><Link href={`/apps/${app.slug}`} aria-label={`View ${app.name} details`} className={styles.roundLink}><ArrowUpRight size={22} /></Link></div>
                  <p className={styles.tagline}>{app.tagline}</p>
                  <AppReleaseBadge app={app} className="mt-3" />
                  <div className={styles.productFeatures}>{app.features.slice(0, 2).map(feature => <span key={feature}><Check size={12} />{feature}</span>)}</div>
                </motion.div>
              </AnimatePresence>
              <div className={styles.productDock}><div className={styles.switcher} role="group" aria-label="Choose an app to preview">{mobileApps.map((item, index) => <button type="button" key={item.slug} onClick={() => setActiveIndex(index)} aria-label={`Preview ${item.name}`} aria-pressed={index === activeIndex} className={cn(styles.appTab, index === activeIndex && styles.appTabActive)}><Image src={item.icon} alt="" fill sizes="34px" className="object-cover" /></button>)}</div><button type="button" onClick={() => onSelectDownload(app)} className={styles.download}><ArrowDownToLine size={15} /><span>Get the app <small>{formatBytes(app.fileSizeBytes)}</small></span></button></div>
            </div>
          </motion.div>
        </div>
        <motion.div className={styles.bottomBar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }}>
          <a href="#projects-explorer" className={styles.scrollHint}><span><ArrowDown size={17} /></span> SCROLL TO EXPLORE</a>
          <div className={styles.stats}>{[{ value: stats.mobileAppCount, label: "Android apps" }, { value: stats.websiteCount, label: "Live websites" }, { value: stats.totalProjects, label: "Ideas brought to life" }].map(stat => <div key={stat.label} className={styles.stat}><span>{stat.value < 10 && "0"}<AnimatedCounter value={stat.value} /></span><p>{stat.label}</p></div>)}</div>
        </motion.div>
      </div>
      <div className={styles.techStrip}><div className={styles.techTrack}>{[0, 1].map(copy => <div className={styles.techGroup} key={copy} aria-hidden={copy === 1}>{["React Native", "Next.js", "TypeScript", "Firebase", "Artificial Intelligence", "Thoughtful Design"].map(tech => <span key={tech}><span className={styles.techStar}>✳</span>{tech}</span>)}</div>)}</div></div>
    </section>
  );
}
