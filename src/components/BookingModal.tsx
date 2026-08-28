import React, { useState } from 'react';
import { APARTMENT_COLLECTION } from '../data/propertyData';
import { ApartmentUnit, ConsultationRequest } from '../types';
import { createLead } from '../firebase/services';

interface BookingModalProps {
  isOpen: boolean;
  selectedUnit?: ApartmentUnit | null;
  onClose: () => void;
  onSubmit: (data: ConsultationRequest) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  selectedUnit,
  onClose,
  onSubmit,
}) => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    preferredUnit: selectedUnit ? selectedUnit.name : '3 Phòng Ngủ Premium',
    preferredDate: '',
    preferredTime: '09:30',
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim()) return;

    setIsSubmitting(true);
    const code = 'MP-' + Math.floor(100000 + Math.random() * 900000);
    setBookingCode(code);

    try {
      // Save lead directly to Firestore
      await createLead({
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        project: `Maison Privée - ${formData.preferredUnit}`,
        budget: selectedUnit ? selectedUnit.priceEstimated : '15 - 30 Tỷ VNĐ',
        message: `Mã đặt lịch: ${code}. Ngày: ${formData.preferredDate || 'Chưa chọn'} (${formData.preferredTime}). Căn: ${formData.preferredUnit}.${formData.notes ? ` Ghi chú: ${formData.notes}` : ''}`,
        status: 'Appointment',
        createdAt: new Date().toISOString(),
        source: 'Booking Modal (Private Viewing)',
      });
    } catch (err) {
      console.warn('Could not save booking to Firestore directly:', err);
    } finally {
      setIsSubmitting(false);
      setIsSuccess(true);
      onSubmit({
        fullName: formData.fullName,
        phone: formData.phone,
        email: formData.email,
        interestType: 'nhamau',
        preferredUnit: formData.preferredUnit,
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        notes: formData.notes,
      });
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
      <div
        className="bg-[#fbf9f4] border border-[#E3C285]/50 shadow-2xl max-w-xl w-full max-h-[92vh] overflow-y-auto relative rounded-sm"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-[#162031] text-[#FFFFFF] px-6 py-5 flex items-center justify-between border-b border-[#E3C285]/30">
          <div>
            <span className="text-[#E3C285] font-label-caps text-[11px] uppercase tracking-widest">
              ĐẶC QUYỀN TRẢI NGHIỆM VIP
            </span>
            <h3 className="font-headline-md text-xl md:text-2xl text-[#FFFFFF] font-serif">
              Đặt Lịch Tham Quan Nhà Mẫu
            </h3>
          </div>
          <button
            onClick={handleResetAndClose}
            type="button"
            className="text-[#F9F7F2]/70 hover:text-[#E3C285] p-2 transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8">
          {isSuccess ? (
            <div className="text-center py-6">
              <span className="material-symbols-outlined text-[#735b28] text-6xl mb-3">
                task_alt
              </span>
              <h4 className="font-headline-md text-2xl text-[#162031] mb-2 font-serif">
                Xác Nhận Đặt Lịch Thành Công!
              </h4>
              <div className="my-4 inline-block bg-[#f0eee9] border border-[#E3C285] px-6 py-3">
                <span className="text-xs text-[#7f7668] uppercase font-label-caps block">Mã số tiếp đón VIP</span>
                <span className="text-2xl font-mono font-bold text-[#735b28] tracking-widest">{bookingCode}</span>
              </div>
              <p className="font-body-md text-sm text-[#4d463a] max-w-md mx-auto mb-6 leading-relaxed">
                Kính gửi Quý khách <strong>{formData.fullName}</strong>. Chuyên viên quản lý khách hàng VIP của CapitaLand sẽ chuẩn bị đón tiếp Quý khách tại <strong>Sales Gallery Maison Privée Ciputra</strong> vào thời gian đã đăng ký.
              </p>
              <button
                onClick={handleResetAndClose}
                type="button"
                className="px-8 py-3.5 bg-[#162031] text-[#E3C285] font-label-caps text-xs uppercase tracking-widest hover:bg-[#735b28] hover:text-[#FFFFFF] transition-colors"
              >
                Hoàn Tất & Quay Lại Trang Chủ
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-xs text-[#4d463a] leading-relaxed mb-4">
                Trải nghiệm không gian sống thực tế với dịch vụ đón tiếp 1:1 từ chuyên gia bất động sản CapitaLand.
              </p>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                  Họ và tên Quý khách *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] focus:ring-1 focus:ring-[#735b28] text-sm text-[#162031] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                    Số điện thoại liên hệ *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0912 xxx xxx"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] focus:ring-1 focus:ring-[#735b28] text-sm text-[#162031] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                    Email nhận vé mời
                  </label>
                  <input
                    type="email"
                    placeholder="vip@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] focus:ring-1 focus:ring-[#735b28] text-sm text-[#162031] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                  Loại căn hộ quan tâm
                </label>
                <select
                  value={formData.preferredUnit}
                  onChange={(e) => setFormData({ ...formData, preferredUnit: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] text-sm text-[#162031] outline-none"
                >
                  {APARTMENT_COLLECTION.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name} ({u.area})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                    Ngày dự kiến tham quan
                  </label>
                  <input
                    type="date"
                    value={formData.preferredDate}
                    onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] text-sm text-[#162031] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1">
                    Khung giờ đón tiếp
                  </label>
                  <select
                    value={formData.preferredTime}
                    onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#d0c5b5] focus:border-[#735b28] text-sm text-[#162031] outline-none"
                  >
                    <option value="09:00">09:00 - 10:30 (Sáng)</option>
                    <option value="10:30">10:30 - 12:00 (Trưa)</option>
                    <option value="14:00">14:00 - 15:30 (Chiều)</option>
                    <option value="16:00">16:00 - 17:30 (Chiều)</option>
                    <option value="18:30">18:30 - 20:00 (Tối VIP)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 py-4 bg-[#162031] text-[#E3C285] font-label-caps text-xs uppercase tracking-widest hover:bg-[#735b28] hover:text-[#FFFFFF] transition-colors border border-[#E3C285] font-semibold cursor-pointer disabled:opacity-75"
              >
                {isSubmitting ? 'Đang gửi thông tin...' : 'Xác Nhận Đặt Lịch Private Viewing'}
              </button>

              <div className="mt-4 pt-3 border-t border-[#d0c5b5]/50 flex items-center justify-between text-xs text-[#7f7668]">
                <span>Cần hỗ trợ gấp:</span>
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
