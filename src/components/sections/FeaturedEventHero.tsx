/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import { X, Sparkles } from "lucide-react";

export const FeaturedEventHero: React.FC = () => {
  const { translations, setIsReservationOpen } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ESC key support for closing the modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
      }
    };
    if (isModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  // Handle reserve click: scroll smoothly and trigger modal open
  const handleReserveClick = () => {
    setIsModalOpen(false);
    setIsReservationOpen(true);
    
    // Smooth scroll to the existing contact/reservation section
    const section = document.getElementById("contact-info-section");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const posterUrl = "https://scontent.fvar1-1.fna.fbcdn.net/v/t39.30808-6/724790002_122106009801318439_6795804719337189758_n.jpg?stp=dst-jpg_tt6&cstp=mx1024x1536&ctp=s1024x1536&_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=oM-j9_-mQb0Q7kNvwGJl8j8&_nc_oc=Adp6EaRPfm0bh-4mGmezqU8WEs678vTYAKSbRKWDjJp83e9qeWf2N81TaUMXCZca-fU&_nc_zt=23&_nc_ht=scontent.fvar1-1.fna&_nc_gid=tNr1lMzqBedN_yvtF1jX4A&_nc_ss=7b2a8&oh=00_AQCZ54Nl9XHYQR51kJpe8v5-_s0Xyvy017_K48fGGMdCWQ&oe=6A4A15E8";

  return (
    <>
      {/* COMPACT PREMIUM EVENT ANNOUNCEMENT CARD */}
      <motion.section
        id="featured-event-section"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="py-3 px-4 w-full max-w-4xl mx-auto"
      >
        <div className="w-full bg-white rounded-3xl border border-brand-olive-dark/5 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-stretch md:h-36">
            
            {/* 1. Small Event Poster Left */}
            <div 
              className="relative shrink-0 w-full md:w-28 bg-brand-stone-light/40 overflow-hidden cursor-pointer group flex items-center justify-center border-b md:border-b-0 md:border-r border-brand-stone-medium/20 h-44 md:h-full"
              onClick={() => setIsModalOpen(true)}
            >
              <img
                src={posterUrl}
                alt={translations.eventTitle}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-brand-olive-dark/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="bg-white/95 backdrop-blur-sm text-[10px] font-bold tracking-widest uppercase text-brand-olive-dark px-2.5 py-1.5 rounded-lg shadow">
                  {translations.viewDetails}
                </span>
              </div>
            </div>

            {/* 2. Middle: Content details */}
            <div className="flex-1 p-5 md:py-3 md:px-6 flex flex-col justify-center space-y-1.5 text-left">
              {/* Event Title */}
              <h3 
                className="font-serif font-extrabold text-base md:text-lg text-brand-olive-dark tracking-tight leading-tight flex items-center gap-1.5 cursor-pointer hover:text-brand-gold-dark transition-colors"
                onClick={() => setIsModalOpen(true)}
              >
                {translations.eventTitle}
              </h3>
              
              {/* Event Metadata: Date & Venue */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-[11px] md:text-xs text-brand-olive-medium font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <span className="text-brand-gold">📅</span>
                  {translations.eventDateTimeShort}
                </span>
                <span className="hidden md:inline text-brand-stone-medium/60">•</span>
                <span className="flex items-center gap-1.5">
                  <span className="text-brand-gold">📍</span>
                  {translations.eventVenueShort}
                </span>
              </div>

              {/* Event Short Description */}
              <p className="font-sans text-xs text-brand-charcoal/80 leading-relaxed font-medium pt-0.5">
                {translations.eventDescShort}
              </p>
            </div>

            {/* 3. Right: Dual CTA Buttons */}
            <div className="shrink-0 p-5 md:p-3.5 flex flex-row md:flex-col justify-center gap-2 border-t md:border-t-0 md:border-l border-brand-stone-medium/20 bg-brand-stone-light/15 md:w-44 select-none">
              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => setIsModalOpen(true)}
                className="flex-1 py-2.5 px-4 bg-brand-stone-medium/35 hover:bg-brand-stone-medium/60 text-brand-olive-dark text-[11px] font-bold rounded-xl transition-all uppercase tracking-wider text-center"
              >
                {translations.eventLearnMore}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                onClick={handleReserveClick}
                className="flex-1 py-2.5 px-4 bg-brand-olive-dark hover:bg-brand-olive-medium text-brand-stone-light text-[11px] font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider border border-brand-gold/10"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-gold animate-pulse" />
                <span>{translations.eventReserveShort}</span>
              </motion.button>
            </div>

          </div>
        </div>
      </motion.section>

      {/* COMPACT DETAIL MODAL WINDOW */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Blurred background overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-brand-olive-dark/45 backdrop-blur-md"
            />

            {/* Centered Modal Content Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              className="relative w-full max-w-md bg-brand-stone-light rounded-[2rem] shadow-2xl border border-brand-olive-dark/10 overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              {/* Close Button */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/95 text-brand-olive-dark shadow hover:bg-white transition-colors border border-brand-olive-dark/5"
                aria-label={translations.closeBtn}
              >
                <X className="w-4 h-4" />
              </button>

              {/* Scrollable details container */}
              <div className="overflow-y-auto no-scrollbar p-6 sm:p-8 space-y-6">
                
                {/* Visual Header */}
                <div className="flex flex-col items-center text-center space-y-3 pt-3 select-none">
                  <div className="w-11 h-11 rounded-full bg-brand-gold/10 flex items-center justify-center">
                    <span className="text-xl">🎹</span>
                  </div>
                  <h3 className="font-serif font-extrabold text-xl sm:text-2xl text-brand-olive-dark leading-snug px-2">
                    {translations.eventModalTitle}
                  </h3>
                  <div className="w-8 h-[1px] bg-brand-gold/40" />
                </div>

                {/* Event Description Blocks */}
                <div className="space-y-4 font-medium leading-relaxed text-brand-charcoal text-center">
                  <p className="font-serif italic text-sm text-brand-olive-dark/90 leading-relaxed px-1">
                    {translations.eventModalDesc1}
                  </p>
                  
                  {/* Bullets Group */}
                  <div className="space-y-2 bg-white/50 p-4 rounded-2xl border border-brand-stone-medium/20 text-xs text-brand-charcoal/90 font-semibold inline-block text-left mx-auto">
                    <div className="flex items-center gap-2.5">
                      <span>{translations.eventModalBullet1}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span>{translations.eventModalBullet2}</span>
                    </div>
                  </div>
                </div>

                {/* Localized Event Info Bullet List */}
                <div className="bg-brand-stone-medium/20 rounded-2xl p-4 space-y-2.5 border border-brand-stone-medium/30 max-w-xs mx-auto text-xs font-bold text-brand-olive-dark">
                  {/* Date Bullet */}
                  <div className="flex items-center gap-2.5">
                    <span>📅 {translations.eventDate}</span>
                  </div>

                  {/* Time Bullet */}
                  <div className="flex items-center gap-2.5">
                    <span>🕢 {translations.eventTime}</span>
                  </div>

                  {/* Location Bullet */}
                  <div className="flex items-center gap-2.5">
                    <span>📍 {translations.eventLocation}</span>
                  </div>
                </div>

                {/* Welcoming Footer Statement */}
                <p className="text-center font-serif text-brand-gold-dark font-extrabold text-base italic tracking-wide">
                  {translations.eventModalExpect}
                </p>

              </div>

              {/* Modal Footer (Actions) */}
              <div className="p-5 bg-brand-stone-medium/15 border-t border-brand-stone-medium/30 flex gap-3 shrink-0">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 px-4 bg-white hover:bg-brand-stone-light text-brand-olive-dark text-[11px] font-bold rounded-xl border border-brand-stone-medium transition-all uppercase tracking-wider"
                >
                  {translations.closeBtn}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleReserveClick}
                  className="flex-1 py-3 px-4 bg-brand-olive-dark hover:bg-brand-olive-medium text-brand-stone-light text-[11px] font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider border border-brand-gold/10"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand-gold animate-pulse" />
                  <span>{translations.eventReserveShort}</span>
                </motion.button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
