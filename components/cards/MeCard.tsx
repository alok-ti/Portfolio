"use client";

import { motion } from "motion/react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { education, certifications, experience, personalInfo } from "@/data/portfolio";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

/**
 * MeCard — bio card: introduction, philosophy, and a compact
 * experience timeline (skill: structured bio card for "Me").
 */
export default function MeCard() {
  return (
    <motion.section
      aria-label="About me"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_ENTER, delay: 0.12 }}
      className="card-soft p-6 md:p-8"
    >
      <p className="text-base leading-relaxed text-ink md:text-lg">
        {personalInfo.shortBio}
      </p>
      <p className="mt-4 border-l-2 border-accent/40 pl-4 text-[15px] italic leading-relaxed text-muted">
        “{personalInfo.philosophy}”
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <span className="pill-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-muted">
          <MapPin size={13} aria-hidden="true" />
          {personalInfo.location}
        </span>
        <a
          href={personalInfo.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pill-soft hover-lift inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-accent hover:bg-accent-soft"
        >
          Résumé <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>

      <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
        Experience
      </h3>
      <ol className="mt-4 space-y-5">
        {experience.map((item, index) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              ease: EASE_ENTER,
              delay: 0.18 + Math.min(index, 8) * 0.06,
            }}
            className="relative border-l border-hairline pl-5"
          >
            <span
              aria-hidden="true"
              className="absolute top-1.5 -left-[5px] h-2.5 w-2.5 rounded-full border-2 border-accent bg-surface"
            />
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h4 className="text-[15px] font-semibold text-ink">
                {item.role}
              </h4>
              <span className="text-sm text-accent">{item.company}</span>
              <span className="metric ml-auto text-xs text-muted">
                {item.period}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              {item.employmentType} · {item.location}
            </p>
            <ul className="mt-2 space-y-1.5">
              {item.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="text-sm leading-relaxed text-muted"
                >
                  {highlight}
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ol>

      <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
        Education
      </h3>
      <ol className="mt-4 space-y-4">
        {education.map((item, index) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              ease: EASE_ENTER,
              delay: 0.3 + Math.min(index, 8) * 0.06,
            }}
            className="relative border-l border-hairline pl-5"
          >
            <span
              aria-hidden="true"
              className="absolute top-1.5 -left-[5px] h-2.5 w-2.5 rounded-full border-2 border-accent bg-surface"
            />
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h4 className="text-[15px] font-semibold text-ink">{item.degree}</h4>
              <span className="metric ml-auto text-xs text-muted">{item.period}</span>
            </div>
            <p className="mt-0.5 text-sm text-accent">{item.school}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{item.detail}</p>
          </motion.li>
        ))}
      </ol>

      <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
        Certifications
      </h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {certifications.map((cert, index) => (
          <motion.li
            key={cert}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.4,
              ease: EASE_ENTER,
              delay: 0.36 + Math.min(index, 8) * 0.06,
            }}
            className="pill-soft px-3 py-1.5 text-xs font-medium text-muted"
          >
            {cert}
          </motion.li>
        ))}
      </ul>
    </motion.section>
  );
}
