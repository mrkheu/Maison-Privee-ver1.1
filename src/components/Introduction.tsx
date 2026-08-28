import React from 'react';
import { PROJECT_INFO } from '../data/propertyData';
import { useSiteContent } from '../context/SiteContentContext';

interface IntroductionProps {
  onOpenImageModal: (url: string, title: string) => void;
}

export const Introduction: React.FC<IntroductionProps> = ({ onOpenImageModal }) => {
  const { content } = useSiteContent();
  const mainImage = content.introImage;

  return (
    <section className="py-24 md:py-32 bg-[#fbf9f4] px-5 md:px-20" id="gioi-thieu">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        {/* Left text column */}
        <div className="order-2 md:order-1">
          <div className="text-[#735b28] font-label-caps text-xs uppercase tracking-widest mb-3">
            {content.introCategory || 'TỔNG QUAN DỰ ÁN'}
          </div>
          <h2 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl text-[#162031] mb-8 relative inline-block">
            {content.introTitle || 'Dấu Ấn Tinh Hoa'}
            <span className="absolute -bottom-2 left-0 w-1/3 h-0.5 bg-[#E3C285]" />
          </h2>

          <p className="font-body-md text-[#4d463a] mb-6 leading-relaxed text-base md:text-lg whitespace-pre-line">
            {content.introParagraph1}
          </p>

          <p className="font-body-md text-[#4d463a] mb-8 leading-relaxed whitespace-pre-line">
            {content.introParagraph2}
          </p>

          {/* Key Stat Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-8 border-t border-[#E3C285]/30">
            <div>
              <div className="font-headline-md text-3xl md:text-4xl text-[#735b28] mb-1 font-semibold">
                {content.introStat1Number}
              </div>
              <div className="font-label-caps text-xs text-[#4d463a] uppercase">
                {content.introStat1Label}
              </div>
            </div>
            <div>
              <div className="font-headline-md text-3xl md:text-4xl text-[#735b28] mb-1 font-semibold">
                {content.introStat2Number}
              </div>
              <div className="font-label-caps text-xs text-[#4d463a] uppercase">
                {content.introStat2Label}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="font-headline-md text-3xl md:text-4xl text-[#735b28] mb-1 font-semibold">
                {content.introStat3Number}
              </div>
              <div className="font-label-caps text-xs text-[#4d463a] uppercase">
                {content.introStat3Label}
              </div>
            </div>
          </div>

          {/* Developers Badge Strip */}
          <div className="mt-8 p-4 bg-[#f0eee9] border border-[#E3C285]/20 flex flex-wrap items-center gap-4 text-xs text-[#555f72]">
            <span className="font-semibold text-[#162031] uppercase tracking-wider">Liên doanh phát triển:</span>
            <span className="bg-[#FFFFFF] px-3 py-1 border border-[#d0c5b5]">CapitaLand</span>
            <span className="bg-[#FFFFFF] px-3 py-1 border border-[#d0c5b5]">Mitsubishi Estate</span>
            <span className="bg-[#FFFFFF] px-3 py-1 border border-[#d0c5b5]">Nomura Real Estate</span>
          </div>
        </div>

        {/* Right image column */}
        <div className="order-1 md:order-2 relative aspect-[4/5] md:aspect-square group">
          <img
            className="w-full h-full object-cover shadow-2xl transition-transform duration-700 group-hover:scale-[1.01]"
            alt="Maison Privee architectural rendering in Ciputra Hanoi"
            src={mainImage}
          />
          <button
            onClick={() => onOpenImageModal(mainImage, 'Phối cảnh kiến trúc tổng thể Maison Privée Ciputra')}
            className="absolute top-4 right-4 bg-[#162031]/80 text-[#E3C285] p-3 backdrop-blur-md hover:bg-[#162031] transition-all opacity-0 group-hover:opacity-100 shadow-md flex items-center gap-1.5 text-xs font-label-caps"
            type="button"
          >
            <span className="material-symbols-outlined text-base">zoom_in</span>
            <span>Xem phóng to</span>
          </button>

          {/* Floating glassmorphism badge */}
          <div className="absolute -bottom-6 -left-6 w-44 h-44 bg-[#E3C285]/15 backdrop-blur-xl border border-[#E3C285]/40 hidden md:flex flex-col items-center justify-center p-6 text-center shadow-lg">
            <span className="material-symbols-outlined text-[#735b28] text-2xl mb-1">star</span>
            <span className="font-headline-sm text-lg md:text-xl text-[#735b28] font-serif font-medium leading-tight">
              {content.introBadgeTitle || 'Tâm Điểm Ciputra'}
            </span>
            <span className="text-[10px] text-[#4d463a] uppercase font-sans tracking-widest mt-1">
              {content.introBadgeSubtitle || 'TÂY HỒ - HÀ NỘI'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
