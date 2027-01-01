"use client";

import { Card } from "./ui/Card";
import { motion } from "framer-motion";
import {
  Calendar,
  ChevronDown,
  Crosshair,
  Map as MapIcon,
  MonitorSmartphone,
  Puzzle,
  Ship,
  ShoppingCart,
  Sparkles,
  Swords,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const FEATURE_ITEMS: { key: string; Icon: LucideIcon; col: string }[] = [
  { key: "realTimeTask", Icon: Crosshair, col: "md:col-span-2" },
  { key: "combat", Icon: Swords, col: "md:col-span-1" },
  { key: "puzzleSolver", Icon: Puzzle, col: "md:col-span-1" },
  { key: "openWorld", Icon: MapIcon, col: "md:col-span-2" },
  { key: "blueprints", Icon: ShoppingCart, col: "md:col-span-2" },
  { key: "essenceFilter", Icon: Sparkles, col: "md:col-span-1" },
  { key: "dijiang", Icon: Ship, col: "md:col-span-1" },
  { key: "dailyRewards", Icon: Calendar, col: "md:col-span-2" },
  { key: "crossPlatform", Icon: MonitorSmartphone, col: "md:col-span-3" },
];

export default function Features() {
  const { t } = useTranslation();
  const listRef = useRef<HTMLUListElement>(null);
  const [allExpanded, setAllExpanded] = useState(false);

  function toggleAll() {
    listRef.current?.querySelectorAll("details").forEach((item) => {
      item.open = !allExpanded;
    });
  }

  function syncExpanded() {
    setAllExpanded(!listRef.current?.querySelector("details:not([open])"));
  }

  const features = FEATURE_ITEMS.map(({ key, Icon, col }) => ({
    key,
    Icon,
    title: t(`features.items.${key}.title`),
    summary: t(`features.items.${key}.summary`),
    desc: t(`features.items.${key}.desc`),
    detail: t(`features.items.${key}.detail`),
    col,
  }));
  return (
    <section className="relative z-10 px-6 py-20">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-6 flex flex-wrap items-start justify-between gap-x-3 md:mb-16 md:block"
        >
          <div>
            <h2 className="font-heading mb-4 text-4xl font-bold md:text-6xl max-md:[&:lang(en)]:text-[clamp(1.25rem,6.4vw,2.25rem)]">
              {t("features.title")}
            </h2>
            <div className="h-1 w-20 rounded-full bg-[#c49102] dark:bg-[#FFE600]" />
          </div>
          <button
            type="button"
            onClick={toggleAll}
            className="ml-auto min-h-11 min-w-[6em] cursor-pointer text-right text-[15px] font-semibold text-[#00687a] focus-visible:outline-2 focus-visible:outline-offset-2 md:hidden dark:text-[#00F0FF]"
          >
            {t(allExpanded ? "features.collapseAll" : "features.expandAll")}
          </button>
        </motion.div>

        <ul
          ref={listRef}
          className="border-t border-[#cdd2d1] md:hidden dark:border-white/20"
        >
          {features.map(({ key, Icon, title, summary, detail }) => (
            <li
              key={key}
              className="border-b border-[#d6d9d9] dark:border-white/20"
            >
              <details className="group" onToggle={syncExpanded}>
                <summary className="flex min-h-20 cursor-pointer list-none items-center gap-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00687a] dark:focus-visible:outline-[#00F0FF] [&::-webkit-details-marker]:hidden">
                  <Icon className="shrink-0 text-[#805d00] dark:text-[#FFE600]" />
                  <span>
                    <strong className="block text-[17px] group-open:text-[#00687a] dark:group-open:text-[#00F0FF]">
                      {title}
                    </strong>
                    <small className="block text-[13px] leading-relaxed text-[#4e555a] dark:text-white/70">
                      {summary}
                    </small>
                  </span>
                  <ChevronDown
                    size={18}
                    className="ml-auto shrink-0 text-[#4c5354] group-open:rotate-180 dark:text-white/70"
                  />
                </summary>
                <p className="mr-2.5 ml-9 pb-4.5 text-[15px] leading-[1.7] wrap-anywhere text-[#24292c] dark:text-white/90">
                  {detail}
                </p>
              </details>
            </li>
          ))}
        </ul>

        <div className="hidden gap-6 md:grid md:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.key}
              className={f.col}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              viewport={{ once: true }}
            >
              <Card className="group flex h-full min-h-[240px] flex-col justify-between">
                <div className="mb-6 w-fit rounded-lg border border-black/5 bg-black/5 p-3 backdrop-blur-md transition-colors group-hover:border-[#c49102]/50 dark:border-white/5 dark:bg-white/5 dark:group-hover:border-[#FFE600]/50">
                  <f.Icon
                    className="text-[#c49102] dark:text-[#FFE600]"
                    size={32}
                  />
                </div>
                <div>
                  <h3 className="font-heading mb-1 text-2xl font-bold text-black transition-colors group-hover:text-[#c49102] dark:text-white dark:group-hover:text-[#FFE600]">
                    {f.title}
                  </h3>
                  <p className="mb-3 font-mono text-xs tracking-wider text-[#c49102] uppercase dark:text-[#FFE600]">
                    {f.desc}
                  </p>
                  <p className="text-sm leading-relaxed text-black/70 dark:text-white/60">
                    {f.detail}
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
