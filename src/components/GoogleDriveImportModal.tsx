import React, { useState, useEffect } from 'react';
import {
  extractGoogleDriveFileId,
  isGoogleDriveUrl,
  transformGoogleDriveUrl,
  parseMultipleGoogleDriveLinks,
  ParsedDriveItem,
} from '../utils/googleDriveUtils';

export interface GoogleDriveImportResultItem {
  id: string;
  fileId: string;
  directUrl: string;
  thumbnailUrl: string;
  title: string;
  category?: string;
  badge?: string;
  tagline?: string;
  description?: string;
}

export interface GoogleDriveImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  defaultCategory?: string;
  categories?: Array<{ id: string; label: string }>;
  allowMultiple?: boolean;
  onImportSingle?: (item: GoogleDriveImportResultItem) => void;
  onImportMultiple?: (items: GoogleDriveImportResultItem[], replaceExisting?: boolean) => void;
}

export const GoogleDriveImportModal: React.FC<GoogleDriveImportModalProps> = ({
  isOpen,
  onClose,
  title = 'Chọn & Nhập Ảnh Từ Google Drive',
  subtitle = 'Nhập link Google Drive trực tiếp để tải ảnh siêu tốc qua Google CDN, không lo lỗi dung lượng.',
  defaultCategory = 'wellness',
  categories = [
    { id: 'wellness', label: 'Resort Wellness' },
    { id: 'exclusive', label: 'Độc Bản & Riêng Tư' },
    { id: 'architecture', label: 'Kiến Trúc & Tầm Nhìn' },
    { id: 'landscape', label: 'Cảnh Quan' },
  ],
  allowMultiple = true,
  onImportSingle,
  onImportMultiple,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'bulk' | 'single' | 'guide'>(allowMultiple ? 'bulk' : 'single');

  // Bulk links state
  const [bulkInputText, setBulkInputText] = useState('');
  const [parsedItems, setParsedItems] = useState<
    Array<ParsedDriveItem & { category: string; badge: string; tagline: string; description: string }>
  >([]);
  const [bulkCategory, setBulkCategory] = useState(defaultCategory);
  const [replaceExisting, setReplaceExisting] = useState(false);

  // Single link state
  const [singleLink, setSingleLink] = useState('');
  const [singleTitle, setSingleTitle] = useState('');
  const [singleCategory, setSingleCategory] = useState(defaultCategory);
  const [singleBadge, setSingleBadge] = useState('Đặc Quyền');
  const [singleTagline, setSingleTagline] = useState('Maison Privée Ciputra');
  const [singleDescription, setSingleDescription] = useState('');
  const [singleImageStatus, setSingleImageStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  // Live parsing when bulk text changes
  useEffect(() => {
    if (!bulkInputText.trim()) {
      setParsedItems([]);
      return;
    }
    const items = parseMultipleGoogleDriveLinks(bulkInputText);
    setParsedItems(
      items.map((item, idx) => ({
        ...item,
        category: bulkCategory,
        badge: 'Đặc Quyền',
        tagline: 'Maison Privée Ciputra',
        description: `Không gian tiện ích đặc quyền ${item.suggestedTitle} chuẩn quốc tế.`,
      }))
    );
  }, [bulkInputText, bulkCategory]);

  // Update categories of all staged items when bulk category changes
  const handleBulkCategoryChange = (newCat: string) => {
    setBulkCategory(newCat);
    setParsedItems((prev) => prev.map((item) => ({ ...item, category: newCat })));
  };

  // Single link test & check
  useEffect(() => {
    if (!singleLink.trim()) {
      setSingleImageStatus('idle');
      return;
    }
    const fileId = extractGoogleDriveFileId(singleLink);
    if (!fileId) {
      setSingleImageStatus('error');
      return;
    }

    setSingleImageStatus('loading');
    const directUrl = transformGoogleDriveUrl(singleLink);
    const img = new Image();
    img.onload = () => {
      setSingleImageStatus('success');
      if (!singleTitle.trim()) {
        setSingleTitle(`Hình ảnh Google Drive (${fileId.substring(0, 8)})`);
      }
    };
    img.onerror = () => {
      // Sometimes cors blocks or needs Anyone with the link
      setSingleImageStatus('error');
    };
    img.src = directUrl;
  }, [singleLink]);

  const handleUpdateItemTitle = (index: number, newTitle: string) => {
    setParsedItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], suggestedTitle: newTitle };
      return next;
    });
  };

  const handleUpdateItemCategory = (index: number, newCategory: string) => {
    setParsedItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], category: newCategory };
      return next;
    });
  };

  const handleRemoveItem = (index: number) => {
    setParsedItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleExecuteBulkImport = () => {
    if (parsedItems.length === 0) return;
    const formattedResults: GoogleDriveImportResultItem[] = parsedItems.map((item) => ({
      id: item.id,
      fileId: item.fileId,
      directUrl: item.directUrl,
      thumbnailUrl: item.thumbnailUrl,
      title: item.suggestedTitle,
      category: item.category,
      badge: item.badge,
      tagline: item.tagline,
      description: item.description,
    }));

    if (onImportMultiple) {
      onImportMultiple(formattedResults, replaceExisting);
      onClose();
    }
  };

  const handleExecuteSingleImport = () => {
    const fileId = extractGoogleDriveFileId(singleLink);
    if (!fileId) return;

    const directUrl = transformGoogleDriveUrl(singleLink);
    const resultItem: GoogleDriveImportResultItem = {
      id: `gdrive-${fileId}-${Date.now()}`,
      fileId,
      directUrl,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`,
      title: singleTitle.trim() || 'Hình ảnh Google Drive',
      category: singleCategory,
      badge: singleBadge,
      tagline: singleTagline,
      description: singleDescription || singleTitle,
    };

    if (onImportSingle) {
      onImportSingle(resultItem);
      onClose();
    } else if (onImportMultiple) {
      onImportMultiple([resultItem], false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#162031] border border-[#E3C285] max-w-4xl w-full rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/15 bg-[#121a29] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E3C285]/10 border border-[#E3C285]/40 flex items-center justify-center text-[#E3C285] shrink-0">
              <span className="material-symbols-outlined text-2xl">cloud_sync</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white">{title}</h3>
                <span className="px-2 py-0.5 bg-[#E3C285]/20 border border-[#E3C285]/40 text-[#E3C285] text-[10px] font-mono rounded">
                  Google Drive CDN
                </span>
              </div>
              <p className="text-xs text-[#F9F7F2]/70 font-light">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded transition-colors"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Tabs Bar */}
        <div className="flex items-center bg-[#101725] border-b border-white/10 px-4 pt-2 gap-2">
          {allowMultiple && (
            <button
              type="button"
              onClick={() => setActiveTab('bulk')}
              className={`px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'bulk'
                  ? 'border-[#E3C285] text-[#E3C285] font-bold bg-[#162031]/80 rounded-t'
                  : 'border-transparent text-white/60 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-base">dynamic_feed</span>
              <span>Dán Hàng Loạt Link ({parsedItems.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('single')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'single'
                ? 'border-[#E3C285] text-[#E3C285] font-bold bg-[#162031]/80 rounded-t'
                : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">link</span>
            <span>Nhập 1 Link Đơn</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'guide'
                ? 'border-[#E3C285] text-[#E3C285] font-bold bg-[#162031]/80 rounded-t'
                : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">help</span>
            <span>Hướng Dẫn Lấy Link Drive</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          {/* ========================================================================= */}
          {/* TAB 1: BULK LINKS IMPORT */}
          {/* ========================================================================= */}
          {activeTab === 'bulk' && (
            <div className="space-y-5">
              {/* Textarea Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Dán danh sách các đường link Google Drive vào đây:</span>
                  </label>
                  <span className="text-[11px] text-[#E3C285] font-mono">
                    Mỗi link 1 dòng (có thể kèm tiêu đề)
                  </span>
                </div>

                <textarea
                  rows={4}
                  value={bulkInputText}
                  onChange={(e) => setBulkInputText(e.target.value)}
                  placeholder={`Ví dụ:\nhttps://drive.google.com/file/d/1aB2c3D4e5F6/view?usp=sharing\nBể bơi Sole & Luna: https://drive.google.com/file/d/1xY2z3A4b5C6/view\nhttps://drive.google.com/file/d/1jK2l3M4n5P6/view?usp=drive_link`}
                  className="w-full bg-[#121a29] border border-[#E3C285]/40 rounded-lg p-3 text-xs sm:text-sm font-mono text-white placeholder-white/30 focus:outline-none focus:border-[#E3C285] focus:ring-1 focus:ring-[#E3C285]"
                />
              </div>

              {/* Bulk Default Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#121a29] p-3 rounded-lg border border-white/10">
                <div>
                  <label className="text-xs text-[#F9F7F2]/80 block mb-1">
                    Danh mục áp dụng chung:
                  </label>
                  <select
                    value={bulkCategory}
                    onChange={(e) => handleBulkCategoryChange(e.target.value)}
                    className="w-full bg-[#162031] border border-white/20 rounded px-3 py-1.5 text-xs text-white focus:border-[#E3C285] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-white/90">
                    <input
                      type="checkbox"
                      checked={replaceExisting}
                      onChange={(e) => setReplaceExisting(e.target.checked)}
                      className="w-4 h-4 rounded border-white/30 text-[#E3C285] focus:ring-0 cursor-pointer"
                    />
                    <span>Thay thế toàn bộ danh sách hiện tại bằng bộ ảnh này</span>
                  </label>
                </div>
              </div>

              {/* Parsed Live Previews Grid */}
              {parsedItems.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-white">
                    <span className="font-bold text-[#E3C285] flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-base">check_circle</span>
                      Đã nhận diện thành công {parsedItems.length} ảnh Google Drive:
                    </span>
                    <button
                      type="button"
                      onClick={() => setBulkInputText('')}
                      className="text-white/60 hover:text-red-400 text-xs transition-colors"
                    >
                      Xóa tất cả
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[280px] overflow-y-auto p-1 custom-scrollbar">
                    {parsedItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="bg-[#121a29] border border-white/15 rounded-lg p-2 flex gap-3 items-center group relative hover:border-[#E3C285] transition-colors"
                      >
                        <div className="w-16 h-16 rounded bg-black/50 overflow-hidden shrink-0 relative">
                          <img
                            src={item.directUrl}
                            alt={item.suggestedTitle}
                            onError={(e) => {
                              // If direct failed, fallback to thumbnail
                              (e.target as HTMLImageElement).src = item.thumbnailUrl;
                            }}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] text-center text-[#E3C285] font-mono">
                            #{idx + 1}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <input
                            type="text"
                            value={item.suggestedTitle}
                            onChange={(e) => handleUpdateItemTitle(idx, e.target.value)}
                            placeholder="Tiêu đề ảnh..."
                            className="w-full bg-[#162031] border border-white/10 rounded px-2 py-0.5 text-xs text-white focus:outline-none focus:border-[#E3C285]"
                          />
                          <select
                            value={item.category}
                            onChange={(e) => handleUpdateItemCategory(idx, e.target.value)}
                            className="w-full bg-[#162031] border border-white/10 rounded px-1.5 py-0.5 text-[11px] text-white/80 focus:outline-none"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1 text-white/40 hover:text-red-400 rounded transition-colors"
                          title="Xóa mục này"
                        >
                          <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {parsedItems.length === 0 && bulkInputText.trim() && (
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-yellow-300 text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">warning</span>
                  <span>
                    Chưa nhận diện được File ID Google Drive hợp lệ. Vui lòng kiểm tra định dạng link Google Drive.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: SINGLE LINK IMPORT */}
          {/* ========================================================================= */}
          {activeTab === 'single' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white">
                  Đường dẫn link chia sẻ Google Drive:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={singleLink}
                    onChange={(e) => setSingleLink(e.target.value)}
                    placeholder="https://drive.google.com/file/d/.../view?usp=sharing hoặc dán trực tiếp File ID"
                    className="w-full bg-[#121a29] border border-white/20 rounded-lg px-3 py-2 text-xs sm:text-sm font-mono text-white placeholder-white/30 focus:outline-none focus:border-[#E3C285]"
                  />
                  {singleImageStatus === 'loading' && (
                    <div className="absolute right-3 top-2.5 text-[#E3C285]">
                      <span className="material-symbols-outlined text-base animate-spin">refresh</span>
                    </div>
                  )}
                  {singleImageStatus === 'success' && (
                    <div className="absolute right-3 top-2.5 text-green-400">
                      <span className="material-symbols-outlined text-base">check_circle</span>
                    </div>
                  )}
                  {singleImageStatus === 'error' && singleLink && (
                    <div className="absolute right-3 top-2.5 text-yellow-400" title="Vui lòng mở quyền Bất kỳ ai có link">
                      <span className="material-symbols-outlined text-base">warning</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Preview & Details Box */}
              {isGoogleDriveUrl(singleLink) && (
                <div className="p-4 bg-[#121a29] border border-[#E3C285]/30 rounded-lg grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div className="aspect-video sm:aspect-square bg-black/60 rounded overflow-hidden relative group flex items-center justify-center">
                    <img
                      src={transformGoogleDriveUrl(singleLink)}
                      alt="Google Drive Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://drive.google.com/thumbnail?id=${extractGoogleDriveFileId(
                          singleLink
                        )}&sz=w800`;
                      }}
                    />
                    <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/70 rounded text-[10px] text-[#E3C285] font-mono">
                      Google CDN
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-3">
                    <div>
                      <label className="text-xs text-white/80 block mb-1">Tiêu đề ảnh / Tên đặc quyền:</label>
                      <input
                        type="text"
                        value={singleTitle}
                        onChange={(e) => setSingleTitle(e.target.value)}
                        placeholder="Nhập tên ảnh..."
                        className="w-full bg-[#162031] border border-white/20 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#E3C285]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-white/80 block mb-1">Danh mục:</label>
                        <select
                          value={singleCategory}
                          onChange={(e) => setSingleCategory(e.target.value)}
                          className="w-full bg-[#162031] border border-white/20 rounded px-2.5 py-1.5 text-xs text-white focus:border-[#E3C285]"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs text-white/80 block mb-1">Huy hiệu (Badge):</label>
                        <input
                          type="text"
                          value={singleBadge}
                          onChange={(e) => setSingleBadge(e.target.value)}
                          className="w-full bg-[#162031] border border-white/20 rounded px-2.5 py-1.5 text-xs text-white focus:border-[#E3C285]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: STEP BY STEP GUIDE */}
          {/* ========================================================================= */}
          {activeTab === 'guide' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#121a29] border border-[#E3C285]/30 rounded-lg space-y-3">
                <h4 className="font-serif text-sm sm:text-base font-bold text-[#E3C285] flex items-center gap-2">
                  <span className="material-symbols-outlined">lightbulb</span>
                  Hướng dẫn 3 bước lấy link Google Drive không bao giờ bị lỗi
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                  <div className="bg-[#162031] p-3 rounded border border-white/10 space-y-1.5">
                    <div className="w-7 h-7 rounded-full bg-[#E3C285] text-[#162031] font-bold text-xs flex items-center justify-center">
                      1
                    </div>
                    <div className="text-xs font-bold text-white">Mở Google Drive & Chọn Ảnh</div>
                    <p className="text-[11px] text-[#F9F7F2]/70 font-light">
                      Chuột phải vào bức ảnh trên Google Drive (hoặc file trên điện thoại) &rarr; chọn <strong>Chia sẻ (Share)</strong>.
                    </p>
                  </div>

                  <div className="bg-[#162031] p-3 rounded border border-[#E3C285]/30 space-y-1.5">
                    <div className="w-7 h-7 rounded-full bg-[#E3C285] text-[#162031] font-bold text-xs flex items-center justify-center">
                      2
                    </div>
                    <div className="text-xs font-bold text-[#E3C285]">Bật quyền "Bất kỳ ai có link"</div>
                    <p className="text-[11px] text-[#F9F7F2]/70 font-light">
                      Ở mục <em>Quyền truy cập chung</em>, đổi từ "Hạn chế" sang <strong>"Bất kỳ ai có đường liên kết" (Anyone with the link)</strong>.
                    </p>
                  </div>

                  <div className="bg-[#162031] p-3 rounded border border-white/10 space-y-1.5">
                    <div className="w-7 h-7 rounded-full bg-[#E3C285] text-[#162031] font-bold text-xs flex items-center justify-center">
                      3
                    </div>
                    <div className="text-xs font-bold text-white">Sao chép & Dán vào đây</div>
                    <p className="text-[11px] text-[#F9F7F2]/70 font-light">
                      Bấm nút <strong>Sao chép đường liên kết (Copy link)</strong> rồi dán vào ô nhập bên cạnh.
                    </p>
                  </div>
                </div>
              </div>

              {/* Key Benefits Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#F9F7F2]/80">
                <div className="p-3 bg-white/5 rounded border border-white/10 flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#E3C285] text-lg shrink-0">speed</span>
                  <div>
                    <strong className="text-white block">Tốc độ CDN Google siêu nhanh</strong>
                    Hình ảnh được phân phối qua cụm máy chủ toàn cầu của Google, hiển thị tức thì.
                  </div>
                </div>
                <div className="p-3 bg-white/5 rounded border border-white/10 flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#E3C285] text-lg shrink-0">all_inclusive</span>
                  <div>
                    <strong className="text-white block">Không giới hạn dung lượng</strong>
                    Không bao giờ bị lỗi giới hạn 1MB của database hoặc đầy bộ nhớ trình duyệt.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/15 bg-[#121a29] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            Hủy Bỏ
          </button>

          <div className="flex items-center gap-3">
            {activeTab === 'bulk' && (
              <button
                type="button"
                onClick={handleExecuteBulkImport}
                disabled={parsedItems.length === 0}
                className="px-5 py-2 bg-[#E3C285] hover:bg-[#c9a66b] disabled:opacity-40 disabled:cursor-not-allowed text-[#162031] rounded text-xs sm:text-sm font-bold shadow flex items-center gap-2 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">cloud_download</span>
                <span>Nhập {parsedItems.length} Ảnh Từ Drive Vào Gallery</span>
              </button>
            )}

            {activeTab === 'single' && (
              <button
                type="button"
                onClick={handleExecuteSingleImport}
                disabled={!isGoogleDriveUrl(singleLink)}
                className="px-5 py-2 bg-[#E3C285] hover:bg-[#c9a66b] disabled:opacity-40 disabled:cursor-not-allowed text-[#162031] rounded text-xs sm:text-sm font-bold shadow flex items-center gap-2 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">check</span>
                <span>Áp Dụng Ảnh Này</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
