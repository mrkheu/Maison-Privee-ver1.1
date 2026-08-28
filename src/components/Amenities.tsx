import React, { useState, useEffect, useRef } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { Amenity } from '../types';
import { DEFAULT_AMENITIES } from '../data/propertyData';
import { subscribeToAmenities, seedInitialAmenitiesIfEmpty } from '../firebase/services';
import { LightboxImageItem } from './ImageLightboxModal';

interface AmenitiesProps {
  onOpenImageModal: (
    url: string,
    title: string,
    items?: LightboxImageItem[],
    initialIndex?: number
  ) => void;
}

export const Amenities: React.FC<AmenitiesProps> = ({ onOpenImageModal }) => {
  const { content } = useSiteContent();
  const [amenities, setAmenities] = useState<Amenity[]>(DEFAULT_AMENITIES);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [marqueeSpeed, setMarqueeSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');

  // Subscribe to real-time amenities from Firestore
  useEffect(() => {
    seedInitialAmenitiesIfEmpty(DEFAULT_AMENITIES);
    const unsubscribe = subscribeToAmenities((loaded) => {
      if (loaded && loaded.length > 0) {
        setAmenities(loaded);
      }
    });
    return () => unsubscribe();
  }, []);

  // Filter amenities by category
  const filteredAmenities = amenities.filter((item) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'wellness') return item.category === 'wellness';
    if (activeCategory === 'exclusive') return item.category === 'exclusive';
    if (activeCategory === 'architecture')
      return item.category === 'architecture' || item.category === 'landscape';
    return item.category === activeCategory;
  });

  // Prepare gallery items for Lightbox modal
  const lightboxItems: LightboxImageItem[] = filteredAmenities.map((item) => ({
    imageUrl: item.imageUrl,
    title: item.title,
    subtitle: item.badge || item.tagline || '',
    category: item.category,
    badge: item.badge || item.tagline,
  }));

  // Duplicate items for a seamless continuous infinite horizontal loop
  const displayItems =
    filteredAmenities.length >= 3
      ? [...filteredAmenities, ...filteredAmenities]
      : [...filteredAmenities, ...filteredAmenities, ...filteredAmenities, ...filteredAmenities];

  // Calculate CSS duration based on number of items and speed preference
  const getDurationSeconds = () => {
    const basePerItem = marqueeSpeed === 'slow' ? 6 : marqueeSpeed === 'fast' ? 2.5 : 4;
    return Math.max(20, filteredAmenities.length * basePerItem);
  };

  const handleCardClick = (index: number, item: Amenity) => {
    const originalIndex = index % filteredAmenities.length;
    onOpenImageModal(item.imageUrl, item.title, lightboxItems, originalIndex);
  };

  return (
    <section
      className="py-16 md:py-24 bg-[#0a0f18] text-[#FFFFFF] relative overflow-hidden border-y border-[#E3C285]/20 select-none"
      id="tien-ich"
    >
      {/* Subtle Luxury Ambient Glow */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#E3C285]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-[500px] h-[500px] bg-[#22334d]/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 relative z-10 mb-8 md:mb-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#E3C285]/10 border border-[#E3C285]/30 text-[#E3C285] text-xs font-label-caps uppercase tracking-widest rounded-full mb-3">
              <span className="material-symbols-outlined text-sm">photo_library</span>
              {content.amenitiesCategory || 'BỘ SƯU TẬP ĐẶC QUYỀN THƯỢNG LƯU'}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#FFFFFF] font-bold tracking-tight mb-3">
              {content.amenitiesTitle || 'Không Gian Độc Bản & Tiện Ích'}
            </h2>
            <p className="text-sm sm:text-base text-[#F9F7F2]/70 font-light leading-relaxed">
              {content.amenitiesSubtitle ||
                'Bộ sưu tập hình ảnh tiện ích chuẩn Resort Wellness quốc tế – Chạm để xem ảnh toàn màn hình chất lượng cao.'}
            </p>
          </div>

          {/* Marquee Controls & Stats */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Total Count Badge */}
            <div className="px-3.5 py-1.5 bg-[#162031] border border-[#E3C285]/30 rounded text-xs font-mono text-[#E3C285] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#E3C285] animate-pulse" />
              <span>{filteredAmenities.length} Hình Ảnh</span>
            </div>

            {/* Play/Pause Button */}
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              className={`px-3.5 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                isPaused
                  ? 'bg-[#E3C285] text-[#162031] border-[#E3C285] shadow-lg shadow-[#E3C285]/20'
                  : 'bg-[#162031] text-[#E3C285] border-[#E3C285]/40 hover:border-[#E3C285]'
              }`}
              title={isPaused ? 'Tiếp tục chạy' : 'Tạm dừng trượt'}
            >
              <span className="material-symbols-outlined text-base">
                {isPaused ? 'play_arrow' : 'pause'}
              </span>
              <span>{isPaused ? 'Tiếp Tục Chạy' : 'Tạm Dừng'}</span>
            </button>

            {/* Speed Toggle */}
            <div className="hidden sm:flex items-center bg-[#162031] p-1 rounded border border-[#E3C285]/30 text-xs">
              <button
                type="button"
                onClick={() => setMarqueeSpeed('slow')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  marqueeSpeed === 'slow'
                    ? 'bg-[#E3C285]/20 text-[#E3C285] font-bold'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Chậm
              </button>
              <button
                type="button"
                onClick={() => setMarqueeSpeed('normal')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  marqueeSpeed === 'normal'
                    ? 'bg-[#E3C285]/20 text-[#E3C285] font-bold'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Vừa
              </button>
              <button
                type="button"
                onClick={() => setMarqueeSpeed('fast')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  marqueeSpeed === 'fast'
                    ? 'bg-[#E3C285]/20 text-[#E3C285] font-bold'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Nhanh
              </button>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-6 pb-2 no-scrollbar">
          {[
            { id: 'all', label: 'Tất Cả Đặc Quyền', icon: 'apps' },
            { id: 'wellness', label: 'Resort Wellness', icon: 'spa' },
            { id: 'exclusive', label: 'Độc Bản & Riêng Tư', icon: 'shield_lock' },
            { id: 'architecture', label: 'Kiến Trúc & Tầm Nhìn', icon: 'apartment' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`px-4 py-2 rounded text-xs sm:text-sm font-medium flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                activeCategory === tab.id
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow-lg shadow-[#E3C285]/20 scale-102'
                  : 'bg-[#162031]/80 text-[#F9F7F2]/70 hover:text-[#FFFFFF] hover:bg-[#1f2c42] border border-[#E3C285]/20'
              }`}
            >
              <span className="material-symbols-outlined text-base">{tab.icon}</span>
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  activeCategory === tab.id
                    ? 'bg-[#162031] text-[#E3C285]'
                    : 'bg-white/10 text-white/70'
                }`}
              >
                {tab.id === 'all'
                  ? amenities.length
                  : amenities.filter((a) =>
                      tab.id === 'architecture'
                        ? a.category === 'architecture' || a.category === 'landscape'
                        : a.category === tab.id
                    ).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1 CONTINUOUS INFINITE HORIZONTAL ROW OF LUXURY PHOTOS */}
      {/* ========================================================================= */}
      <div className="relative group-marquee overflow-hidden w-full py-4">
        {/* Left & Right subtle edge fade mask */}
        <div className="absolute top-0 bottom-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-[#0a0f18] via-[#0a0f18]/80 to-transparent z-20 pointer-events-none" />
        <div className="absolute top-0 bottom-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-[#0a0f18] via-[#0a0f18]/80 to-transparent z-20 pointer-events-none" />

        <div
          className={`animate-marquee-infinite flex items-center gap-5 sm:gap-6 ${
            isPaused ? 'is-paused' : ''
          }`}
          style={
            {
              '--marquee-speed': `${getDurationSeconds()}s`,
            } as React.CSSProperties
          }
        >
          {displayItems.map((item, index) => (
            <div
              key={`${item.id || index}-${index}`}
              onClick={() => handleCardClick(index, item)}
              className="group relative shrink-0 w-[290px] sm:w-[380px] md:w-[440px] h-[230px] sm:h-[280px] md:h-[320px] rounded-lg overflow-hidden bg-[#162031] border border-[#E3C285]/30 hover:border-[#E3C285] shadow-2xl transition-all duration-300 hover:scale-102 cursor-pointer"
            >
              {/* Photo Image */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                loading="lazy"
              />

              {/* Gradient Vignette Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f18] via-[#0a0f18]/30 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

              {/* Top Badges & Category Icon */}
              <div className="absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between gap-2 z-10">
                <div className="flex flex-wrap gap-1.5">
                  {item.badge ? (
                    <span className="px-2.5 py-1 bg-[#162031]/90 backdrop-blur-md border border-[#E3C285]/60 text-[#E3C285] text-[10px] font-label-caps uppercase tracking-wider font-bold rounded-sm shadow">
                      {item.badge}
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-[#162031]/90 backdrop-blur-md border border-[#E3C285]/30 text-[#E3C285] text-[10px] font-label-caps uppercase tracking-wider font-medium rounded-sm shadow">
                      {item.category === 'wellness'
                        ? 'Resort Wellness'
                        : item.category === 'exclusive'
                        ? 'Đặc Quyền VIP'
                        : 'Kiến Trúc'}
                    </span>
                  )}
                </div>

                {/* Zoom Icon Button on Hover */}
                <div className="w-8 h-8 rounded-full bg-[#162031]/90 backdrop-blur-md border border-[#E3C285]/50 group-hover:bg-[#E3C285] text-[#E3C285] group-hover:text-[#162031] flex items-center justify-center transition-all shadow shrink-0">
                  <span className="material-symbols-outlined text-base">fullscreen</span>
                </div>
              </div>

              {/* Bottom Title Overlay (Clean, no lengthy descriptions) */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 z-10 flex flex-col justify-end">
                {item.tagline && (
                  <span className="text-[#E3C285] text-[11px] font-label-caps uppercase tracking-widest mb-1 font-semibold line-clamp-1">
                    {item.tagline}
                  </span>
                )}
                <h3 className="font-serif text-base sm:text-lg md:text-xl text-white font-bold group-hover:text-[#E3C285] transition-colors leading-snug line-clamp-2">
                  {item.title}
                </h3>

                {/* Subtle Click Hint */}
                <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-[#F9F7F2]/60 font-light opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <span className="flex items-center gap-1 text-[#E3C285]">
                    <span className="material-symbols-outlined text-xs">zoom_in</span>
                    <span>Bấm để phóng to full HD</span>
                  </span>
                  <span className="font-mono text-[#F9F7F2]/40">
                    #{String((index % filteredAmenities.length) + 1).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Interactive Guide */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 mt-6 flex items-center justify-between text-xs text-[#F9F7F2]/50 font-light">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-[#E3C285]">touch_app</span>
          <span>Rê chuột lên ảnh để dừng ngắm • Bấm trực tiếp vào ảnh để mở phòng tranh full HD</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] text-[#E3C285]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E3C285] animate-ping" />
          <span>Chạy liên tục không gián đoạn</span>
        </div>
      </div>
    </section>
  );
};
