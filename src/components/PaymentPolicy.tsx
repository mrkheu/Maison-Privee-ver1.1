import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface PaymentPolicyProps {
  onOpenCalculator: () => void;
  onOpenContact: () => void;
}

export const PaymentPolicy: React.FC<PaymentPolicyProps> = ({ onOpenCalculator, onOpenContact }) => {
  const { content } = useSiteContent();
  const policyImage = content.paymentImage || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWeBLvSDRC3V5m-ke43KcEDOON-_qEAyiIgEELPus1qzScexH5zijfQh8MfYcopQtMemTuLgN2v8cGVYBh7XJqrqWiOt1Q-RKCHKRB6xOPn3cp_DKjvsDd1iId-OegsOP0QoZh6Ten7ckzCTATaGwWx2wzlixY61LW1qeKZJf1mdaHMyq0RjABDLU1mItQnWIThULlJYq29WCHF7UORg_wrxqh2yW8hye92cBrl5If3Tc5px95IRbpPA';

  return (
    <section className="py-24 md:py-32 bg-[#f5f3ee] px-5 md:px-20 border-t border-[#E3C285]/20" id="chinh-sach">
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row gap-16 items-center">
        {/* Left Image */}
        <div className="w-full md:w-1/2 relative group">
          <img
            className="w-full h-auto shadow-2xl border border-[#E3C285]/30 transition-transform duration-700 group-hover:scale-[1.01]"
            alt="Maison Privee financial policy visual"
            src={policyImage}
          />
          <div className="absolute inset-0 bg-[#162031]/10 pointer-events-none" />
          
          <div className="mt-4 p-4 bg-[#FFFFFF] border border-[#E3C285]/30 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#735b28]">calculate</span>
              <div>
                <div className="font-semibold text-xs text-[#162031] uppercase tracking-wider">Công cụ tính toán tài chính</div>
                <div className="text-xs text-[#7f7668]">Ước tính lịch thanh toán & vay ngân hàng</div>
              </div>
            </div>
            <button
              onClick={onOpenCalculator}
              type="button"
              className="px-3 py-1.5 bg-[#162031] text-[#E3C285] text-xs font-label-caps uppercase tracking-wider hover:bg-[#735b28] hover:text-[#FFFFFF] transition-colors"
            >
              Mở Bảng Tính
            </button>
          </div>
        </div>

        {/* Right Content */}
        <div className="w-full md:w-1/2">
          <div className="text-[#735b28] font-label-caps text-xs uppercase tracking-widest mb-3">
            {content.paymentCategory || 'ƯU ĐÃI ĐẶC QUYỀN'}
          </div>
          <h2 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl text-[#162031] mb-6">
            {content.paymentTitle || 'Chính Sách Thanh Toán Linh Hoạt'}
          </h2>
          <p className="font-body-lg text-base sm:text-lg text-[#4d463a] mb-8 leading-relaxed">
            {content.paymentSubtitle || 'Đầu tư thông thái với tiến độ thanh toán được thiết kế ưu việt, đồng hành cùng quý khách trên hành trình sở hữu không gian sống đẳng cấp tại trung tâm Thủ Đô.'}
          </p>

          <ul className="space-y-6 mb-10">
            <li className="flex items-start">
              <span className="material-symbols-outlined text-[#735b28] mr-3 mt-1 text-2xl">
                check_circle
              </span>
              <div>
                <strong className="block font-body-md text-base text-[#162031] font-semibold">
                  {content.paymentPerk1Title || 'Thanh toán thảnh thơi'}
                </strong>
                <span className="font-body-sm text-sm text-[#4d463a] leading-relaxed">
                  {content.paymentPerk1Desc || 'Chỉ thanh toán 50% trước khi nhận bàn giao nhà (Dự kiến Quý I/2029). Tiến độ giãn cách hợp lý.'}
                </span>
              </div>
            </li>

            <li className="flex items-start">
              <span className="material-symbols-outlined text-[#735b28] mr-3 mt-1 text-2xl">
                check_circle
              </span>
              <div>
                <strong className="block font-body-md text-base text-[#162031] font-semibold">
                  {content.paymentPerk2Title || 'Hỗ trợ vay ngân hàng'}
                </strong>
                <span className="font-body-sm text-sm text-[#4d463a] leading-relaxed">
                  {content.paymentPerk2Desc || 'Hỗ trợ vay tới 70% giá trị căn hộ, lãi suất 0% và ân hạn nợ gốc lên đến 24 tháng hoặc đến khi nhận bàn giao.'}
                </span>
              </div>
            </li>

            <li className="flex items-start">
              <span className="material-symbols-outlined text-[#735b28] mr-3 mt-1 text-2xl">
                check_circle
              </span>
              <div>
                <strong className="block font-body-md text-base text-[#162031] font-semibold">
                  {content.paymentPerk3Title || 'Chiết khấu đặc quyền'}
                </strong>
                <span className="font-body-sm text-sm text-[#4d463a] leading-relaxed">
                  {content.paymentPerk3Desc || 'Chiết khấu đặc biệt dành riêng cho khách hàng VIP lựa chọn phương án thanh toán sớm bằng vốn tự có.'}
                </span>
              </div>
            </li>
          </ul>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <a
              href="#lien-he"
              className="w-full sm:w-auto text-center px-8 py-4 border-2 border-[#162031] text-[#162031] font-label-caps text-xs uppercase tracking-widest hover:bg-[#162031] hover:text-[#E3C285] transition-colors duration-300 font-semibold"
            >
              Nhận Bảng Giá Dự Kiến
            </a>
            <button
              onClick={onOpenCalculator}
              type="button"
              className="w-full sm:w-auto px-6 py-4 bg-[#FFFFFF] border border-[#E3C285] text-[#735b28] font-label-caps text-xs uppercase tracking-widest hover:bg-[#E3C285] hover:text-[#162031] transition-colors duration-300 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">calculate</span>
              <span>Bảng Tính Dòng Tiền</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
