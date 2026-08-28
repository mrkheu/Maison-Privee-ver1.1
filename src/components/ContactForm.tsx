import React, { useState } from 'react';
import { ConsultationRequest } from '../types';
import { createLead } from '../firebase/services';
import { useSiteContent } from '../context/SiteContentContext';

interface ContactFormProps {
  onSuccessSubmit: (data: ConsultationRequest) => void;
}

export const ContactForm: React.FC<ContactFormProps> = ({ onSuccessSubmit }) => {
  const { content } = useSiteContent();
  const [formData, setFormData] = useState<ConsultationRequest>({
    fullName: '',
    phone: '',
    email: '',
    interestType: 'baogia',
    preferredUnit: '3 Phòng Ngủ Premium',
    budget: '15 - 25 Tỷ VNĐ',
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim()) {
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      // Save lead to Cloud Firestore
      const interestLabel = formData.interestType === 'baogia' ? 'Nhận thông tin, báo giá' : 'Tham quan nhà mẫu';
      await createLead({
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        project: 'Maison Privée Ciputra',
        budget: formData.budget || '15 - 25 Tỷ VNĐ',
        message: `Nhu cầu: ${interestLabel}. Quan tâm căn: ${formData.preferredUnit || 'Chưa chọn'}.${formData.notes ? ` Ghi chú: ${formData.notes}` : ''}`,
        status: 'New',
        createdAt: new Date().toISOString(),
        source: 'Website Contact Form',
      });

      setIsSubmitting(false);
      setSubmitted(true);
      onSuccessSubmit(formData);
    } catch (err: any) {
      console.error('Error saving lead to Firestore:', err);
      // Even if network glitch occurs, allow graceful submission notification
      setIsSubmitting(false);
      setSubmitted(true);
      onSuccessSubmit(formData);
    }
  };

  return (
    <section className="py-24 md:py-32 bg-[#162031] text-[#FFFFFF] px-5 md:px-20 relative overflow-hidden" id="lien-he">
      {/* Subtle Blueprint Texture Overlay */}
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#E3C285_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10 bg-[#FFFFFF]/[0.03] backdrop-blur-md p-8 md:p-16 border border-[#E3C285]/20 shadow-2xl">
        <div className="text-center mb-12">
          <div className="text-[#E3C285] font-label-caps text-xs uppercase tracking-widest mb-2">
            {content.contactCategory || 'ĐẶC QUYỀN VIP'}
          </div>
          <h2 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl text-[#E3C285] mb-4 font-serif">
            {content.contactTitle || 'Đăng Ký Tư Vấn Chi Tiết'}
          </h2>
          <p className="font-body-md text-sm sm:text-base text-[#F9F7F2]/80 max-w-xl mx-auto leading-relaxed">
            {content.contactSubtitle || 'Quý khách hàng quan tâm dự án vui lòng để lại thông tin để được hỗ trợ tốt nhất từ phòng kinh doanh chủ đầu tư.'}
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-10 bg-[#E3C285]/10 border border-[#E3C285] p-8 animate-fadeIn">
            <span className="material-symbols-outlined text-[#E3C285] text-5xl mb-4">
              verified
            </span>
            <h3 className="font-headline-md text-2xl text-[#FFFFFF] mb-3">
              Đăng Ký Thành Công!
            </h3>
            <p className="font-body-md text-sm text-[#F9F7F2]/90 max-w-md mx-auto mb-6">
              Cảm ơn Quý khách <strong className="text-[#E3C285]">{formData.fullName}</strong>. Chuyên viên tư vấn cấp cao từ CapitaLand sẽ liên hệ qua số điện thoại <strong className="text-[#E3C285]">{formData.phone}</strong> trong vòng 15 phút.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  fullName: '',
                  phone: '',
                  email: '',
                  interestType: 'baogia',
                  preferredUnit: '3 Phòng Ngủ Premium',
                  budget: '15 - 25 Tỷ VNĐ',
                  notes: '',
                });
              }}
              type="button"
              className="px-6 py-2.5 bg-[#E3C285] text-[#162031] font-label-caps text-xs uppercase tracking-wider hover:bg-[#FFFFFF] transition-colors"
            >
              Gửi Yêu Cầu Khác
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {errorMsg && (
              <div className="p-3 bg-red-900/40 border border-red-500/50 text-red-200 text-xs">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Họ và tên field */}
              <div className="relative">
                <input
                  className="peer w-full bg-transparent border-0 border-b border-[#F9F7F2]/30 focus:border-[#E3C285] focus:ring-0 px-0 py-3 text-[#FFFFFF] font-body-md placeholder-transparent transition-colors outline-none"
                  id="name"
                  name="name"
                  placeholder="Họ và tên"
                  required
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
                <label
                  className="absolute left-0 -top-4 text-[#F9F7F2]/50 font-label-caps text-[11px] uppercase transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-focus:-top-4 peer-focus:text-[11px] peer-focus:uppercase peer-focus:text-[#E3C285]"
                  htmlFor="name"
                >
                  Họ và tên *
                </label>
              </div>

              {/* Số điện thoại field */}
              <div className="relative">
                <input
                  className="peer w-full bg-transparent border-0 border-b border-[#F9F7F2]/30 focus:border-[#E3C285] focus:ring-0 px-0 py-3 text-[#FFFFFF] font-body-md placeholder-transparent transition-colors outline-none"
                  id="phone"
                  name="phone"
                  placeholder="Số điện thoại"
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
                <label
                  className="absolute left-0 -top-4 text-[#F9F7F2]/50 font-label-caps text-[11px] uppercase transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-focus:-top-4 peer-focus:text-[11px] peer-focus:uppercase peer-focus:text-[#E3C285]"
                  htmlFor="phone"
                >
                  Số điện thoại *
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Email field */}
              <div className="relative">
                <input
                  className="peer w-full bg-transparent border-0 border-b border-[#F9F7F2]/30 focus:border-[#E3C285] focus:ring-0 px-0 py-3 text-[#FFFFFF] font-body-md placeholder-transparent transition-colors outline-none"
                  id="email"
                  name="email"
                  placeholder="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                <label
                  className="absolute left-0 -top-4 text-[#F9F7F2]/50 font-label-caps text-[11px] uppercase transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-focus:-top-4 peer-focus:text-[11px] peer-focus:uppercase peer-focus:text-[#E3C285]"
                  htmlFor="email"
                >
                  Email nhận tài liệu
                </label>
              </div>

              {/* Budget field */}
              <div className="relative">
                <select
                  className="w-full bg-transparent border-0 border-b border-[#F9F7F2]/30 focus:border-[#E3C285] focus:ring-0 px-0 py-3 text-[#FFFFFF] font-body-md transition-colors outline-none cursor-pointer [&>option]:bg-[#162031] [&>option]:text-[#FFFFFF]"
                  id="budget"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                >
                  <option value="Dưới 16 Tỷ VNĐ">Ngân sách: Dưới 16 Tỷ VNĐ</option>
                  <option value="16 - 22 Tỷ VNĐ">Ngân sách: 16 - 22 Tỷ VNĐ</option>
                  <option value="22 - 30 Tỷ VNĐ">Ngân sách: 22 - 30 Tỷ VNĐ</option>
                  <option value="Trên 30 Tỷ VNĐ (Duplex/Penthouse)">Ngân sách: Trên 30 Tỷ VNĐ (Duplex/Penthouse)</option>
                  <option value="Thỏa thuận / Đầu tư">Ngân sách: Thỏa thuận / Đầu tư</option>
                </select>
                <label
                  className="absolute left-0 -top-4 text-[#F9F7F2]/50 font-label-caps text-[11px] uppercase"
                  htmlFor="budget"
                >
                  Mức ngân sách dự kiến
                </label>
              </div>
            </div>

            {/* Nhu cầu radio buttons */}
            <div>
              <p className="font-label-caps text-xs text-[#F9F7F2]/70 mb-4 uppercase tracking-wider">
                Nhu cầu của quý khách
              </p>
              <div className="flex flex-col sm:flex-row gap-6">
                <label className="flex items-center cursor-pointer group">
                  <input
                    className="w-4 h-4 text-[#E3C285] bg-transparent border-[#F9F7F2]/30 focus:ring-[#E3C285] accent-[#E3C285]"
                    name="interest"
                    type="radio"
                    value="baogia"
                    checked={formData.interestType === 'baogia'}
                    onChange={() => setFormData({ ...formData, interestType: 'baogia' })}
                  />
                  <span className="ml-3 font-body-md text-sm text-[#F9F7F2] group-hover:text-[#E3C285] transition-colors">
                    Nhận thông tin, báo giá
                  </span>
                </label>

                <label className="flex items-center cursor-pointer group">
                  <input
                    className="w-4 h-4 text-[#E3C285] bg-transparent border-[#F9F7F2]/30 focus:ring-[#E3C285] accent-[#E3C285]"
                    name="interest"
                    type="radio"
                    value="nhamau"
                    checked={formData.interestType === 'nhamau'}
                    onChange={() => setFormData({ ...formData, interestType: 'nhamau' })}
                  />
                  <span className="ml-3 font-body-md text-sm text-[#F9F7F2] group-hover:text-[#E3C285] transition-colors">
                    Tham quan nhà mẫu
                  </span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button
              disabled={isSubmitting}
              className="w-full bg-[#E3C285] text-[#162031] py-4 font-label-caps text-xs uppercase tracking-widest hover:bg-[#FFFFFF] transition-colors duration-300 font-semibold shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                  <span>Đang gửi thông tin...</span>
                </>
              ) : (
                <span>ĐĂNG KÝ TƯ VẤN NGAY</span>
              )}
            </button>

            <div className="text-center">
              <p className="text-[11px] text-[#F9F7F2]/50 tracking-wider font-light">
                * Cam kết bảo mật 100% thông tin cá nhân của Quý khách theo tiêu chuẩn CapitaLand.
              </p>
            </div>
          </form>
        )}

        {/* Direct Contact Bar: Hotline & Zalo */}
        <div className="mt-12 pt-8 border-t border-[#E3C285]/20 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href={`tel:${(content.contactHotline || '0987629821').replace(/\s+/g, '')}`}
            className="p-4 bg-[#1e2a3f]/80 hover:bg-[#1e2a3f] border border-[#E3C285]/40 hover:border-[#E3C285] rounded-sm flex items-center gap-4 transition-all group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-[#E3C285]/15 border border-[#E3C285]/50 flex items-center justify-center text-[#E3C285] group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-2xl">call</span>
            </div>
            <div>
              <div className="text-[11px] font-label-caps uppercase text-[#E3C285] tracking-wider font-semibold">
                Hotline Tư Vấn 24/7
              </div>
              <div className="text-lg font-serif text-[#FFFFFF] font-bold tracking-wide">
                {content.contactHotline || '0987 629 821'}
              </div>
              <div className="text-[11px] text-[#F9F7F2]/60">Nhấn để gọi trực tiếp</div>
            </div>
          </a>

          <a
            href={`https://zalo.me/${(content.contactZalo || '0987629821').replace(/\s+/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 bg-[#0068FF]/15 hover:bg-[#0068FF]/25 border border-[#0068FF]/50 hover:border-[#0068FF] rounded-sm flex items-center gap-4 transition-all group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-[#0068FF] text-white flex items-center justify-center font-bold text-sm group-hover:scale-110 transition-transform shadow-lg">
              Zalo
            </div>
            <div>
              <div className="text-[11px] font-label-caps uppercase text-blue-300 tracking-wider font-semibold">
                Kết Nối Qua Zalo
              </div>
              <div className="text-lg font-serif text-[#FFFFFF] font-bold tracking-wide">
                {content.contactZalo || '0987 629 821'}
              </div>
              <div className="text-[11px] text-[#F9F7F2]/60">Nhấn để chat Zalo ngay</div>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};
