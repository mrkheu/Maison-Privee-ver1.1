import React from 'react';
import { NEARBY_LOCATIONS } from '../data/propertyData';
import { useSiteContent } from '../context/SiteContentContext';

export const LocationSection: React.FC = () => {
  const { content } = useSiteContent();

  return (
    <section className="py-24 md:py-32 bg-[#fbf9f4] px-5 md:px-20" id="vi-tri">
      <div className="max-w-[1440px] mx-auto">
        <div className="text-center mb-16 md:mb-20">
          <div className="text-[#735b28] font-label-caps text-xs uppercase tracking-widest mb-3">
            {content.locationCategory || 'VỊ TRÍ ĐẮC ĐỊA'}
          </div>
          <h2 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl text-[#162031] mb-4">
            {content.locationTitle || 'Vị Trí Tâm Điểm'}
          </h2>
          <p className="font-body-lg text-base sm:text-lg text-[#4d463a] max-w-2xl mx-auto leading-relaxed">
            {content.locationSubtitle || 'Tọa lạc tại trung tâm khu đô thị Ciputra, Tây Hồ — vùng đất di sản với phong thủy thịnh vượng và khả năng kết nối hoàn hảo tới mọi điểm đến huyết mạch của Thủ đô.'}
          </p>
        </div>

        {/* Map Banner Visual */}
        <div className="relative group overflow-hidden shadow-2xl border border-[#E3C285]/30">
          <div className="aspect-[16/9] md:h-[560px] w-full bg-[#eae8e3] relative">
            <img
              alt="Bản đồ vị trí Maison Privée Ciputra"
              className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-700"
              src={content.locationImage || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWeBLvSDRC3V5m-ke43KcEDOON-_qEAyiIgEELPus1qzScexH5zijfQh8MfYcopQtMemTuLgN2v8cGVYBh7XJqrqWiOt1Q-RKCHKRB6xOPn3cp_DKjvsDd1iId-OegsOP0QoZh6Ten7ckzCTATaGwWx2wzlixY61LW1qeKZJf1mdaHMyq0RjABDLU1mItQnWIThULlJYq29WCHF7UORg_wrxqh2yW8hye92cBrl5If3Tc5px95IRbpPA'}
            />
            
            {/* Center Callout Box */}
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <div className="bg-[#162031]/95 backdrop-blur-md p-8 md:p-12 text-center border border-[#E3C285]/40 max-w-lg mx-auto shadow-2xl">
                <span className="material-symbols-outlined text-[#E3C285] text-4xl mb-3">
                  location_on
                </span>
                <h3 className="font-headline-sm text-xl md:text-2xl text-[#FFFFFF] mb-3 font-serif">
                  Khu đô thị Ciputra, Tây Hồ, Hà Nội
                </h3>
                <p className="font-body-md text-sm text-[#F9F7F2]/80 mb-6 leading-relaxed">
                  Khám phá tọa độ kim cương và hạ tầng giao thông đồng bộ kết nối trực tiếp các trục Võ Chí Công, Phạm Văn Đồng và cầu Nhật Tân.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    className="w-full sm:w-auto inline-block px-8 py-3.5 bg-[#E3C285] text-[#162031] font-label-caps text-xs uppercase tracking-widest hover:bg-[#FFFFFF] transition-all duration-300 font-semibold"
                    href="https://maps.app.goo.gl/abBUBrdMXN2WfgGc9"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Xem trên Google Maps
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Proximity Grid */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {NEARBY_LOCATIONS.map((loc, idx) => (
            <div
              key={idx}
              className="p-5 bg-[#FFFFFF] border border-[#E3C285]/20 hover:border-[#E3C285] transition-colors shadow-sm"
            >
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-xs text-[#7f7668] uppercase font-label-caps">{loc.category}</span>
                <span className="font-headline-sm text-sm font-semibold text-[#735b28] bg-[#f5f3ee] px-2 py-0.5 border border-[#E3C285]/30">
                  {loc.distance}
                </span>
              </div>
              <h4 className="font-body-md text-sm font-medium text-[#162031] leading-snug">
                {loc.name}
              </h4>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
