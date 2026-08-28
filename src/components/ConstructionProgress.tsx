import React, { useState, useEffect } from 'react';
import { PROGRESS_PHOTOS as DEFAULT_PROGRESS_PHOTOS } from '../data/propertyData';
import { useSiteContent } from '../context/SiteContentContext';
import { subscribeToProgressPhotos } from '../firebase/services';
import { ProgressItem } from '../types';

interface ConstructionProgressProps {
  onOpenImageModal: (url: string, title: string) => void;
}

export const ConstructionProgress: React.FC<ConstructionProgressProps> = ({ onOpenImageModal }) => {
  const { content } = useSiteContent();
  const [photos, setPhotos] = useState<ProgressItem[]>(DEFAULT_PROGRESS_PHOTOS);

  useEffect(() => {
    const unsubscribe = subscribeToProgressPhotos(
      (livePhotos) => {
        if (livePhotos && livePhotos.length > 0) {
          setPhotos(livePhotos);
        } else {
          setPhotos(DEFAULT_PROGRESS_PHOTOS);
        }
      },
      (err) => {
        console.warn('Could not subscribe to live progress photos, using default:', err);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <section className="py-24 md:py-32 bg-[#fbf9f4] px-5 md:px-20 border-t border-[#E3C285]/20" id="tien-do-thi-cong">
      <div className="max-w-[1440px] mx-auto">
        <div className="text-center mb-16 md:mb-20">
          <div className="text-[#735b28] font-label-caps text-xs uppercase tracking-widest mb-3">
            {content.progressCategory || 'TIẾN ĐỘ THỰC TẾ'}
          </div>
          <h2 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl text-[#162031] mb-4">
            {content.progressTitle || 'Thực Tế Tiến Độ Thi Công'}
          </h2>
          <p className="font-body-lg text-base sm:text-lg text-[#4d463a] max-w-2xl mx-auto leading-relaxed">
            {content.progressSubtitle || 'Cập nhật những hình ảnh mới nhất từ công trường dự án Maison Privée Ciputra.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {photos.map((item, index) => (
            <div
              key={item.id || `photo-${index}`}
              onClick={() => onOpenImageModal(item.imageUrl, item.title)}
              className="group cursor-pointer"
            >
              <div className="overflow-hidden mb-4 shadow-lg aspect-[16/9] relative border border-[#E3C285]/20 bg-[#eae8e3]">
                <img
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  src={item.imageUrl}
                />
                <div className="absolute inset-0 bg-[#162031]/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <span className="bg-[#162031]/90 text-[#E3C285] px-4 py-2 text-xs font-label-caps uppercase tracking-wider backdrop-blur-md flex items-center gap-1.5 border border-[#E3C285]/40">
                    <span className="material-symbols-outlined text-sm">zoom_in</span>
                    <span>Phóng to ảnh</span>
                  </span>
                </div>
                <div className="absolute bottom-2 left-2 bg-[#162031]/80 text-[#FFFFFF] text-[11px] font-sans px-2.5 py-1 backdrop-blur-sm">
                  {item.date}
                </div>
              </div>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-body-md text-base text-[#162031] font-medium group-hover:text-[#735b28] transition-colors leading-snug">
                    {item.title}
                  </p>
                  <p className="font-body-sm text-xs text-[#7f7668] mt-1">
                    {item.phase}
                  </p>
                </div>
                <span className="material-symbols-outlined text-[#735b28] text-lg opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                  arrow_outward
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Construction Milestones */}
        <div className="mt-14 p-6 bg-[#f5f3ee] border border-[#E3C285]/30 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="border-b sm:border-b-0 sm:border-r border-[#E3C285]/20 pb-4 sm:pb-0">
            <span className="text-xs uppercase tracking-wider font-label-caps text-[#735b28]">Giai đoạn 1</span>
            <div className="font-headline-sm text-lg text-[#162031] mt-1 font-semibold">Hoàn tất móng cọc</div>
            <span className="text-xs text-[#4d463a]">Đã nghiệm thu tiêu chuẩn quốc tế</span>
          </div>
          <div className="border-b sm:border-b-0 sm:border-r border-[#E3C285]/20 pb-4 sm:pb-0">
            <span className="text-xs uppercase tracking-wider font-label-caps text-[#735b28]">Giai đoạn 2</span>
            <div className="font-headline-sm text-lg text-[#162031] mt-1 font-semibold">Kết cấu thân tháp</div>
            <span className="text-xs text-[#4d463a]">Đang triển khai đúng tiến độ</span>
          </div>
          <div>
            <span className="text-xs uppercase tracking-wider font-label-caps text-[#735b28]">Giai đoạn 3</span>
            <div className="font-headline-sm text-lg text-[#162031] mt-1 font-semibold">Bàn giao Quý I/2029</div>
            <span className="text-xs text-[#4d463a]">Bàn giao hoàn thiện cao cấp</span>
          </div>
        </div>
      </div>
    </section>
  );
};
