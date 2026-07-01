/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { useApp } from "../../context/AppContext";
import { LanguageCode } from "../../types";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const Header: React.FC = () => {
  const { language, setLanguage, translations } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  // Monitor scroll state to apply beautiful dynamic glassmorphism and size reduction
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle click outside to close language dropdown
  useEffect(() => {
    if (!isLangOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("#lang-dropdown-container")) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isLangOpen]);

  const languages: { code: LanguageCode; label: string; flag: string }[] = [
    { code: "bg", label: "Български", flag: "BG" },
    { code: "en", label: "English", flag: "EN" },
    { code: "ua", label: "Українська", flag: "UA" },
    { code: "ru", label: "Русский", flag: "RU" },
  ];

  const currentLang = languages.find((l) => l.code === language) || languages[0];

  return (
    <header
      id="main-header"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "py-3 glassmorphism shadow-sm"
          : "py-5 bg-transparent"
      }`}
    >
      <div className="max-w-md mx-auto px-5 flex items-center justify-end relative h-12">
        {/* Center: Logo / Title absolutely positioned for precise horizontal centering */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center select-none z-10">
          <h1 className={`font-serif italic text-2xl sm:text-3xl tracking-tighter transition-all duration-300 ${
            isScrolled 
              ? "text-brand-olive-dark" 
              : "text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] font-semibold"
          }`}>
            Barbara
          </h1>
          <p className={`font-sans text-[8px] tracking-widest uppercase font-bold mt-0.5 transition-all duration-300 ${
            isScrolled 
              ? "text-brand-gold-dark" 
              : "text-brand-beige-light drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.85)] font-extrabold"
          }`}>
            {translations.heroTagline}
          </p>
        </div>

        {/* Right: Compact Language Selector */}
        <div className="flex items-center justify-end z-10" id="lang-dropdown-container">
          <div className="relative">
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all duration-200 select-none ${
                isScrolled
                  ? "bg-white border-brand-stone-medium text-brand-olive-dark hover:bg-brand-stone-light"
                  : "bg-white/15 border-white/20 text-white hover:bg-white/25 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
              }`}
              aria-expanded={isLangOpen}
              aria-haspopup="listbox"
            >
              <span>{currentLang.flag}</span>
              <ChevronDown className={`w-3 h-3 opacity-80 transition-transform duration-200 ${isLangOpen ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {isLangOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className={`absolute right-0 mt-2 w-36 rounded-2xl shadow-xl border overflow-hidden z-50 ${
                    isScrolled
                      ? "bg-white border-brand-stone-medium text-brand-olive-dark"
                      : "bg-brand-olive-dark/95 backdrop-blur-md border-white/10 text-brand-stone-light"
                  }`}
                  role="listbox"
                >
                  <div className="p-1.5 space-y-0.5">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setIsLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          language === lang.code
                            ? isScrolled
                              ? "bg-brand-olive-light text-brand-olive-dark font-semibold"
                              : "bg-white/15 text-white font-semibold"
                            : isScrolled
                              ? "hover:bg-brand-stone-light/70 text-brand-olive-medium/90"
                              : "hover:bg-white/5 text-brand-stone-light/80"
                        }`}
                        role="option"
                        aria-selected={language === lang.code}
                      >
                        <span>{lang.label}</span>
                        <span className="text-[10px] font-bold opacity-60">{lang.flag}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};
