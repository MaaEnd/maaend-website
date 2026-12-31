"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Book, Languages, Users } from "lucide-react";
import { Button } from "./ui/Button";
import { useTranslation } from "react-i18next";
import { ThemeToggle } from "./ThemeToggle";
import { GITHUB_URLS } from "../constants";
import { useQQGroups } from "../hooks/useQQGroups";

export default function Header() {
  const { t, i18n } = useTranslation();
  const qqGroups = useQQGroups();

  const toggleLanguage = () => {
    const newLang = i18n.language === "zh" ? "en" : "zh";
    i18n.changeLanguage(newLang);
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "circOut" }}
      className="fixed top-0 right-0 left-0 z-50 flex items-center justify-between border-b border-[#E2E2E2] bg-[#F9F9F9]/80 px-6 py-4 backdrop-blur-md dark:border-white/5 dark:bg-[#030305]/50"
    >
      <div className="flex items-center gap-4">
        <span className="font-heading text-xl font-bold tracking-tight text-black dark:text-white">
          MaaEnd
        </span>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <nav className="flex items-center gap-6">
          <Link
            href={GITHUB_URLS.REPO}
            className="hidden items-center gap-2 font-mono text-sm text-black/80 transition-colors hover:text-[#805d00] md:flex dark:text-white/80 dark:hover:text-[#FFE600]"
          >
            <Image
              src="/github.svg"
              alt=""
              width={16}
              height={16}
              className="dark:invert"
            />
            {t("header.github")}
          </Link>
          <Link
            href={
              i18n.language === "en" ? GITHUB_URLS.DOCS_EN : GITHUB_URLS.DOCS
            }
            className="-my-1 flex min-h-11 items-center gap-2 font-mono text-sm text-black/80 transition-colors hover:text-[#805d00] dark:text-white/80 dark:hover:text-[#FFE600]"
          >
            <Book size={16} /> {t("header.docs")}
          </Link>
          <Link
            href={qqGroups.user.link}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 font-mono text-sm text-black/80 transition-colors hover:text-[#805d00] md:flex dark:text-white/80 dark:hover:text-[#FFE600]"
          >
            <Users size={16} /> {t("header.qqGroup")}
          </Link>
        </nav>

        <div className="hidden h-6 w-px bg-[#E2E2E2] md:block dark:bg-white/10" />

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-9 w-9 rounded-full border-[#E2E2E2] p-0 hover:border-[#c49102] hover:text-[#c49102] dark:border-white/10 dark:hover:border-[#ffd000] dark:hover:text-[#ffd000]"
            onClick={toggleLanguage}
            title={i18n.language === "zh" ? "Switch to English" : "切换到中文"}
          >
            <Languages size={16} />
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </motion.header>
  );
}
