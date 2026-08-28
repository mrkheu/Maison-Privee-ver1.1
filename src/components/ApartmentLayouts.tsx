import React, { useState } from 'react';
import { APARTMENT_LAYOUTS as DEFAULT_APARTMENT_LAYOUTS } from '../data/propertyData';
import { ApartmentLayout } from '../types';

interface ApartmentLayoutsProps {
  layouts?: ApartmentLayout[];
  onOpenLayoutModal: (layout: ApartmentLayout) => void;
  onBookViewingForLayout: (layout: ApartmentLayout) => void;
}

export const ApartmentLayouts: React.FC<ApartmentLayoutsProps> = ({
  layouts,
  onOpenLayoutModal,
  onBookViewingForLayout,
}) => {
  const activeLayouts = layouts && layouts.length > 0 ? layouts : DEFAULT_APARTMENT_LAYOUTS;

  // Active section tab: 'BUILDING' (Layout Tổng Tòa Nhà) or 'UNIT' (Layout Điển Hình Căn Hộ)
  const [activeSectionTab, setActiveSectionTab] = useState<'BUILDING' | 'UNIT'>('BUILDING');

  // Sub filters
  const [selectedTower, setSelectedTower] = useState<'ALL' | 'M' | 'P'>('ALL');
  const [selectedBedrooms, setSelectedBedrooms] = useState<'ALL' | 2 | 3 | 4>('ALL');

  // Separate building layouts vs unit layouts
  const buildingLayouts = activeLayouts.filter(
    (item) => item.category === 'building' || item.code.startsWith('MASTER') || item.code.startsWith('FLOOR') || item.code.startsWith('SKY')
  );

  const unitLayouts = activeLayouts.filter(
    (item) => item.category !== 'building' && !item.code.startsWith('MASTER') && !item.code.startsWith('FLOOR') && !item.code.startsWith('SKY')
  );

  // Filter building layouts
  const filteredBuildingLayouts = buildingLayouts.filter((item) => {
    if (selectedTower !== 'ALL' && item.towerCode !== selectedTower && item.towerCode !== 'S') return false;
    return true;
  });

  // Filter unit layouts
  const filteredUnitLayouts = unitLayouts.filter((item) => {
    if (selectedTower !== 'ALL' && item.towerCode !== selectedTower) return false;
    if (selectedBedrooms !== 'ALL' && item.bedrooms !== selectedBedrooms) return false;
    return true;
  });

  const currentDisplayedList = activeSectionTab === 'BUILDING' ? filteredBuildingLayouts : filteredUnitLayouts;

  return (
    <section className="py-20 md:py-28 bg-[#101725] text-[#F9F7F2] px-4 sm:px-6 md:px-12 lg:px-20 border-t border-[#E3C285]/20 relative" id="layout-can-ho">
      {/* Decorative background ambient */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#E3C285]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-10 md:mb-14">
          <div className="text-[#E3C285] font-label-caps text-xs uppercase tracking-widest mb-3 font-semibold">
            BẢN VẼ MẶT BẰNG KIẾN TRÚC MAISON PRIVÉE
          </div>
          <h2 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl text-[#FFFFFF] mb-4 font-serif">
            Hệ Thống Layout & Mặt Bằng Dự Án
          </h2>
          <p className="font-body-lg text-base sm:text-lg text-[#F9F7F2]/80 max-w-2xl mx-auto leading-relaxed">
            Xem trực quan bản vẽ kiến trúc chất lượng cao với công cụ phóng to, thu nhỏ và kéo ảnh chi tiết từng mặt cắt.
          </p>

          {/* MAIN 2-PART NAVIGATION SWITCHER */}
          <div className="mt-8 inline-flex p-1.5 bg-[#162031] border-2 border-[#E3C285]/40 rounded-sm shadow-2xl">
            <button
              onClick={() => {
                setActiveSectionTab('BUILDING');
                setSelectedTower('ALL');
              }}
              type="button"
              className={`px-5 sm:px-8 py-3 text-xs sm:text-sm font-label-caps uppercase tracking-wider rounded-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeSectionTab === 'BUILDING'
                  ? 'bg-[#E3C285] text-[#121a29] shadow-lg scale-100'
                  : 'text-[#F9F7F2]/75 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="material-symbols-outlined text-lg sm:text-xl">apartment</span>
              <span>1. Layout Tổng Tòa Nhà ({buildingLayouts.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveSectionTab('UNIT');
                setSelectedTower('ALL');
              }}
              type="button"
              className={`px-5 sm:px-8 py-3 text-xs sm:text-sm font-label-caps uppercase tracking-wider rounded-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeSectionTab === 'UNIT'
                  ? 'bg-[#E3C285] text-[#121a29] shadow-lg scale-100'
                  : 'text-[#F9F7F2]/75 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="material-symbols-outlined text-lg sm:text-xl">floor</span>
              <span>2. Layout Điển Hình Căn Hộ ({unitLayouts.length})</span>
            </button>
          </div>

          {/* Secondary Filter Bars */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {/* Tower Filter */}
            <div className="bg-[#152030] p-1 rounded-sm border border-[#E3C285]/25 flex items-center gap-1">
              <button
                onClick={() => setSelectedTower('ALL')}
                className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-xs transition-all cursor-pointer ${
                  selectedTower === 'ALL'
                    ? 'bg-white/20 text-[#FFFFFF] font-bold'
                    : 'text-[#F9F7F2]/60 hover:text-white'
                }`}
              >
                Tất Cả Tháp
              </button>
              <button
                onClick={() => setSelectedTower('M')}
                className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-xs transition-all cursor-pointer ${
                  selectedTower === 'M'
                    ? 'bg-white/20 text-[#FFFFFF] font-bold'
                    : 'text-[#F9F7F2]/60 hover:text-white'
                }`}
              >
                Tháp M (Maison)
              </button>
              <button
                onClick={() => setSelectedTower('P')}
                className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-xs transition-all cursor-pointer ${
                  selectedTower === 'P'
                    ? 'bg-white/20 text-[#FFFFFF] font-bold'
                    : 'text-[#F9F7F2]/60 hover:text-white'
                }`}
              >
                Tháp P (Privée VIP)
              </button>
            </div>

            {/* Bedrooms filter (only in UNIT tab) */}
            {activeSectionTab === 'UNIT' && (
              <div className="bg-[#152030] p-1 rounded-sm border border-[#E3C285]/25 flex items-center gap-1">
                <button
                  onClick={() => setSelectedBedrooms('ALL')}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-xs transition-all cursor-pointer ${
                    selectedBedrooms === 'ALL'
                      ? 'bg-[#E3C285] text-[#121a29] font-bold'
                      : 'text-[#F9F7F2]/60 hover:text-white'
                  }`}
                >
                  Tất Cả Loại Căn
                </button>
                <button
                  onClick={() => setSelectedBedrooms(2)}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-xs transition-all cursor-pointer ${
                    selectedBedrooms === 2
                      ? 'bg-[#E3C285] text-[#121a29] font-bold'
                      : 'text-[#F9F7F2]/60 hover:text-white'
                  }`}
                >
                  2PN+1 (98m²)
                </button>
                <button
                  onClick={() => setSelectedBedrooms(3)}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-xs transition-all cursor-pointer ${
                    selectedBedrooms === 3
                      ? 'bg-[#E3C285] text-[#121a29] font-bold'
                      : 'text-[#F9F7F2]/60 hover:text-white'
                  }`}
                >
                  3PN (123m² - 159m²)
                </button>
                <button
                  onClick={() => setSelectedBedrooms(4)}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-xs transition-all cursor-pointer ${
                    selectedBedrooms === 4
                      ? 'bg-[#E3C285] text-[#121a29] font-bold'
                      : 'text-[#F9F7F2]/60 hover:text-white'
                  }`}
                >
                  4PN (198m²)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Section Description Bar */}
        <div className="mb-8 flex items-center justify-between bg-[#152132]/80 border border-[#E3C285]/30 px-5 py-3 rounded-sm">
          <div className="flex items-center gap-2 text-sm text-[#F9F7F2]/90">
            <span className="material-symbols-outlined text-[#E3C285] text-lg">
              {activeSectionTab === 'BUILDING' ? 'apartment' : 'grid_view'}
            </span>
            <span className="font-serif font-bold text-white">
              {activeSectionTab === 'BUILDING' ? 'PHẦN 1: MẶT BẰNG TỔNG THỂ TÒA NHÀ' : 'PHẦN 2: MẶT BẰNG ĐIỂN HÌNH CÁC CĂN HỘ'}
            </span>
            <span className="text-xs text-[#E3C285]">({currentDisplayedList.length} bản vẽ)</span>
          </div>

          <div className="text-xs text-[#F9F7F2]/60 hidden sm:flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm text-[#E3C285]">pinch</span>
            <span>Bấm vào ảnh để kích hoạt công cụ Zoom & Kéo ảnh</span>
          </div>
        </div>

        {/* Layout Cards Grid: Focused Purely on High-Res Blueprint Images & Get Quote Button */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {currentDisplayedList.map((layout) => (
            <div
              key={layout.id}
              className="bg-[#152132] border border-[#E3C285]/35 rounded-sm overflow-hidden flex flex-col justify-between hover:border-[#E3C285] transition-all duration-300 group shadow-xl hover:-translate-y-1"
            >
              {/* Card Header Minimal */}
              <div className="p-4 pb-3 border-b border-[#E3C285]/20 flex items-start justify-between bg-[#111a28]">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="px-2 py-0.5 bg-[#E3C285]/20 border border-[#E3C285]/50 text-[#E3C285] text-[10px] uppercase font-bold tracking-wider rounded-xs">
                      {layout.tower}
                    </span>
                    {layout.category === 'building' && layout.badge && (
                      <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] uppercase font-bold tracking-wider rounded-xs">
                        {layout.badge}
                      </span>
                    )}
                    {layout.category !== 'building' && layout.hasPrivateLift && (
                      <span className="px-2 py-0.5 bg-blue-500/20 border border-blue-400/50 text-blue-300 text-[10px] uppercase font-bold tracking-wider rounded-xs flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[11px]">elevator</span>
                        Thang Riêng
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg sm:text-xl font-serif text-[#FFFFFF] font-bold">
                    {layout.name}
                  </h3>
                  <div className="text-[11px] text-[#E3C285] font-medium">
                    {layout.unitNumbers}
                  </div>
                </div>

                {layout.category !== 'building' && layout.netArea && (
                  <div className="text-right">
                    <div className="text-[10px] font-label-caps uppercase text-[#F9F7F2]/50">
                      Diện tích
                    </div>
                    <div className="text-lg font-bold font-serif text-[#E3C285]">
                      {layout.netArea}
                    </div>
                  </div>
                )}
              </div>

              {/* Main Blueprint Image Area with Zoom & Drag Trigger */}
              <div
                onClick={() => onOpenLayoutModal(layout)}
                className="relative bg-[#0a0f18] p-3.5 cursor-pointer overflow-hidden group/img min-h-[260px] flex items-center justify-center border-b border-[#E3C285]/20"
                title="Bấm để mở công cụ Zoom & Kéo ảnh toàn màn hình"
              >
                {layout.imageUrl ? (
                  <div className="relative w-full aspect-[16/10] bg-[#121c2c] rounded overflow-hidden border border-[#E3C285]/30 shadow-inner flex items-center justify-center">
                    <img
                      src={layout.imageUrl}
                      alt={`Bản vẽ ${layout.name}`}
                      className="w-full h-full object-contain group-hover/img:scale-105 transition-transform duration-500"
                    />

                    {/* Top Blueprint Tag */}
                    <div className="absolute top-2 left-2 bg-[#0e1624]/90 border border-[#E3C285]/40 px-2 py-0.5 rounded text-[10px] font-bold text-[#E3C285] flex items-center gap-1 shadow">
                      <span className="material-symbols-outlined text-xs">floor</span>
                      <span>{layout.code}</span>
                    </div>

                    {/* Interactive Zoom Badge */}
                    <div className="absolute bottom-2 right-2 bg-black/80 border border-white/20 px-2 py-1 rounded text-[10px] text-white flex items-center gap-1 shadow">
                      <span className="material-symbols-outlined text-xs text-[#E3C285]">zoom_in</span>
                      <span>Zoom & Kéo</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full aspect-[16/10] bg-[#121c2c] rounded border border-[#E3C285]/30 p-4 flex flex-col items-center justify-center text-center">
                    <span className="material-symbols-outlined text-4xl text-[#E3C285] mb-2">floor</span>
                    <div className="text-sm font-bold text-white">{layout.name}</div>
                    <div className="text-xs text-[#E3C285] mt-1">Bấm để tải ảnh lên</div>
                  </div>
                )}

                {/* Hover overlay hint */}
                <div className="absolute inset-0 bg-[#0c1422]/85 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-2 p-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#E3C285] text-[#162031] flex items-center justify-center shadow-2xl group-hover/img:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-2xl font-bold">pan_tool</span>
                  </div>
                  <div className="text-sm font-bold text-[#FFFFFF] font-serif">
                    Mở Công Cụ Zoom & Kéo Ảnh
                  </div>
                  <div className="text-xs text-[#E3C285]">
                    Phóng to chi tiết đến 500% • Kéo rê bản vẽ không giới hạn
                  </div>
                </div>
              </div>

              {/* Action Buttons: "Phóng To" & "Nhận Báo Giá" */}
              <div className="p-3.5 bg-[#0f1724] flex items-center gap-2.5">
                <button
                  onClick={() => onOpenLayoutModal(layout)}
                  type="button"
                  className="flex-1 py-2.5 px-3 bg-[#1a2538] hover:bg-[#22314a] text-[#E3C285] border border-[#E3C285]/40 hover:border-[#E3C285] text-xs font-semibold uppercase tracking-wider rounded-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer group/btn"
                  title="Phóng to và kéo ảnh xem chi tiết"
                >
                  <span className="material-symbols-outlined text-base group-hover/btn:scale-110 transition-transform">
                    zoom_in
                  </span>
                  <span>Phóng To & Kéo</span>
                </button>

                {/* Golden Get Quote Button */}
                <button
                  onClick={() => onBookViewingForLayout(layout)}
                  type="button"
                  className="flex-1 py-2.5 px-3 bg-[#E3C285] hover:bg-[#FFFFFF] text-[#162031] text-xs font-bold uppercase tracking-wider rounded-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg hover:shadow-[#E3C285]/30"
                  title="Đăng ký nhận báo giá và mặt bằng chi tiết"
                >
                  <span className="material-symbols-outlined text-base">request_quote</span>
                  <span>Nhận Báo Giá</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Fast Contact Banner */}
        <div className="mt-14 bg-[#152132] border border-[#E3C285]/35 p-6 sm:p-8 rounded-sm flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-serif text-[#FFFFFF] font-bold mb-2">
              Quý khách cần nhận trọn bộ File CAD / PDF Mặt Bằng Gốc & Bảng Giá Chi Tiết?
            </h3>
            <p className="text-sm text-[#F9F7F2]/75 max-w-2xl">
              Chuyên viên Chủ đầu tư sẽ gửi trọn bộ file chất lượng cao và tư vấn lựa chọn tầng, hướng view đẹp nhất qua Zalo hoặc Email ngay trong 5 phút.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href="tel:0987629821"
              className="px-5 py-3 bg-[#0d1522] border border-[#E3C285] text-[#E3C285] hover:bg-black text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all rounded-sm shadow"
            >
              <span className="material-symbols-outlined text-base">call</span>
              <span>Hotline 0987 629 821</span>
            </a>
            <a
              href="https://zalo.me/0987629821"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-[#0068FF] text-white hover:bg-[#0052cc] text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all rounded-sm shadow-md"
            >
              <span className="px-1.5 py-0.2 bg-white text-[#0068FF] text-[9px] font-bold rounded">Zalo</span>
              <span>Chat Zalo Nhận File Gốc</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
