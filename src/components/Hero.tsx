import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface HeroProps {
  onExplore: () => void;
  onOpenBrochure: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExplore, onOpenBrochure }) => {
  const { content } = useSiteContent();

  return (
    <section className="relative w-full h-[92vh] min-h-[640px] flex items-center justify-center overflow-hidden">
      {/* Background Hero Image */}
      <div className="absolute inset-0 z-0">
        <img
          alt="Maison Privee Hero Image"
          className="w-full h-full object-cover scale-100 transform transition-transform duration-1000 ease-out"
          src={content.heroBgImage}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#162031]/90 via-[#162031]/50 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#162031]/20 to-[#162031]/60" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 text-center px-5 md:px-20 max-w-[1440px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#E3C285]/20 border border-[#E3C285]/40 text-[#E3C285] font-label-caps text-xs uppercase tracking-widest mb-6 backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E3C285] animate-pulse"></span>
          {content.heroLocation || 'Tuyệt tác bất động sản Ciputra Tây Hồ'}
        </div>

        <h1 className="font-display-lg text-4xl sm:text-5xl md:text-6xl lg:text-[64px] text-[#FFFFFF] mb-6 max-w-4xl tracking-tight leading-tight drop-shadow-2xl">
          {content.heroTitle || 'MAISON PRIVÉE'}
          <span className="block font-headline-lg text-2xl sm:text-3xl md:text-[44px] text-[#E3C285] mt-3 font-normal">
            {content.heroSubtitle || 'Tuyệt Tác Căn Hộ Hạng Sang'}
          </span>
        </h1>

        <p className="font-body-lg text-base sm:text-lg md:text-xl text-[#F9F7F2]/90 max-w-2xl mb-10 drop-shadow-md leading-relaxed font-light">
          {content.heroDescription || 'Kiến tạo chuẩn mực sống độc bản tại tâm điểm Ciputra Tây Hồ, nơi hội tụ giới tinh hoa và di sản kiến trúc vượt thời gian.'}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <a
            href="#lien-he"
            className="w-full sm:w-auto px-8 py-4 bg-[#E3C285] text-[#162031] font-label-caps text-xs font-semibold uppercase tracking-widest hover:bg-[#FFFFFF] transition-all duration-300 shadow-2xl hover:scale-[1.02] active:scale-95 text-center"
          >
            {content.heroCtaPrimary || 'KHÁM PHÁ NGAY'}
          </a>
          <button
            onClick={onOpenBrochure}
            type="button"
            className="w-full sm:w-auto px-8 py-4 bg-[#162031]/80 backdrop-blur-md text-[#F9F7F2] font-label-caps text-xs uppercase tracking-widest hover:bg-[#162031] hover:text-[#E3C285] border border-[#E3C285]/40 transition-all duration-300 flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            <span>TẢI BROCHURE DỰ ÁN</span>
          </button>
        </div>

        {/* Floating Quick Key Indicators */}
        <div className="hidden lg:grid grid-cols-3 gap-8 mt-16 pt-8 border-t border-[#FFFFFF]/15 max-w-3xl w-full text-center">
          <div>
            <div className="text-xl font-serif text-[#E3C285] font-medium">{content.introStat1Number || '490'} Căn</div>
            <div className="text-xs text-[#F9F7F2]/70 font-sans tracking-wide uppercase mt-1">Số lượng giới hạn</div>
          </div>
          <div>
            <div className="text-xl font-serif text-[#E3C285] font-medium">{content.introStat3Number || '246'} Căn</div>
            <div className="text-xs text-[#F9F7F2]/70 font-sans tracking-wide uppercase mt-1">Thang máy riêng biệt</div>
          </div>
          <div>
            <div className="text-xl font-serif text-[#E3C285] font-medium">Bàn giao {content.introStat2Number || '2029'}</div>
            <div className="text-xs text-[#F9F7F2]/70 font-sans tracking-wide uppercase mt-1">Chuẩn mực quốc tế</div>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Down Indicator */}
      <a
        href="#gioi-thieu"
        className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-[#F9F7F2]/60 hover:text-[#E3C285] transition-colors flex flex-col items-center gap-1 z-10"
        aria-label="Scroll to content"
      >
        <span className="text-[10px] tracking-widest uppercase font-label-caps">Cuộn xuống</span>
        <span className="material-symbols-outlined animate-bounce text-xl">keyboard_arrow_down</span>
      </a>
    </section>
  );
};
