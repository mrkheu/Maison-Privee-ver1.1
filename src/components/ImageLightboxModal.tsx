import React, { useState, useEffect, useCallback } from 'react';

export interface LightboxImageItem {
  imageUrl: string;
  title: string;
  subtitle?: string;
  description?: string;
  category?: string;
  badge?: string;
}

interface ImageLightboxModalProps {
  isOpen: boolean;
  imageUrl?: string;
  title?: string;
  items?: LightboxImageItem[];
  initialIndex?: number;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  isOpen,
  imageUrl = '',
  title = '',
  items = [],
  initialIndex = 0,
  onClose,
}) => {
  // Normalize images list
  const galleryItems: LightboxImageItem[] = items && items.length > 0
    ? items
    : imageUrl
    ? [{ imageUrl, title }]
    : [];

  const [currentIndex, setCurrentIndex] = useState<number>(initialIndex);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // Sync index when initialIndex or items change
  useEffect(() => {
    if (initialIndex >= 0 && initialIndex < galleryItems.length) {
      setCurrentIndex(initialIndex);
    } else {
      setCurrentIndex(0);
    }
    setZoomLevel(1);
  }, [initialIndex, isOpen, galleryItems.length]);

  const currentItem = galleryItems[currentIndex] || { imageUrl, title };

  const handlePrev = useCallback(() => {
    if (galleryItems.length <= 1) return;
    setZoomLevel(1);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : galleryItems.length - 1));
  }, [galleryItems.length]);

  const handleNext = useCallback(() => {
    if (galleryItems.length <= 1) return;
    setZoomLevel(1);
    setCurrentIndex((prev) => (prev < galleryItems.length - 1 ? prev + 1 : 0));
  }, [galleryItems.length]);

  // Keyboard navigation: Left/Right arrow keys and Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === '+' || e.key === '=') {
        setZoomLevel((prev) => Math.min(prev + 0.25, 2.5));
      } else if (e.key === '-') {
        setZoomLevel((prev) => Math.max(prev - 0.25, 0.75));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handlePrev, handleNext, onClose]);

  if (!isOpen || galleryItems.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#0a0f18]/95 backdrop-blur-md animate-fadeIn select-none"
      onClick={onClose}
    >
      <div
        className="relative max-w-6xl w-full max-h-[96vh] bg-[#162031] border border-[#E3C285]/50 shadow-2xl rounded-sm flex flex-col overflow-hidden text-[#FFFFFF]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-[#E3C285]/30 bg-[#121a29]">
          <div className="flex items-center gap-3 min-w-0 pr-4">
            {currentItem.badge && (
              <span className="hidden sm:inline-block px-2.5 py-0.5 bg-[#E3C285]/20 border border-[#E3C285]/60 text-[#E3C285] text-[10px] font-label-caps uppercase tracking-wider rounded font-bold">
                {currentItem.badge}
              </span>
            )}
            <div className="min-w-0">
              <h3 className="font-serif text-base sm:text-lg text-[#FFFFFF] font-bold truncate">
                {currentItem.title}
              </h3>
              {galleryItems.length > 1 && (
                <div className="text-[11px] text-[#E3C285] font-mono flex items-center gap-2">
                  <span>Ảnh {currentIndex + 1} / {galleryItems.length}</span>
                  <span className="hidden md:inline text-[#F9F7F2]/40">• Dùng phím ← → để chuyển ảnh</span>
                </div>
              )}
            </div>
          </div>

          {/* Controls: Zoom & Close */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center bg-[#1e2a3f] border border-[#E3C285]/30 rounded-sm p-1 text-xs">
              <button
                type="button"
                onClick={() => setZoomLevel((prev) => Math.max(prev - 0.25, 0.75))}
                className="p-1 hover:text-[#E3C285] transition-colors cursor-pointer"
                title="Thu nhỏ (-)"
              >
                <span className="material-symbols-outlined text-lg">zoom_out</span>
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="px-2 py-0.5 hover:text-[#E3C285] font-mono text-[11px] transition-colors border-x border-white/10 cursor-pointer"
                title="Đặt lại 100%"
              >
                {Math.round(zoomLevel * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((prev) => Math.min(prev + 0.25, 2.5))}
                className="p-1 hover:text-[#E3C285] transition-colors cursor-pointer"
                title="Phóng to (+)"
              >
                <span className="material-symbols-outlined text-lg">zoom_in</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-[#F9F7F2]/80 hover:text-[#E3C285] hover:bg-white/10 rounded transition-colors ml-1 cursor-pointer"
              aria-label="Đóng ảnh"
              title="Đóng (Esc)"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
          </div>
        </div>

        {/* Main Stage with Image & Navigation Buttons */}
        <div className="relative flex-1 bg-black/60 min-h-[350px] sm:min-h-[480px] max-h-[68vh] flex items-center justify-center p-2 sm:p-4 overflow-hidden">
          {/* Previous Button */}
          {galleryItems.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#162031]/80 hover:bg-[#E3C285] text-white hover:text-[#162031] border border-[#E3C285]/50 flex items-center justify-center shadow-2xl transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer backdrop-blur-md"
              aria-label="Ảnh trước (Mũi tên trái)"
              title="Ảnh trước (←)"
            >
              <span className="material-symbols-outlined text-2xl">chevron_left</span>
            </button>
          )}

          {/* Next Button */}
          {galleryItems.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#162031]/80 hover:bg-[#E3C285] text-white hover:text-[#162031] border border-[#E3C285]/50 flex items-center justify-center shadow-2xl transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer backdrop-blur-md"
              aria-label="Ảnh tiếp theo (Mũi tên phải)"
              title="Ảnh tiếp theo (→)"
            >
              <span className="material-symbols-outlined text-2xl">chevron_right</span>
            </button>
          )}

          {/* Active Image */}
          <div
            className="transition-transform duration-200 ease-out max-h-full flex items-center justify-center"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            <img
              key={currentItem.imageUrl}
              src={currentItem.imageUrl}
              alt={currentItem.title}
              className="max-h-[64vh] w-auto max-w-full object-contain mx-auto shadow-2xl rounded-sm animate-fadeIn"
            />
          </div>

          {/* Subtitle / Caption Overlay */}
          {(currentItem.subtitle || currentItem.description) && (
            <div className="absolute bottom-3 left-4 right-4 z-10 pointer-events-none flex justify-center">
              <div className="bg-[#162031]/90 border border-[#E3C285]/30 backdrop-blur-md px-4 py-2 rounded max-w-2xl text-center shadow-xl">
                <p className="text-xs sm:text-sm text-[#F9F7F2]/90 leading-relaxed font-light">
                  {currentItem.subtitle || currentItem.description}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Thumbnail Strip (if multiple images) */}
        {galleryItems.length > 1 && (
          <div className="bg-[#121a29] border-t border-[#E3C285]/20 p-2.5 sm:px-6 flex items-center justify-center gap-2 overflow-x-auto">
            {galleryItems.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setZoomLevel(1);
                  setCurrentIndex(idx);
                }}
                className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded shrink-0 overflow-hidden border-2 transition-all cursor-pointer ${
                  currentIndex === idx
                    ? 'border-[#E3C285] ring-2 ring-[#E3C285]/50 scale-105'
                    : 'border-white/20 opacity-50 hover:opacity-100'
                }`}
                title={item.title}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Footer info bar */}
        <div className="px-4 py-2 bg-[#0d1420] border-t border-white/5 flex flex-wrap items-center justify-between text-[11px] text-[#F9F7F2]/60 font-light">
          <span>Maison Privée Ciputra Tây Hồ • Bộ Sưu Tập Đặc Quyền Thượng Lưu</span>
          <span className="hidden sm:inline text-[#E3C285]">
            Sử dụng phím mũi tên [← / →] trên bàn phím để chuyển ảnh
          </span>
        </div>
      </div>
    </div>
  );
};

