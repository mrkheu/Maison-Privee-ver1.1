import React, { useState } from 'react';

interface FinancialCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConsultationRequest: () => void;
}

export const FinancialCalculatorModal: React.FC<FinancialCalculatorModalProps> = ({
  isOpen,
  onClose,
  onConsultationRequest,
}) => {
  const [apartmentPrice, setApartmentPrice] = useState<number>(19400000000); // 19.4 tỷ (Căn 98m2 đơn giá 198tr/m2)
  const [loanPercent, setLoanPercent] = useState<number>(50); // 50%
  const [loanYears, setLoanYears] = useState<number>(20); // 20 năm
  const [interestRate, setInterestRate] = useState<number>(7.5); // 7.5%

  if (!isOpen) return null;

  const loanAmount = (apartmentPrice * loanPercent) / 100;
  const initialEquity = apartmentPrice - loanAmount;
  
  // Calculate approximate monthly payment
  const monthlyRate = interestRate / 100 / 12;
  const totalMonths = loanYears * 12;
  const monthlyPrincipal = loanAmount / totalMonths;
  const firstMonthInterest = loanAmount * monthlyRate;
  const totalMonthlyEstimate = monthlyPrincipal + firstMonthInterest;

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
      <div
        className="bg-[#fbf9f4] border border-[#E3C285]/50 shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto relative rounded-sm"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-[#162031] text-[#FFFFFF] px-6 py-5 flex items-center justify-between border-b border-[#E3C285]/30">
          <div>
            <span className="text-[#E3C285] font-label-caps text-[11px] uppercase tracking-widest">
              CÔNG CỤ DỰ TOÁN TÀI CHÍNH
            </span>
            <h3 className="font-headline-md text-xl md:text-2xl text-[#FFFFFF] font-serif">
              Bảng Tính Lịch Thanh Toán & Trả Góp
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

        {/* Calculator Body */}
        <div className="p-6 md:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Input Controls */}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#162031] mb-2 font-semibold">
                  Giá trị căn hộ dự kiến (VNĐ)
                </label>
                <div className="text-xl font-serif text-[#735b28] font-bold mb-2">
                  {formatVND(apartmentPrice)}
                </div>
                <input
                  type="range"
                  min={18000000000}
                  max={55000000000}
                  step={200000000}
                  value={apartmentPrice}
                  onChange={(e) => setApartmentPrice(Number(e.target.value))}
                  className="w-full accent-[#735b28]"
                />
                <div className="flex justify-between text-[11px] text-[#7f7668]">
                  <span>18 Tỷ (2PN+1)</span>
                  <span>32 Tỷ (3PN VIP)</span>
                  <span>55 Tỷ (4PN+)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#162031] mb-2 font-semibold">
                  Tỷ lệ vay ngân hàng: <span className="text-[#735b28]">{loanPercent}%</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={70}
                  step={5}
                  value={loanPercent}
                  onChange={(e) => setLoanPercent(Number(e.target.value))}
                  className="w-full accent-[#735b28]"
                />
                <div className="flex justify-between text-[11px] text-[#7f7668]">
                  <span>0% (Tự có 100%)</span>
                  <span>50%</span>
                  <span>70% (Tối đa)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1 font-semibold">
                    Thời gian vay
                  </label>
                  <select
                    value={loanYears}
                    onChange={(e) => setLoanYears(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#d0c5b5] text-sm text-[#162031]"
                  >
                    <option value={5}>5 Năm</option>
                    <option value={10}>10 Năm</option>
                    <option value={15}>15 Năm</option>
                    <option value={20}>20 Năm</option>
                    <option value={25}>25 Năm</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#162031] mb-1 font-semibold">
                    Lãi suất tham chiếu (%)
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#d0c5b5] text-sm text-[#162031]"
                  />
                </div>
              </div>
            </div>

            {/* Results Panel */}
            <div className="bg-[#FFFFFF] border border-[#E3C285]/30 p-6 flex flex-col justify-between shadow-md">
              <div>
                <div className="text-xs font-label-caps uppercase tracking-wider text-[#735b28] mb-1">
                  Kế hoạch thanh toán đề xuất
                </div>
                <div className="text-sm text-[#7f7668] mb-4">
                  Áp dụng chính sách thanh toán 50% đến khi nhận nhà (2029)
                </div>

                <div className="space-y-3 border-y border-[#f0eee9] py-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#4d463a]">Vốn tự có ban đầu:</span>
                    <span className="font-semibold text-[#162031]">{formatVND(initialEquity)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4d463a]">Số tiền vay dự kiến:</span>
                    <span className="font-semibold text-[#735b28]">{formatVND(loanAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4d463a]">Gốc & Lãi tháng đầu (ước tính):</span>
                    <span className="font-bold text-[#162031] text-base">
                      {loanAmount > 0 ? formatVND(totalMonthlyEstimate) + ' / tháng' : '0 VNĐ'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-[#f5f3ee] text-xs text-[#4d463a] leading-relaxed">
                  <strong className="text-[#162031]">Lưu ý đặc quyền:</strong> Chương trình hỗ trợ lãi suất 0% và ân hạn nợ gốc từ ngân hàng đối tác trong thời gian xây dựng (lên tới 24 tháng).
                </div>
              </div>

              <div className="mt-6 pt-4">
                <button
                  onClick={() => {
                    onClose();
                    onConsultationRequest();
                  }}
                  type="button"
                  className="w-full py-3 bg-[#162031] text-[#E3C285] font-label-caps text-xs uppercase tracking-widest hover:bg-[#735b28] hover:text-[#FFFFFF] transition-colors border border-[#E3C285] cursor-pointer"
                >
                  Nhận Bảng Tiến Độ Thanh Toán Chi Tiết
                </button>

                <div className="mt-3 text-center text-xs text-[#7f7668]">
                  Tư vấn phương án tài chính qua Hotline: <a href="tel:0987629821" className="text-[#735b28] font-bold">0987 629 821</a> hoặc <a href="https://zalo.me/0987629821" target="_blank" rel="noopener noreferrer" className="text-[#0068FF] font-bold">Zalo</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
