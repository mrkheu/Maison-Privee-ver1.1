import React, { useState, useEffect } from 'react';
import { routeConsultantByDemand } from '../utils/contactRouter';
import { ConsultantHotline } from '../types';
import { useSiteContent } from '../context/SiteContentContext';

interface FloatingActionsProps {
  onOpenBooking: () => void;
  onOpenBrochure: () => void;
  onOpenChatbot: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  onOpenBooking,
  onOpenBrochure,
  onOpenChatbot,
}) => {
  const { content } = useSiteContent();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeConsultant, setActiveConsultant] = useState<ConsultantHotline>(() => {
    return routeConsultantByDemand().consultant;
  });

  const displayPhone = content.contactHotline || activeConsultant.phone;
  const displayPhoneRaw = (content.contactHotline || activeConsultant.phoneRaw).replace(/\s+/g, '');
  const displayZaloPhone = (content.contactZalo || activeConsultant.zaloPhone).replace(/\s+/g, '');

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-2">
      {/* AI Chatbot Concierge Pill with load-balancing highlight */}
      <button
        onClick={onOpenChatbot}
        className="flex items-center gap-2.5 bg-gradient-to-r from-[#162031] via-[#1f304d] to-[#162031] text-[#E3C285] px-4 py-2.5 shadow-2xl border border-[#E3C285] hover:border-white transition-all group rounded-full cursor-pointer animate-pulse hover:animate-none"
        title="Trợ lý AI & Tự động điều phối Hotline Zalo"
      >
        <div className="relative">
          <span className="material-symbols-outlined text-xl text-[#E3C285]">smart_toy</span>
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border border-[#162031]" />
        </div>
        <div className="text-left">
          <div className="font-label-caps text-[11px] sm:text-xs font-bold tracking-wider text-white">
            AI TƯ VẤN & ĐIỀU PHỐI HOTLINE
          </div>
          <div className="text-[9px] text-[#E3C285]/90 font-sans flex items-center gap-1">
            <span>Chuyên viên trực • Zalo tức thì</span>
          </div>
        </div>
      </button>

      {/* Realtime Firestore Hotline Call Pill */}
      <a
        href={`tel:${displayPhoneRaw}`}
        className="flex items-center gap-2 bg-[#162031] text-[#E3C285] px-3.5 py-2 shadow-2xl border border-[#E3C285]/50 hover:bg-black hover:border-[#FFFFFF] transition-all group rounded-sm"
        title={`Hotline trực tuyến: ${displayPhone}`}
      >
        <span className="material-symbols-outlined text-base text-[#E3C285]">call</span>
        <span className="font-label-caps text-xs font-semibold tracking-wider">
          HOTLINE: {displayPhone}
        </span>
      </a>

      {/* Realtime Firestore Zalo Direct Contact Pill */}
      <a
        href={`https://zalo.me/${displayZaloPhone}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 bg-[#0068FF] text-white px-3.5 py-2 shadow-2xl hover:bg-[#0052cc] transition-all font-label-caps text-xs font-semibold tracking-wider group rounded-sm border border-white/20"
        title={`Chat Zalo trực tiếp: ${displayZaloPhone}`}
      >
        <div className="w-4 h-4 rounded-full bg-white text-[#0068FF] flex items-center justify-center font-bold text-[9px] tracking-tighter">
          Zalo
        </div>
        <span>ZALO CHUYÊN VIÊN TRỰC</span>
      </a>

      {/* Book a viewing fast pill */}
      <button
        onClick={onOpenBooking}
        className="flex items-center gap-2 bg-[#E3C285] text-[#162031] px-3.5 py-2 shadow-2xl hover:bg-[#FFFFFF] transition-all font-label-caps text-xs font-bold tracking-wider group rounded-sm cursor-pointer"
        title="Đặt lịch tham quan nhà mẫu"
      >
        <span className="material-symbols-outlined text-base">calendar_month</span>
        <span>ĐẶT LỊCH VIP</span>
      </button>

      {/* Scroll to Top */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-8 h-8 sm:w-9 sm:h-9 bg-[#162031]/90 text-[#E3C285] border border-[#E3C285]/40 hover:bg-[#162031] flex items-center justify-center transition-all shadow-lg backdrop-blur-md rounded-sm cursor-pointer"
          aria-label="Back to top"
        >
          <span className="material-symbols-outlined text-lg">arrow_upward</span>
        </button>
      )}
    </div>
  );
};

