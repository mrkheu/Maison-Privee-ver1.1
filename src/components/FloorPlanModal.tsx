import React from 'react';
import { ApartmentUnit } from '../types';

interface FloorPlanModalProps {
  unit: ApartmentUnit | null;
  onClose: () => void;
  onBookViewing: (unit: ApartmentUnit) => void;
}

export const FloorPlanModal: React.FC<FloorPlanModalProps> = ({
  unit,
  onClose,
  onBookViewing,
}) => {
  if (!unit) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
      <div
        className="bg-[#fbf9f4] border border-[#E3C285]/40 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative rounded-sm"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="sticky top-0 bg-[#162031] text-[#FFFFFF] px-6 py-4 flex items-center justify-between border-b border-[#E3C285]/30 z-10">
          <div>
            <span className="text-[#E3C285] font-label-caps text-xs uppercase tracking-widest">
              Mặt Bằng Căn Hộ • Tòa {unit.tower}
            </span>
            <h3 className="font-headline-md text-xl md:text-2xl text-[#FFFFFF] font-serif">
              {unit.name} ({unit.area})
            </h3>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-[#F9F7F2]/70 hover:text-[#E3C285] p-2 transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Floorplan Image with Zoom */}
          <div className="md:col-span-7 bg-[#FFFFFF] border border-[#E3C285]/20 p-4 flex flex-col items-center justify-center relative">
            <img
              src={unit.floorPlanUrl}
              alt={`Mặt bằng ${unit.name}`}
              className="max-h-[380px] w-auto object-contain"
            />
            <div className="mt-4 text-center">
              <span className="inline-flex items-center gap-1 text-xs text-[#7f7668] bg-[#f5f3ee] px-3 py-1 border border-[#d0c5b5]">
                <span className="material-symbols-outlined text-sm">elevator</span>
                {unit.privateLift ? 'Sở hữu sảnh thang máy riêng biệt' : 'Thang máy tiêu chuẩn cao'}
              </span>
            </div>
          </div>

          {/* Specifications */}
          <div className="md:col-span-5 flex flex-col justify-between">
            <div>
              <div className="mb-4">
                <span className="text-xs text-[#735b28] uppercase font-semibold tracking-wider font-label-caps">
                  Thông số chi tiết
                </span>
                <div className="text-2xl font-serif text-[#162031] font-semibold mt-1">
                  {unit.priceEstimated}
                </div>
              </div>

              <div className="space-y-2.5 py-4 border-y border-[#E3C285]/20 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#4d463a]">Loại căn hộ:</span>
                  <span className="font-medium text-[#162031]">{unit.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4d463a]">Diện tích:</span>
                  <span className="font-medium text-[#162031]">{unit.area}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4d463a]">Hướng ban công:</span>
                  <span className="font-medium text-[#162031]">{unit.direction}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4d463a]">Tầm nhìn view:</span>
                  <span className="font-medium text-[#162031] text-right">{unit.view}</span>
                </div>
              </div>

              <div className="mt-4">
                <span className="text-xs text-[#735b28] uppercase font-semibold tracking-wider font-label-caps block mb-2">
                  Đặc quyền nổi bật
                </span>
                <ul className="space-y-1.5 text-xs text-[#4d463a]">
                  {unit.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[#735b28] text-sm mt-0.5">check</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[#E3C285]/20 flex flex-col gap-3">
              <button
                onClick={() => {
                  onClose();
                  onBookViewing(unit);
                }}
                type="button"
                className="w-full py-3.5 bg-[#162031] text-[#E3C285] font-label-caps text-xs uppercase tracking-widest hover:bg-[#735b28] hover:text-[#FFFFFF] transition-colors border border-[#E3C285]"
              >
                Đặt Lịch Xem Sa Bàn & Nhà Mẫu
              </button>
              <button
                onClick={onClose}
                type="button"
                className="w-full py-2.5 bg-transparent text-[#162031] font-label-caps text-xs uppercase tracking-wider hover:underline text-center"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
