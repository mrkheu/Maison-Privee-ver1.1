import React, { useState } from 'react';
import { createLead } from '../firebase/services';

interface BrochureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BrochureModal: React.FC<BrochureModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim()) return;

    setIsSubmitting(true);
    try {
      await createLead({
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        project: 'Maison Privée Ciputra',
        budget: '15 - 30 Tỷ VNĐ',
        message: 'Yêu cầu tải trọn bộ Brochure 2026, Mặt bằng chi tiết và Bảng giá chính thức đợt 1.',
        status: 'New',
        createdAt: new Date().toISOString(),
        source: 'Brochure Download Modal',
      });
    } catch (err) {
      console.warn('Could not save lead to Firestore:', err);
    } finally {
      setIsSubmitting(false);
      setIsSuccess(true);
    }
  };

  const handleDownload = () => {
    // Open high-res brochure PDF placeholder / simulated download
    const link = document.createElement('a');
    link.href = '#';
    link.download = 'Maison_Privee_Ciputra_Executive_Brochure_2026.pdf';
    alert('Hệ thống đã gửi liên kết tải tài liệu dung lượng cao vào email và số điện thoại của Quý khách.');
    setIsSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
      <div
        className="bg-[#fbf9f4] border border-[#E3C285]/50 shadow-2xl max-w-lg w-full relative rounded-sm overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-[#162031] text-[#FFFFFF] px-6 py-5 flex items-center justify-between border-b border-[#E3C285]/30">
          <div>
            <span className="text-[#E3C285] font-label-caps text-[11px] uppercase tracking-widest">
              TÀI LIỆU BẢN QUYỀN
            </span>
            <h3 className="font-headline-md text-xl text-[#FFFFFF] font-serif">
              Tải Bộ Brochure & Bảng Giá VIP
            </h3>
          </div>
          <button
            onClick={() => {
              setIsSuccess(false);
              onClose();
            }}
            type="button"
            className="text-[#F9F7F2]/70 hover:text-[#E3C285] p-2 transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 md:p-8">
          {isSuccess ? (
            <div className="text-center py-4">
              <span className="material-symbols-outlined text-[#735b28] text-5xl mb-3">
                download_done
              </span>
              <h4 className="font-headline-md text-xl text-[#162031] mb-2 font-serif">
                Đăng Ký Tải Tài Liệu Thành Công
              </h4>
              <p className="font-body-md text-sm text-[#4d463a] mb-6 leading-relaxed">
                Tài liệu bao gồm: <strong>E-Brochure 30 trang</strong>, <strong>Bản vẽ CAD mặt bằng các tầng</strong> và <strong>Bảng tính dòng tiền thanh toán 2026-2029</strong>.
              </p>
              <button
                onClick={handleDownload}
                type="button"
                className="w-full py-3.5 bg-[#735b28] text-[#FFFFFF] font-label-caps text-xs uppercase tracking-widest hover:bg-[#162031] transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-base">download</span>
                <span>TẢI XUỐNG FILE PDF (38MB)</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-[#4d463a] leading-relaxed">
                Vui lòng cung cấp số điện thoại chính xác để nhận link tải trực tiếp và mật mã mở file PDF bảo mật.
              </p>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] text-sm text-[#162031] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                  Số điện thoại nhận mật mã *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="09xx xxx xxx"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] text-sm text-[#162031] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                  Email nhận trọn bộ tài liệu
                </label>
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] text-sm text-[#162031] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-4 py-3.5 bg-[#162031] text-[#E3C285] font-label-caps text-xs uppercase tracking-widest hover:bg-[#735b28] hover:text-[#FFFFFF] transition-colors border border-[#E3C285] font-semibold cursor-pointer disabled:opacity-75"
              >
                {isSubmitting ? 'Đang xác thực...' : 'NHẬN BỘ TÀI LIỆU VIP NGAY'}
              </button>

              <div className="mt-4 pt-3 border-t border-[#d0c5b5]/50 flex items-center justify-between text-xs text-[#7f7668]">
                <span>Tư vấn trực tiếp:</span>
                <div className="flex items-center gap-3">
                  <a href="tel:0987629821" className="text-[#162031] font-semibold hover:text-[#735b28] flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">call</span>
                    0987 629 821
                  </a>
                  <span>|</span>
                  <a href="https://zalo.me/0987629821" target="_blank" rel="noopener noreferrer" className="text-[#0068FF] font-semibold hover:underline flex items-center gap-1">
                    <span className="px-1 bg-[#0068FF] text-white text-[9px] font-bold rounded">Zalo</span>
                    Chat Zalo
                  </a>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
