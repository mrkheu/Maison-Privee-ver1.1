import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ApartmentLayout } from '../types';

interface LayoutLightboxModalProps {
  layout: ApartmentLayout | null;
  allLayouts?: ApartmentLayout[];
  onClose: () => void;
  onBookViewing: (layout: ApartmentLayout) => void;
  onSelectLayout?: (layout: ApartmentLayout) => void;
}

export const LayoutLightboxModal: React.FC<LayoutLightboxModalProps> = ({
  layout,
  allLayouts = [],
  onClose,
  onBookViewing,
  onSelectLayout,
}) => {
  const [currentLayout, setCurrentLayout] = useState<ApartmentLayout | null>(layout);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panPosition, setPanPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const touchStartDistRef = useRef<number | null>(null);

  // Sync state if layout prop changes
  useEffect(() => {
    setCurrentLayout(layout);
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
    setRotation(0);
  }, [layout]);

  const activeLayout = currentLayout || layout;

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(Number((prev + 0.25).toFixed(2)), 4.0));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => Math.max(Number((prev - 0.25).toFixed(2)), 0.5));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
    setRotation(0);
  }, []);

  const handleRotate = useCallback(() => {
    setRotation((prev) => (prev + 90) % 360);
  }, []);

  // Mouse Dragging for Panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Left click only
    setIsDragging(true);
    setDragStart({
      x: e.clientX - panPosition.x,
      y: e.clientY - panPosition.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 0.15 : -0.15;
    setZoomLevel((prev) => {
      const next = Math.min(Math.max(prev + zoomFactor, 0.5), 4.5);
      return Number(next.toFixed(2));
    });
  };

  // Double Click toggle zoom
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (zoomLevel === 1) {
      setZoomLevel(2.2);
    } else {
      setZoomLevel(1);
      setPanPosition({ x: 0, y: 0 });
    }
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - panPosition.x,
        y: e.touches[0].clientY - panPosition.y,
      });
    } else if (e.touches.length === 2) {
      // Pinch to zoom
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchStartDistRef.current = dist;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      setPanPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    } else if (e.touches.length === 2 && touchStartDistRef.current !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const diff = dist - touchStartDistRef.current;
      if (Math.abs(diff) > 5) {
        const factor = diff > 0 ? 0.05 : -0.05;
        setZoomLevel((prev) => Math.min(Math.max(prev + factor, 0.6), 3.5));
        touchStartDistRef.current = dist;
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchStartDistRef.current = null;
  };

  // Navigation between layouts
  const currentIndex = allLayouts.findIndex((l) => l.id === activeLayout?.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < allLayouts.length - 1;

  const handlePrevLayout = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (hasPrev) {
      const prev = allLayouts[currentIndex - 1];
      setCurrentLayout(prev);
      if (onSelectLayout) onSelectLayout(prev);
      setZoomLevel(1);
      setPanPosition({ x: 0, y: 0 });
      setRotation(0);
    }
  };

  const handleNextLayout = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (hasNext) {
      const next = allLayouts[currentIndex + 1];
      setCurrentLayout(next);
      if (onSelectLayout) onSelectLayout(next);
      setZoomLevel(1);
      setPanPosition({ x: 0, y: 0 });
      setRotation(0);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrevLayout();
      } else if (e.key === 'ArrowRight') {
        handleNextLayout();
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn();
      } else if (e.key === '-') {
        handleZoomOut();
      } else if (e.key === '0') {
        handleResetZoom();
      } else if (e.key.toLowerCase() === 'r') {
        handleRotate();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handlePrevLayout, handleNextLayout, handleZoomIn, handleZoomOut, handleResetZoom, handleRotate]);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Download image
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeLayout?.imageUrl) return;
    const a = document.createElement('a');
    a.href = activeLayout.imageUrl;
    a.download = `Mat-Bang-${activeLayout.name.replace(/\s+/g, '-')}.jpg`;
    a.target = '_blank';
    a.click();
  };

  if (!activeLayout) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070b12]/95 backdrop-blur-md animate-fadeIn select-none overflow-hidden"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full flex flex-col justify-between text-[#FFFFFF]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Floating Glass Header & Controls */}
        <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#0e1624]/90 backdrop-blur-md border-b border-[#E3C285]/30 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 text-xs font-bold font-label-caps uppercase rounded-xs tracking-wider ${
              activeLayout.category === 'building'
                ? 'bg-blue-600/30 text-blue-300 border border-blue-400/40'
                : 'bg-[#E3C285] text-[#162031]'
            }`}>
              {activeLayout.category === 'building' ? '🏢 Layout Tổng Tòa Nhà' : '🛋️ Layout Căn Hộ'}
            </span>

            <div className="flex flex-col">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[#FFFFFF] flex items-center gap-2">
                <span>{activeLayout.name}</span>
                {activeLayout.category !== 'building' && activeLayout.unitNumbers && (
                  <span className="text-xs font-normal text-[#E3C285] hidden sm:inline">
                    ({activeLayout.unitNumbers})
                  </span>
                )}
              </h2>
              <div className="text-[11px] text-[#F9F7F2]/70 flex items-center gap-2">
                <span>{activeLayout.tower}</span>
                {activeLayout.badge && (
                  <>
                    <span>•</span>
                    <span className="text-[#E3C285] font-semibold">{activeLayout.badge}</span>
                  </>
                )}
                {activeLayout.category !== 'building' && activeLayout.netArea && (
                  <>
                    <span>•</span>
                    <span className="text-[#E3C285] font-semibold">{activeLayout.netArea}</span>
                  </>
                )}
                {activeLayout.category !== 'building' && activeLayout.hasPrivateLift && (
                  <span className="text-blue-300 font-medium hidden md:inline">• Sảnh Thang Riêng</span>
                )}
              </div>
            </div>
          </div>

          {/* Center/Right: Interactive Pan & Zoom Tool Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Zoom Tool Bar */}
            <div className="flex items-center bg-[#152236] border border-[#E3C285]/40 rounded-sm p-1 shadow-inner">
              <button
                onClick={handleZoomOut}
                type="button"
                className="p-1.5 text-[#F9F7F2]/80 hover:text-[#E3C285] hover:bg-white/10 rounded transition-colors cursor-pointer"
                title="Thu nhỏ (-)"
              >
                <span className="material-symbols-outlined text-lg sm:text-xl">zoom_out</span>
              </button>

              <button
                onClick={handleResetZoom}
                type="button"
                className="px-2.5 py-1 text-xs font-mono font-bold text-[#E3C285] hover:bg-white/10 rounded transition-colors border-x border-white/10 cursor-pointer"
                title="Bấm để đặt lại kích thước gốc 100% (Phím 0)"
              >
                {Math.round(zoomLevel * 100)}%
              </button>

              <button
                onClick={handleZoomIn}
                type="button"
                className="p-1.5 text-[#F9F7F2]/80 hover:text-[#E3C285] hover:bg-white/10 rounded transition-colors cursor-pointer"
                title="Phóng to (+)"
              >
                <span className="material-symbols-outlined text-lg sm:text-xl">zoom_in</span>
              </button>

              <div className="h-4 w-px bg-white/20 mx-1" />

              <button
                onClick={handleRotate}
                type="button"
                className="p-1.5 text-[#F9F7F2]/80 hover:text-[#E3C285] hover:bg-white/10 rounded transition-colors cursor-pointer"
                title="Xoay ảnh 90 độ (Phím R)"
              >
                <span className="material-symbols-outlined text-lg sm:text-xl">rotate_right</span>
              </button>

              <button
                onClick={handleResetZoom}
                type="button"
                className="p-1.5 text-[#F9F7F2]/80 hover:text-[#E3C285] hover:bg-white/10 rounded transition-colors cursor-pointer"
                title="Căn giữa & vừa khung hình"
              >
                <span className="material-symbols-outlined text-lg sm:text-xl">fit_screen</span>
              </button>

              <button
                onClick={handleDownload}
                type="button"
                className="p-1.5 text-[#F9F7F2]/80 hover:text-[#E3C285] hover:bg-white/10 rounded transition-colors cursor-pointer hidden md:flex"
                title="Tải ảnh bản vẽ gốc"
              >
                <span className="material-symbols-outlined text-lg sm:text-xl">download</span>
              </button>

              <button
                onClick={toggleFullscreen}
                type="button"
                className="p-1.5 text-[#F9F7F2]/80 hover:text-[#E3C285] hover:bg-white/10 rounded transition-colors cursor-pointer hidden sm:flex"
                title="Toàn màn hình"
              >
                <span className="material-symbols-outlined text-lg sm:text-xl">
                  {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                </span>
              </button>
            </div>

            {/* Close Modal Button */}
            <button
              onClick={onClose}
              className="p-2 text-[#F9F7F2]/80 hover:text-white bg-[#152236] hover:bg-red-900/60 border border-white/20 hover:border-red-500/50 rounded-sm transition-all cursor-pointer ml-1"
              aria-label="Đóng cửa sổ (Phím ESC)"
              title="Đóng (ESC)"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        </header>

        {/* Main Stage: High-Performance Pan & Zoom Canvas */}
        <main
          className={`relative flex-1 w-full h-full overflow-hidden flex items-center justify-center bg-[#070b12] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onDoubleClick={handleDoubleClick}
        >
          {/* Blueprint Grid Ambient Pattern */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#E3C285_1px,transparent_1px),linear-gradient(to_bottom,#E3C285_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

          {/* Interactive Transformable Layout Image */}
          <div
            className="transition-transform duration-75 ease-out select-none will-change-transform max-w-full max-h-full flex items-center justify-center p-4 sm:p-8"
            style={{
              transform: `translate(${panPosition.x}px, ${panPosition.y}px) scale(${zoomLevel}) rotate(${rotation}deg)`,
            }}
          >
            {activeLayout.imageUrl ? (
              <img
                ref={imageRef}
                src={activeLayout.imageUrl}
                alt={`Mặt bằng ${activeLayout.name}`}
                className="max-h-[82vh] max-w-[92vw] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-[#E3C285]/40 rounded-xs pointer-events-none"
                draggable={false}
              />
            ) : (
              <div className="p-12 text-center bg-[#152236] border border-[#E3C285]/40 rounded">
                <span className="material-symbols-outlined text-5xl text-[#E3C285] mb-3">floor</span>
                <div className="text-lg font-bold">Chưa có ảnh mặt bằng</div>
                <div className="text-xs text-white/60">Vui lòng tải ảnh lên trong trang Quản trị</div>
              </div>
            )}
          </div>

          {/* Left / Right Carousel Floating Arrows if allLayouts is present */}
          {hasPrev && (
            <button
              onClick={handlePrevLayout}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-[#101826]/85 hover:bg-[#E3C285] text-white hover:text-[#162031] border border-[#E3C285]/50 rounded-full flex items-center justify-center shadow-2xl transition-all cursor-pointer group"
              title="Mặt bằng trước (Phím ←)"
            >
              <span className="material-symbols-outlined text-2xl group-hover:-translate-x-0.5 transition-transform">
                chevron_left
              </span>
            </button>
          )}

          {hasNext && (
            <button
              onClick={handleNextLayout}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-[#101826]/85 hover:bg-[#E3C285] text-white hover:text-[#162031] border border-[#E3C285]/50 rounded-full flex items-center justify-center shadow-2xl transition-all cursor-pointer group"
              title="Mặt bằng kế tiếp (Phím →)"
            >
              <span className="material-symbols-outlined text-2xl group-hover:translate-x-0.5 transition-transform">
                chevron_right
              </span>
            </button>
          )}

          {/* Floating Instructions Tooltip (Fade out on drag) */}
          {!isDragging && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 bg-[#0e1624]/90 border border-white/10 px-3.5 py-1.5 rounded-full text-[11px] text-[#F9F7F2]/80 pointer-events-none shadow-lg flex items-center gap-2 backdrop-blur-xs">
              <span className="material-symbols-outlined text-sm text-[#E3C285]">pan_tool</span>
              <span>Giữ chuột & kéo để di chuyển • Lăn chuột để phóng to/thu nhỏ • Nhấp đúp để đổi kích thước</span>
            </div>
          )}
        </main>

        {/* Bottom Floating Bar: Direct Action "NHẬN BÁO GIÁ" & Fast Contact */}
        <footer className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#0e1624]/95 backdrop-blur-md border-t border-[#E3C285]/30 shadow-2xl">
          <div className="flex items-center gap-3">
            {allLayouts.length > 1 && (
              <div className="text-xs text-[#F9F7F2]/70 font-mono hidden sm:block">
                Mặt bằng <strong>{currentIndex + 1}</strong> / {allLayouts.length}
              </div>
            )}
            <div className="text-xs text-[#E3C285] font-serif font-bold">
              {activeLayout.name} • {activeLayout.tower}
            </div>
          </div>

          {/* Action Buttons: "Nhận Báo Giá" + Hotline */}
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <a
              href="tel:0987629821"
              className="py-2.5 px-3.5 bg-[#172437] hover:bg-[#20314a] border border-[#E3C285]/40 text-[#E3C285] text-xs font-semibold uppercase tracking-wider rounded-sm flex items-center gap-1.5 transition-all shadow"
            >
              <span className="material-symbols-outlined text-base">call</span>
              <span className="hidden sm:inline">Hotline</span> 0987 629 821
            </a>

            <a
              href="https://zalo.me/0987629821"
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 bg-[#0068FF] hover:bg-[#0052cc] text-white text-xs font-semibold uppercase tracking-wider rounded-sm flex items-center gap-1.5 transition-all shadow hidden md:flex"
            >
              <span className="px-1 bg-white text-[#0068FF] text-[8px] font-bold rounded">Zalo</span>
              <span>Chat Zalo</span>
            </a>

            {/* Prominent Golden Quote Request Button */}
            <button
              onClick={() => {
                onClose();
                onBookViewing(activeLayout);
              }}
              type="button"
              className="py-2.5 px-5 bg-[#E3C285] hover:bg-[#FFFFFF] text-[#162031] text-xs font-bold uppercase tracking-wider rounded-sm flex items-center gap-2 shadow-xl hover:shadow-[#E3C285]/30 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">request_quote</span>
              <span>Nhận Báo Giá & Mặt Bằng Gốc</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
