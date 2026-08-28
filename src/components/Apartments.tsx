import React, { useState } from 'react';
import { APARTMENT_COLLECTION as DEFAULT_APARTMENT_COLLECTION } from '../data/propertyData';
import { ApartmentUnit, ApartmentLayout } from '../types';
import { useSiteContent } from '../context/SiteContentContext';

interface ApartmentsProps {
  layouts?: ApartmentLayout[];
  onSelectUnit: (unit: ApartmentUnit) => void;
  onContactUnit: (unit: ApartmentUnit) => void;
}

export const Apartments: React.FC<ApartmentsProps> = ({
  layouts,
  onSelectUnit,
  onContactUnit,
}) => {
  const { content } = useSiteContent();
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'M' | 'P' | 'LIMITED'>('ALL');

  // Convert Firestore layouts to interactive units if available
  const dynamicUnits: ApartmentUnit[] = React.useMemo(() => {
    if (!layouts || layouts.length === 0) {
      return DEFAULT_APARTMENT_COLLECTION;
    }

    const unitLayouts = layouts.filter(
      (l) => l.category !== 'building' && !l.code.startsWith('MASTER') && !l.code.startsWith('FLOOR') && !l.code.startsWith('SKY')
    );

    if (unitLayouts.length === 0) {
      return DEFAULT_APARTMENT_COLLECTION;
    }

    return unitLayouts.map((layout) => {
      const isTowerP = layout.towerCode === 'P';
      const isLimited = layout.bedrooms >= 4 || layout.name.toLowerCase().includes('duplex') || layout.name.toLowerCase().includes('penthouse');
      return {
        id: layout.id,
        name: layout.name,
        tower: isLimited ? 'Giới Hạn' : isTowerP ? 'P' : 'M',
        type: `${layout.bedrooms}PN + ${layout.bathrooms}WC (${layout.netArea})`,
        area: layout.netArea,
        bedrooms: layout.bedrooms,
        bathrooms: layout.bathrooms,
        direction: layout.tagline || (isTowerP ? 'View Panorama Hồ Tây & Sông Hồng' : 'View Sân Golf Ciputra & Sông Hồng'),
        view: layout.description || 'Sông Hồng & Sân Golf Ciputra',
        priceEstimated: layout.priceEstimate || 'Liên hệ báo giá chi tiết',
        privateLift: layout.hasPrivateLift,
        highlight: layout.tagline || `${layout.bedrooms}PN tối ưu không gian sống`,
        description: layout.description || `Không gian sống thượng lưu tại tháp ${layout.tower} với tiêu chuẩn bàn giao cao cấp.`,
        features: layout.roomList && layout.roomList.length > 0 ? layout.roomList : [
          layout.hasPrivateLift ? 'Sở hữu sảnh thang máy riêng biệt' : 'Thang máy tiêu chuẩn cao',
          'Phòng khách kết nối logia panorama',
          'Khu bếp tiêu chuẩn hiện đại',
        ],
        floorPlanUrl: layout.imageUrl,
        isFeatured: layout.hasPrivateLift || layout.bedrooms >= 3,
      };
    });
  }, [layouts]);

  const filteredCollection = dynamicUnits.filter((unit) => {
    if (selectedFilter === 'ALL') return true;
    if (selectedFilter === 'M') return unit.tower === 'M' || unit.tower.includes('M');
    if (selectedFilter === 'P') return unit.tower === 'P' || unit.tower.includes('P') || unit.tower === 'Premium';
    if (selectedFilter === 'LIMITED') return unit.tower.includes('Giới Hạn') || unit.id.includes('duplex');
    return true;
  });

  return (
    <section className="py-24 md:py-32 bg-[#FBF9F4] px-5 md:px-20 border-t border-[#E3C285]/20" id="can-ho">
      <div className="max-w-[1440px] mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12 md:mb-16">
          <div className="text-[#735b28] font-label-caps text-xs uppercase tracking-widest mb-3 font-semibold">
            {content.apartmentsCategory || 'BỘ SƯU TẬP KHÔNG GIAN SỐNG THƯỢNG LƯU'}
          </div>
          <h2 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl text-[#162031] mb-4 font-serif">
            {content.apartmentsTitle || 'Tuyệt Tác Căn Hộ Tòa M & Tòa P'}
          </h2>
          <p className="font-body-lg text-base sm:text-lg text-[#4d463a] max-w-3xl mx-auto leading-relaxed">
            {content.apartmentsSubtitle || 'Quy hoạch chuẩn mực quốc tế với 2 tòa tháp biểu tượng. 100% căn hộ Tòa P & các căn góc Tòa M sở hữu đặc quyền sảnh thang máy riêng biệt cùng tầm nhìn panorama hướng Hồ Tây và Sông Hồng.'}
          </p>

          {/* Tower Selector Filters */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <div className="bg-[#162031] p-1.5 rounded-sm border border-[#E3C285]/30 flex flex-wrap items-center justify-center gap-1 shadow-lg">
              <button
                onClick={() => setSelectedFilter('ALL')}
                className={`px-4 py-2 text-xs font-label-caps uppercase tracking-wider rounded-sm transition-all cursor-pointer ${
                  selectedFilter === 'ALL'
                    ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                    : 'text-[#F9F7F2]/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Tất Cả ({dynamicUnits.length} Dòng Căn)
              </button>
              <button
                onClick={() => setSelectedFilter('M')}
                className={`px-4 py-2 text-xs font-label-caps uppercase tracking-wider rounded-sm transition-all cursor-pointer ${
                  selectedFilter === 'M'
                    ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                    : 'text-[#F9F7F2]/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Tòa M - Maison (2PN+1, 3PN & Thang Riêng)
              </button>
              <button
                onClick={() => setSelectedFilter('P')}
                className={`px-4 py-2 text-xs font-label-caps uppercase tracking-wider rounded-sm transition-all cursor-pointer ${
                  selectedFilter === 'P'
                    ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                    : 'text-[#F9F7F2]/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Tòa P - Privée (100% Thang Riêng • 3PN-4PN)
              </button>
              <button
                onClick={() => setSelectedFilter('LIMITED')}
                className={`px-4 py-2 text-xs font-label-caps uppercase tracking-wider rounded-sm transition-all cursor-pointer ${
                  selectedFilter === 'LIMITED'
                    ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                    : 'text-[#F9F7F2]/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Giới Hạn (Duplex / Penthouse)
              </button>
            </div>
          </div>
        </div>

        {/* Apartments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCollection.map((unit) => {
            const isFeatured = unit.isFeatured;
            const isTowerP = unit.tower === 'P' || unit.tower.includes('P') || unit.tower === 'Premium';
            const isLimited = unit.tower.includes('Giới Hạn');

            return (
              <div
                key={unit.id}
                className={`border rounded-sm p-7 flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-1 group relative shadow-lg ${
                  isFeatured || isTowerP
                    ? 'bg-[#162031] text-[#FFFFFF] border-[#E3C285]/40 hover:border-[#E3C285] shadow-2xl'
                    : 'bg-[#FFFFFF] text-[#162031] border-[#E3C285]/20 hover:border-[#735b28]/60 hover:shadow-2xl'
                }`}
              >
                {/* Top Gold Corner Ambient Glow for Luxury Cards */}
                {(isFeatured || isTowerP) && (
                  <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-[#E3C285]/20 to-transparent rounded-bl-full pointer-events-none" />
                )}

                <div>
                  {/* Badge & Tower indicator */}
                  <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-inherit/20">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-label-caps uppercase tracking-widest px-2.5 py-1 rounded-xs font-bold ${
                          isTowerP
                            ? 'bg-[#E3C285] text-[#162031]'
                            : isLimited
                            ? 'bg-amber-600/20 text-amber-300 border border-amber-500/40'
                            : 'bg-[#162031] text-[#E3C285]'
                        }`}
                      >
                        {isLimited ? 'PHIÊN BẢN ĐỘC BẢN' : isTowerP ? 'TÒA P (PRIVÉE)' : 'TÒA M (MAISON)'}
                      </span>

                      {unit.privateLift && (
                        <span className="text-[10px] font-label-caps uppercase tracking-wider px-2 py-0.5 rounded-xs bg-blue-500/20 border border-blue-400/40 text-blue-300 flex items-center gap-1 font-semibold">
                          <span className="material-symbols-outlined text-xs">elevator</span>
                          <span>Thang Riêng</span>
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-[11px] font-medium font-sans ${
                        isFeatured || isTowerP ? 'text-[#E3C285]' : 'text-[#735b28]'
                      }`}
                    >
                      {unit.priceEstimated}
                    </span>
                  </div>

                  {/* Title & Type */}
                  <h3
                    className={`font-headline-md text-2xl font-serif mb-1 ${
                      isFeatured || isTowerP ? 'text-[#FFFFFF]' : 'text-[#162031]'
                    }`}
                  >
                    {unit.name}
                  </h3>
                  <div
                    className={`text-xs font-sans font-medium mb-3 flex items-center gap-2 ${
                      isFeatured || isTowerP ? 'text-[#E3C285]' : 'text-[#735b28]'
                    }`}
                  >
                    <span>{unit.type}</span>
                    <span>•</span>
                    <span className="font-semibold">{unit.area}</span>
                  </div>

                  {/* Highlight pill */}
                  <div
                    className={`text-xs p-2 rounded-xs mb-4 font-sans ${
                      isFeatured || isTowerP
                        ? 'bg-white/5 border border-white/10 text-[#F9F7F2]/90'
                        : 'bg-[#f4efe6] text-[#4d463a]'
                    }`}
                  >
                    <span className="font-semibold">Điểm nhấn:</span> {unit.highlight}
                  </div>

                  {/* Description */}
                  <p
                    className={`text-xs sm:text-sm font-sans mb-5 leading-relaxed ${
                      isFeatured || isTowerP ? 'text-[#F9F7F2]/80' : 'text-[#4d463a]'
                    }`}
                  >
                    {unit.description}
                  </p>

                  {/* Key Features Bullet List */}
                  <div className="space-y-1.5 mb-6">
                    {unit.features.slice(0, 3).map((feat, idx) => (
                      <div
                        key={idx}
                        className={`text-xs flex items-start gap-1.5 ${
                          isFeatured || isTowerP ? 'text-[#F9F7F2]/75' : 'text-[#665e51]'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-xs mt-0.5 ${
                            isFeatured || isTowerP ? 'text-[#E3C285]' : 'text-[#735b28]'
                          }`}
                        >
                          check_circle
                        </span>
                        <span className="line-clamp-1">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div
                  className={`pt-5 border-t flex items-center justify-between gap-2 ${
                    isFeatured || isTowerP ? 'border-[#E3C285]/20' : 'border-[#EAE6DF]'
                  }`}
                >
                  <button
                    onClick={() => onSelectUnit(unit)}
                    type="button"
                    className={`inline-flex items-center gap-1.5 font-label-caps text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer ${
                      isFeatured || isTowerP
                        ? 'text-[#E3C285] hover:text-[#FFFFFF]'
                        : 'text-[#735b28] hover:text-[#162031]'
                    }`}
                  >
                    <span>Xem Mặt Bằng</span>
                    <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </button>

                  <button
                    onClick={() => onContactUnit(unit)}
                    type="button"
                    className={`px-3 py-1.5 text-[11px] font-label-caps uppercase tracking-wider font-bold rounded-xs transition-all cursor-pointer ${
                      isFeatured || isTowerP
                        ? 'bg-[#E3C285] text-[#162031] hover:bg-[#FFFFFF]'
                        : 'bg-[#162031] text-[#E3C285] hover:bg-[#735b28] hover:text-[#FFFFFF]'
                    }`}
                  >
                    Đăng Ký Tư Vấn
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Floorplan Callout Anchor */}
        <div className="mt-14 p-6 sm:p-8 bg-[#162031] border border-[#E3C285]/30 rounded-sm shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <div className="text-[#E3C285] text-xs font-label-caps uppercase tracking-widest font-semibold mb-1">
              TIÊU CHUẨN BÀN GIAO QUỐC TẾ TỪ CAPITALAND
            </div>
            <h4 className="text-white font-serif text-lg sm:text-xl">
              Khám phá toàn bộ 7 sơ đồ mặt bằng kiến trúc chi tiết của Tòa M và Tòa P
            </h4>
            <p className="text-xs text-[#F9F7F2]/70 mt-1">
              Phân tích chi tiết từng hướng view, vị trí sảnh thang máy riêng, ban công đại tiệc và danh mục bàn giao.
            </p>
          </div>
          <a
            href="#layout-can-ho"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 bg-[#E3C285] text-[#162031] hover:bg-[#FFFFFF] text-xs font-bold uppercase tracking-wider rounded-sm shadow transition-all cursor-pointer font-label-caps"
          >
            <span>Xem Mặt Bằng Layout Chi Tiết</span>
            <span className="material-symbols-outlined text-base">
              expand_more
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};

