import React, { useState, useRef } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { PRESET_GALLERY_IMAGES } from '../data/defaultSiteContent';

export const SiteContentManager: React.FC = () => {
  const { content, updateField, saveChanges, resetToDefaults, isSaving, hasUnsavedChanges, lastSavedAt } =
    useSiteContent();

  const [activeTab, setActiveTab] = useState<'hero' | 'intro' | 'payment' | 'location' | 'contact' | 'footer'>('hero');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [imagePreviewModal, setImagePreviewModal] = useState<{ title: string; url: string } | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentUploadField, setCurrentUploadField] = useState<keyof typeof content | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSave = async () => {
    try {
      await saveChanges();
      showToast('✅ Đã lưu toàn bộ thông tin nội dung lên hệ thống Cloud Firestore thành công!');
    } catch (err: any) {
      showToast('⚠️ Đã lưu vào bộ nhớ an toàn (Firestore: ' + (err.message || 'kết nối') + ')');
    }
  };

  const handleReset = async () => {
    try {
      await resetToDefaults();
      setIsResetConfirmOpen(false);
      showToast('Đã khôi phục nội dung gốc của dự án!');
    } catch (err: any) {
      showToast('Lỗi khi khôi phục: ' + err.message);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUploadField) return;

    if (file.size > 12 * 1024 * 1024) {
      alert('Kích thước ảnh vượt quá 12MB. Vui lòng chọn ảnh nhẹ hơn.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        updateField(currentUploadField, result);
        showToast('Đã tải ảnh lên thành công! Nhấn "Lưu Thay Đổi" để áp dụng lên website.');
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerUpload = (field: keyof typeof content) => {
    setCurrentUploadField(field);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Sticky Save Bar */}
      <div className="sticky top-0 z-30 bg-[#162031]/95 backdrop-blur-md p-4 rounded-xl border border-[#E3C285]/40 shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#E3C285]/20 border border-[#E3C285]/40 flex items-center justify-center text-[#E3C285]">
            <span className="material-symbols-outlined text-2xl">edit_note</span>
          </div>
          <div>
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              Chỉnh Sửa Toàn Bộ Nội Dung Website
              {hasUnsavedChanges && (
                <span className="px-2 py-0.5 text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full font-sans font-normal animate-pulse">
                  Có thay đổi chưa lưu
                </span>
              )}
            </h2>
            <p className="text-xs text-gray-400">
              {lastSavedAt ? `Lần lưu gần nhất: ${lastSavedAt}` : 'Mọi thông tin chỉnh sửa sẽ được lưu trực tiếp vào Cloud Firestore'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-3 py-2 text-xs font-medium text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg border border-gray-700 transition flex items-center gap-1.5 cursor-pointer"
            title="Khôi phục nội dung mặc định"
          >
            <span className="material-symbols-outlined text-sm">restart_alt</span>
            Khôi phục gốc
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg cursor-pointer transition ${
              hasUnsavedChanges
                ? 'bg-gradient-to-r from-[#C5A262] to-[#E3C285] text-[#0A1118] hover:shadow-[#E3C285]/30 hover:scale-[1.02]'
                : 'bg-[#C5A262]/80 text-[#0A1118] hover:bg-[#C5A262]'
            }`}
          >
            {isSaving ? (
              <>
                <span className="material-symbols-outlined text-base animate-spin">sync</span>
                Đang lưu lên máy chủ...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-base">save</span>
                {hasUnsavedChanges ? 'LƯU THAY ĐỔI NGAY' : 'LƯU NỘI DUNG'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-500/60 text-emerald-200 rounded-xl text-xs flex items-center justify-between gap-3 shadow-xl backdrop-blur-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-emerald-400 text-base">check_circle</span>
            <span className="font-medium">{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-400 hover:text-white">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-800">
        {[
          { id: 'hero', label: '1. Banner Đầu Trang (Hero)', icon: 'wallpaper' },
          { id: 'intro', label: '2. Dấu Ấn Tinh Hoa', icon: 'diamond' },
          { id: 'payment', label: '3. Chính Sách Bán Hàng', icon: 'payments' },
          { id: 'location', label: '4. Vị Trí Dự Án', icon: 'map' },
          { id: 'contact', label: '5. Thông Tin Liên Hệ & Hotline', icon: 'call' },
          { id: 'footer', label: '6. Chân Trang (Footer)', icon: 'view_agenda' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition flex items-center gap-2 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#E3C285] text-[#0A1118] shadow-md font-bold'
                : 'bg-[#162031] text-gray-300 hover:text-white hover:bg-gray-800 border border-gray-800'
            }`}
          >
            <span className="material-symbols-outlined text-base">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Hero Section */}
      {activeTab === 'hero' && (
        <div className="bg-[#162031] border border-gray-800 rounded-xl p-6 space-y-6 shadow-xl">
          <div className="border-b border-gray-800 pb-4">
            <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E3C285]">wallpaper</span>
              Cấu Hình Banner Mở Đầu (Hero Section)
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Banner chính hiển thị đầu tiên khi khách hàng truy cập website.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Tiêu Đề Phụ (Eyebrow)</label>
                <input
                  type="text"
                  value={content.heroSubtitle}
                  onChange={(e) => updateField('heroSubtitle', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                  placeholder="VD: TUYỆT TÁC CĂN HỘ HẠNG SANG"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Tên Dự Án (Tiêu Đề Lớn)</label>
                <input
                  type="text"
                  value={content.heroTitle}
                  onChange={(e) => updateField('heroTitle', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-sm font-bold text-white focus:border-[#E3C285] focus:outline-none font-serif tracking-wider"
                  placeholder="VD: MAISON PRIVÉE"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Vị Trí Rút Gọn</label>
                <input
                  type="text"
                  value={content.heroLocation}
                  onChange={(e) => updateField('heroLocation', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                  placeholder="VD: Khu đô thị Nam Thăng Long (Ciputra), Tây Hồ, Hà Nội"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Đoạn Văn Mô Tả Giới Thiệu</label>
                <textarea
                  rows={3}
                  value={content.heroDescription}
                  onChange={(e) => updateField('heroDescription', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Nút Kêu Gọi 1 (Chính)</label>
                  <input
                    type="text"
                    value={content.heroCtaPrimary}
                    onChange={(e) => updateField('heroCtaPrimary', e.target.value)}
                    className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Nút Kêu Gọi 2 (Phụ)</label>
                  <input
                    type="text"
                    value={content.heroCtaSecondary}
                    onChange={(e) => updateField('heroCtaSecondary', e.target.value)}
                    className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Hero Image Preview & Upload */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Ảnh Nền Hero (Background Image)</label>
                <div className="relative rounded-xl overflow-hidden border border-gray-700 aspect-video bg-black/40 group">
                  <img
                    src={content.heroBgImage}
                    alt="Hero Background"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                    <button
                      onClick={() => triggerUpload('heroBgImage')}
                      className="px-3 py-2 bg-[#E3C285] text-black text-xs font-bold rounded-lg shadow cursor-pointer hover:bg-amber-400 flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">upload</span>
                      Tải ảnh từ máy
                    </button>
                    <button
                      onClick={() => setImagePreviewModal({ title: 'Ảnh Nền Hero', url: content.heroBgImage })}
                      className="p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700"
                    >
                      <span className="material-symbols-outlined text-sm">visibility</span>
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Hoặc dán trực tiếp đường dẫn URL ảnh nền:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={content.heroBgImage}
                    onChange={(e) => updateField('heroBgImage', e.target.value)}
                    className="flex-1 bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                    placeholder="https://..."
                  />
                  <button
                    onClick={() => triggerUpload('heroBgImage')}
                    className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs rounded-lg border border-gray-700 cursor-pointer flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">upload_file</span>
                    Tải File
                  </button>
                </div>
              </div>

              {/* Preset Gallery Picker */}
              <div>
                <label className="block text-[11px] text-gray-400 mb-2">Hoặc chọn nhanh từ thư viện mẫu:</label>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_GALLERY_IMAGES.slice(0, 3).map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => updateField('heroBgImage', preset.url)}
                      className="group relative rounded-lg overflow-hidden border border-gray-800 hover:border-[#E3C285] aspect-video text-left cursor-pointer"
                    >
                      <img src={preset.url} alt={preset.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Introduction Section */}
      {activeTab === 'intro' && (
        <div className="bg-[#162031] border border-gray-800 rounded-xl p-6 space-y-6 shadow-xl">
          <div className="border-b border-gray-800 pb-4">
            <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E3C285]">diamond</span>
              Cấu Hình Khối "Dấu Ấn Tinh Hoa" (Tổng Quan Dự Án)
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Phần mô tả chi tiết quy mô dự án và 3 chỉ số biểu tượng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Nhãn Danh Mục</label>
                  <input
                    type="text"
                    value={content.introCategory}
                    onChange={(e) => updateField('introCategory', e.target.value)}
                    className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                    placeholder="TỔNG QUAN DỰ ÁN"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Tiêu Đề Khối</label>
                  <input
                    type="text"
                    value={content.introTitle}
                    onChange={(e) => updateField('introTitle', e.target.value)}
                    className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white font-serif font-bold focus:border-[#E3C285] focus:outline-none"
                    placeholder="Dấu Ấn Tinh Hoa"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Đoạn Văn Giới Thiệu 1</label>
                <textarea
                  rows={3}
                  value={content.introParagraph1}
                  onChange={(e) => updateField('introParagraph1', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Đoạn Văn Giới Thiệu 2</label>
                <textarea
                  rows={3}
                  value={content.introParagraph2}
                  onChange={(e) => updateField('introParagraph2', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none leading-relaxed"
                />
              </div>

              {/* 3 Key Stats */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-[#E3C285] mb-2 uppercase">3 Chỉ Số Thống Kê Điểm Nhấn</label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#0e1622] p-2.5 rounded-lg border border-gray-700 space-y-1.5">
                    <input
                      type="text"
                      value={content.introStat1Number}
                      onChange={(e) => updateField('introStat1Number', e.target.value)}
                      className="w-full bg-transparent font-bold text-center text-sm text-[#E3C285] border-b border-gray-700 focus:outline-none"
                      placeholder="490"
                    />
                    <input
                      type="text"
                      value={content.introStat1Label}
                      onChange={(e) => updateField('introStat1Label', e.target.value)}
                      className="w-full bg-transparent text-[10px] text-center text-gray-400 focus:outline-none"
                      placeholder="CĂN HỘ GIỚI HẠN"
                    />
                  </div>

                  <div className="bg-[#0e1622] p-2.5 rounded-lg border border-gray-700 space-y-1.5">
                    <input
                      type="text"
                      value={content.introStat2Number}
                      onChange={(e) => updateField('introStat2Number', e.target.value)}
                      className="w-full bg-transparent font-bold text-center text-sm text-[#E3C285] border-b border-gray-700 focus:outline-none"
                      placeholder="2029"
                    />
                    <input
                      type="text"
                      value={content.introStat2Label}
                      onChange={(e) => updateField('introStat2Label', e.target.value)}
                      className="w-full bg-transparent text-[10px] text-center text-gray-400 focus:outline-none"
                      placeholder="NĂM BÀN GIAO"
                    />
                  </div>

                  <div className="bg-[#0e1622] p-2.5 rounded-lg border border-gray-700 space-y-1.5">
                    <input
                      type="text"
                      value={content.introStat3Number}
                      onChange={(e) => updateField('introStat3Number', e.target.value)}
                      className="w-full bg-transparent font-bold text-center text-sm text-[#E3C285] border-b border-gray-700 focus:outline-none"
                      placeholder="246"
                    />
                    <input
                      type="text"
                      value={content.introStat3Label}
                      onChange={(e) => updateField('introStat3Label', e.target.value)}
                      className="w-full bg-transparent text-[10px] text-center text-gray-400 focus:outline-none"
                      placeholder="THANG MÁY RIÊNG"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Intro Image */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Ảnh Đại Diện Khối Tổng Quan</label>
                <div className="relative rounded-xl overflow-hidden border border-gray-700 aspect-video bg-black/40 group">
                  <img
                    src={content.introImage}
                    alt="Intro"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                    <button
                      onClick={() => triggerUpload('introImage')}
                      className="px-3 py-2 bg-[#E3C285] text-black text-xs font-bold rounded-lg shadow cursor-pointer hover:bg-amber-400 flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">upload</span>
                      Tải ảnh từ máy
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Đường dẫn URL ảnh:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={content.introImage}
                    onChange={(e) => updateField('introImage', e.target.value)}
                    className="flex-1 bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                  />
                  <button
                    onClick={() => triggerUpload('introImage')}
                    className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs rounded-lg border border-gray-700 cursor-pointer"
                  >
                    Tải File
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Huy Hiệu Góc (Tiêu Đề)</label>
                  <input
                    type="text"
                    value={content.introBadgeTitle}
                    onChange={(e) => updateField('introBadgeTitle', e.target.value)}
                    className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                    placeholder="Tâm Điểm Ciputra"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Huy Hiệu Góc (Phụ)</label>
                  <input
                    type="text"
                    value={content.introBadgeSubtitle}
                    onChange={(e) => updateField('introBadgeSubtitle', e.target.value)}
                    className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                    placeholder="TÂY HỒ - HÀ NỘI"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Payment Policy */}
      {activeTab === 'payment' && (
        <div className="bg-[#162031] border border-gray-800 rounded-xl p-6 space-y-6 shadow-xl">
          <div className="border-b border-gray-800 pb-4">
            <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E3C285]">payments</span>
              Cấu Hình Chính Sách Thanh Toán & Bán Hàng
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Tiêu Đề Chính</label>
                <input
                  type="text"
                  value={content.paymentTitle}
                  onChange={(e) => updateField('paymentTitle', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs font-serif font-bold text-white focus:border-[#E3C285] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Mô Tả Tổng Quan</label>
                <textarea
                  rows={3}
                  value={content.paymentSubtitle}
                  onChange={(e) => updateField('paymentSubtitle', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none leading-relaxed"
                />
              </div>

              {/* 3 Perks */}
              <div className="space-y-3 pt-2">
                <label className="block text-xs font-semibold text-[#E3C285] uppercase">3 Gói Ưu Đãi Nổi Bật</label>

                <div className="bg-[#0e1622] p-3 rounded-lg border border-gray-700 space-y-2">
                  <input
                    type="text"
                    value={content.paymentPerk1Title}
                    onChange={(e) => updateField('paymentPerk1Title', e.target.value)}
                    className="w-full bg-transparent font-bold text-xs text-[#E3C285] border-b border-gray-700 focus:outline-none"
                    placeholder="Ưu đãi 1"
                  />
                  <input
                    type="text"
                    value={content.paymentPerk1Desc}
                    onChange={(e) => updateField('paymentPerk1Desc', e.target.value)}
                    className="w-full bg-transparent text-xs text-gray-300 focus:outline-none"
                    placeholder="Mô tả ưu đãi 1"
                  />
                </div>

                <div className="bg-[#0e1622] p-3 rounded-lg border border-gray-700 space-y-2">
                  <input
                    type="text"
                    value={content.paymentPerk2Title}
                    onChange={(e) => updateField('paymentPerk2Title', e.target.value)}
                    className="w-full bg-transparent font-bold text-xs text-[#E3C285] border-b border-gray-700 focus:outline-none"
                    placeholder="Ưu đãi 2"
                  />
                  <input
                    type="text"
                    value={content.paymentPerk2Desc}
                    onChange={(e) => updateField('paymentPerk2Desc', e.target.value)}
                    className="w-full bg-transparent text-xs text-gray-300 focus:outline-none"
                    placeholder="Mô tả ưu đãi 2"
                  />
                </div>

                <div className="bg-[#0e1622] p-3 rounded-lg border border-gray-700 space-y-2">
                  <input
                    type="text"
                    value={content.paymentPerk3Title}
                    onChange={(e) => updateField('paymentPerk3Title', e.target.value)}
                    className="w-full bg-transparent font-bold text-xs text-[#E3C285] border-b border-gray-700 focus:outline-none"
                    placeholder="Ưu đãi 3"
                  />
                  <input
                    type="text"
                    value={content.paymentPerk3Desc}
                    onChange={(e) => updateField('paymentPerk3Desc', e.target.value)}
                    className="w-full bg-transparent text-xs text-gray-300 focus:outline-none"
                    placeholder="Mô tả ưu đãi 3"
                  />
                </div>
              </div>
            </div>

            {/* Payment Image */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Ảnh Minh Họa Chính Sách</label>
                <div className="relative rounded-xl overflow-hidden border border-gray-700 aspect-video bg-black/40 group">
                  <img
                    src={content.paymentImage}
                    alt="Payment"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                    <button
                      onClick={() => triggerUpload('paymentImage')}
                      className="px-3 py-2 bg-[#E3C285] text-black text-xs font-bold rounded-lg shadow cursor-pointer hover:bg-amber-400 flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">upload</span>
                      Tải ảnh từ máy
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Đường dẫn URL ảnh:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={content.paymentImage}
                    onChange={(e) => updateField('paymentImage', e.target.value)}
                    className="flex-1 bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                  />
                  <button
                    onClick={() => triggerUpload('paymentImage')}
                    className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs rounded-lg border border-gray-700 cursor-pointer"
                  >
                    Tải File
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Location */}
      {activeTab === 'location' && (
        <div className="bg-[#162031] border border-gray-800 rounded-xl p-6 space-y-6 shadow-xl">
          <div className="border-b border-gray-800 pb-4">
            <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E3C285]">map</span>
              Cấu Hình Khối Vị Trí Dự Án
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Tiêu Đề Vị Trí</label>
                <input
                  type="text"
                  value={content.locationTitle}
                  onChange={(e) => updateField('locationTitle', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs font-serif font-bold text-white focus:border-[#E3C285] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Đoạn Văn Mô Tả Vị Trí & Kết Nối Giao Thông</label>
                <textarea
                  rows={4}
                  value={content.locationSubtitle}
                  onChange={(e) => updateField('locationSubtitle', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none leading-relaxed"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Ảnh Bản Đồ / Sơ Đồ Vị Trí</label>
                <div className="relative rounded-xl overflow-hidden border border-gray-700 aspect-video bg-black/40 group">
                  <img
                    src={content.locationImage}
                    alt="Location"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                    <button
                      onClick={() => triggerUpload('locationImage')}
                      className="px-3 py-2 bg-[#E3C285] text-black text-xs font-bold rounded-lg shadow cursor-pointer hover:bg-amber-400 flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">upload</span>
                      Tải ảnh từ máy
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Đường dẫn URL ảnh bản đồ:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={content.locationImage}
                    onChange={(e) => updateField('locationImage', e.target.value)}
                    className="flex-1 bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                  />
                  <button
                    onClick={() => triggerUpload('locationImage')}
                    className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs rounded-lg border border-gray-700 cursor-pointer"
                  >
                    Tải File
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Contact & Hotline */}
      {activeTab === 'contact' && (
        <div className="bg-[#162031] border border-gray-800 rounded-xl p-6 space-y-6 shadow-xl">
          <div className="border-b border-gray-800 pb-4">
            <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E3C285]">call</span>
              Cấu Hình Số Hotline, Zalo & Địa Chỉ Tiếp Nhận Khách Hàng
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Các thông tin liên hệ được đồng bộ trực tiếp lên nút gọi nhanh, chatbot AI và form đặt lịch.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Số Điện Thoại Hotline</label>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#E3C285] text-lg">phone_in_talk</span>
                  <input
                    type="text"
                    value={content.contactHotline}
                    onChange={(e) => updateField('contactHotline', e.target.value)}
                    className="flex-1 bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-sm font-bold text-white focus:border-[#E3C285] focus:outline-none"
                    placeholder="0987 629 821"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Số Điện Thoại Zalo / Link Zalo</label>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-400 text-lg">chat</span>
                  <input
                    type="text"
                    value={content.contactZalo}
                    onChange={(e) => updateField('contactZalo', e.target.value)}
                    className="flex-1 bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                    placeholder="0987 629 821"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Hòm Thư Điện Tử (Email)</label>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-amber-400 text-lg">mail</span>
                  <input
                    type="text"
                    value={content.contactEmail}
                    onChange={(e) => updateField('contactEmail', e.target.value)}
                    className="flex-1 bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                    placeholder="contact@maisonprivee-ciputra.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Địa Chỉ Nhà Mẫu & Sales Gallery</label>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-400 text-lg">location_on</span>
                  <input
                    type="text"
                    value={content.contactAddress}
                    onChange={(e) => updateField('contactAddress', e.target.value)}
                    className="flex-1 bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                    placeholder="KĐT Ciputra Nam Thăng Long, Tây Hồ, Hà Nội"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Tiêu Đề Khối Đăng Ký Tư Vấn</label>
                <input
                  type="text"
                  value={content.contactTitle}
                  onChange={(e) => updateField('contactTitle', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs font-serif font-bold text-white focus:border-[#E3C285] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Mô Tả Hướng Dẫn Khách Đăng Ký</label>
                <textarea
                  rows={3}
                  value={content.contactSubtitle}
                  onChange={(e) => updateField('contactSubtitle', e.target.value)}
                  className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none leading-relaxed"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Footer */}
      {activeTab === 'footer' && (
        <div className="bg-[#162031] border border-gray-800 rounded-xl p-6 space-y-6 shadow-xl">
          <div className="border-b border-gray-800 pb-4">
            <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E3C285]">view_agenda</span>
              Cấu Hình Chân Trang (Footer)
            </h3>
          </div>

          <div className="space-y-4 max-w-2xl">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Tên Thương Hiệu Footer</label>
              <input
                type="text"
                value={content.footerBrand}
                onChange={(e) => updateField('footerBrand', e.target.value)}
                className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none font-serif tracking-wider"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Dòng Bản Quyền (Copyright)</label>
              <input
                type="text"
                value={content.footerCopyright}
                onChange={(e) => updateField('footerCopyright', e.target.value)}
                className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Địa Chỉ Pháp Lý Dự Án</label>
              <input
                type="text"
                value={content.footerAddress}
                onChange={(e) => updateField('footerAddress', e.target.value)}
                className="w-full bg-[#0e1622] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#E3C285] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-between p-4 bg-[#162031] border border-gray-800 rounded-xl">
        <span className="text-xs text-gray-400">
          Hãy nhấn <strong className="text-[#E3C285]">"LƯU THAY ĐỔI"</strong> để cập nhật toàn bộ nội dung lên website trực tiếp.
        </span>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-[#C5A262] to-[#E3C285] text-[#0A1118] hover:shadow-lg hover:shadow-[#E3C285]/20 cursor-pointer transition flex items-center gap-2"
        >
          {isSaving ? (
            <>
              <span className="material-symbols-outlined text-base animate-spin">sync</span>
              Đang lưu...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-base">save</span>
              LƯU TẤT CẢ THAY ĐỔI
            </>
          )}
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#162031] border border-red-500/40 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <span className="material-symbols-outlined text-2xl">warning</span>
              <h4 className="text-base font-bold text-white">Khôi phục nội dung gốc?</h4>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Thao tác này sẽ đặt lại tất cả các đoạn văn, tiêu đề, số hotline và ảnh về thiết lập mặc định của chủ đầu tư.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 text-xs bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg cursor-pointer"
              >
                Xác nhận khôi phục
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {imagePreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#162031] border border-gray-700 rounded-xl max-w-3xl w-full p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2">
              <h4 className="text-sm font-bold text-white">{imagePreviewModal.title}</h4>
              <button
                onClick={() => setImagePreviewModal(null)}
                className="text-gray-400 hover:text-white p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden rounded-lg bg-black flex items-center justify-center">
              <img src={imagePreviewModal.url} alt="Preview" className="max-h-[70vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
