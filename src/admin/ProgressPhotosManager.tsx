import React, { useState, useRef } from 'react';
import { ProgressItem } from '../types';
import {
  createProgressPhoto,
  updateProgressPhoto,
  deleteProgressPhoto,
  seedInitialProgressPhotosIfEmpty,
} from '../firebase/services';
import { PROGRESS_PHOTOS as DEFAULT_PROGRESS_PHOTOS } from '../data/propertyData';
import { ImageEditorStudioModal } from './ImageEditorStudioModal';

interface ProgressPhotosManagerProps {
  progressPhotos: ProgressItem[];
}

const PRESET_CONSTRUCTION_PHOTOS = [
  {
    title: 'Góc nhìn toàn cảnh dự án từ trên cao',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1WGGT2lKv-zPL-PZEhZ114UjDz8z0pznBpW666TxecoloBPDVvziKtEv-YyfnYl-zYDfPYa4pLdKfpmrGljbCdWf4bHwATN6I-1GzfuzenIzGr4vdGFs4vd8NHD9XuMen77mLYSXlI2OJ-FXBP6iVJ-TesJ_eRGrFSVRkok6rAjAbQgZ_6RiQk-c5SOpPegQwnha9twf9NsZV_TWCOZBuleqd07AtZ0K_VTN0ZrT32GHaBiRARa5Pl4PQ6M',
    phase: 'Thi công kết cấu & hầm ngầm',
  },
  {
    title: 'Kiến trúc mặt tiền đang dần hình thành',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1XaiykGI7PYfGFO5BF9koLVjuNkNhxbWFaxZ5nIi7HmCcfEXHPt5zcdM5Dki0NZ7JbTr0fSHeq1WdX3cxTZzh56jukYotTkLdiUcYl7YnmQ23cjr2bN81tDIS90y6vXZdLqluKO_gNMGctQ4K_5IFT-CI9RHgyqsLt6Ma_XnhDfZj6csPiTFq1wzLUmicoe89-J_MF_oC6jbX6p714dSYAecenpA54PRyLJF3z8y72ySGLDqI3aqTVkqps',
    phase: 'Lắp dựng mặt dựng & cảnh quan',
  },
  {
    title: 'Phối cảnh tổng thể dự án ban ngày',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1W3xbTEtBQt3eHS-JE-Jr_7WEn5yZNerYAzL52qPFte_B6AxVJodCCHulOceKpqPN44z9-4UVk2bYBhIfg2wy9yEHkbUA9iHkkR-NHWEYb9reoVQmN0GnDTXs-7r5UFrT0LS9ZJjipWEKEDEiExQMDjGckH_rsc2rXXZ_l_FfQh9IusRGccIYrYkp_2Mq3LwR6FFHPgfrpDjiVsFZGY5-A0YHnyTFKUGc7MAN-xXJQ7ut7dSiAGW1SNHLtT',
    phase: 'Quy hoạch tổng thể chuẩn mực',
  },
  {
    title: 'Công trường thi công sàn tầng cao',
    url: 'https://images.unsplash.com/photo-1541888946425-d0fbb180c5f5?auto=format&fit=crop&w=1200&q=80',
    phase: 'Đổ bê tông sàn tầng điển hình',
  },
  {
    title: 'Tiến độ hoàn thiện cảnh quan xanh',
    url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    phase: 'Hệ thống hạ tầng & cây xanh',
  },
  {
    title: 'Hệ kính Low-E mặt ngoài tòa tháp',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    phase: 'Lắp đặt kính an toàn cách nhiệt',
  },
];

export const ProgressPhotosManager: React.FC<ProgressPhotosManagerProps> = ({ progressPhotos }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProgressItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [previewLightbox, setPreviewLightbox] = useState<string | null>(null);

  // Delete & Reset Confirmation Modal states
  const [deleteTargetItem, setDeleteTargetItem] = useState<ProgressItem | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Image Editor Studio Modal State
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);
  const [studioInitialImage, setStudioInitialImage] = useState<string>('');
  const [studioTitle, setStudioTitle] = useState<string>('Studio Chỉnh Sửa Ảnh & AI Trợ Lý');
  const [studioTargetItem, setStudioTargetItem] = useState<ProgressItem | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    date: 'Tháng 08/2026',
    phase: 'Giai đoạn 2: Thi công thân tháp',
    description: '',
    imageUrl: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayList = progressPhotos.length > 0 ? progressPhotos : DEFAULT_PROGRESS_PHOTOS;

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3500);
  };

  const handleOpenStudio = (imageUrl: string, title: string, targetItem: ProgressItem | null = null) => {
    if (!imageUrl) {
      alert('Vui lòng chọn hoặc tải ảnh trước khi mở studio chỉnh sửa.');
      return;
    }
    setStudioInitialImage(imageUrl);
    setStudioTitle(title);
    setStudioTargetItem(targetItem);
    setIsStudioOpen(true);
  };

  const handleApplyFromStudio = async (editedImageUrl: string) => {
    if (studioTargetItem) {
      // Direct save to progress item
      setIsSubmitting(true);
      try {
        if (studioTargetItem.id) {
          await updateProgressPhoto(studioTargetItem.id, {
            imageUrl: editedImageUrl,
          });
        }
        showToast(`Đã lưu ảnh cho "${studioTargetItem.title}" thành công!`);
      } catch (err: any) {
        alert('Lỗi khi lưu ảnh: ' + err.message);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Apply to form
      setFormData((prev) => ({ ...prev, imageUrl: editedImageUrl }));
      showToast('Đã áp dụng ảnh đã chỉnh sửa vào biểu mẫu!');
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      date: `Tháng ${new Date().getMonth() + 1 > 9 ? new Date().getMonth() + 1 : '0' + (new Date().getMonth() + 1)}/${new Date().getFullYear()}`,
      phase: 'Giai đoạn 2: Kết cấu thân tháp',
      description: 'Cập nhật tiến độ xây dựng mới nhất từ công trường dự án Maison Privée Ciputra.',
      imageUrl: PRESET_CONSTRUCTION_PHOTOS[0].url,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: ProgressItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      date: item.date,
      phase: item.phase,
      description: item.description,
      imageUrl: item.imageUrl,
    });
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (max ~5MB for direct upload)
    if (file.size > 5 * 1024 * 1024) {
      alert('Vui lòng chọn ảnh có kích thước dưới 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setFormData((prev) => ({
          ...prev,
          imageUrl: event.target?.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.imageUrl.trim()) {
      alert('Vui lòng tải lên hoặc dán link ảnh tiến độ.');
      return;
    }
    if (!formData.title.trim()) {
      alert('Vui lòng nhập tiêu đề cho ảnh tiến độ.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingItem && editingItem.id) {
        await updateProgressPhoto(editingItem.id, {
          title: formData.title,
          date: formData.date,
          phase: formData.phase,
          description: formData.description,
          imageUrl: formData.imageUrl,
        });
        showToast('Đã cập nhật ảnh tiến độ thành công!');
      } else {
        await createProgressPhoto({
          title: formData.title,
          date: formData.date,
          phase: formData.phase,
          description: formData.description,
          imageUrl: formData.imageUrl,
          orderIndex: progressPhotos.length,
        });
        showToast('Đã thêm ảnh tiến độ mới lên website!');
      }
      setIsModalOpen(false);
    } catch (err: any) {
      console.error('Error saving progress photo:', err);
      alert('Lỗi khi lưu ảnh: ' + (err.message || 'Vui lòng thử lại.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (item: ProgressItem) => {
    setDeleteTargetItem(item);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetItem) return;
    setIsDeleting(true);
    try {
      if (deleteTargetItem.id) {
        await deleteProgressPhoto(deleteTargetItem.id);
      }
      showToast(`Đã xóa ảnh "${deleteTargetItem.title}" thành công!`);
      if (editingItem?.id === deleteTargetItem.id) {
        setIsModalOpen(false);
        setEditingItem(null);
      }
      setDeleteTargetItem(null);
    } catch (err: any) {
      console.error('Error deleting progress photo:', err);
      showToast('Lỗi khi xóa ảnh: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetDefaults = () => {
    setIsResetConfirmOpen(true);
  };

  const handleConfirmResetDefaults = async () => {
    setIsDeleting(true);
    try {
      for (const p of progressPhotos) {
        if (p.id) await deleteProgressPhoto(p.id);
      }
      await seedInitialProgressPhotosIfEmpty(DEFAULT_PROGRESS_PHOTOS);
      showToast('Đã khôi phục 3 ảnh tiến độ mặc định!');
      setIsResetConfirmOpen(false);
    } catch (err: any) {
      console.error('Error resetting defaults:', err);
      showToast('Lỗi: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Toast Notification */}
      {feedbackToast && (
        <div className="fixed top-20 right-6 z-50 bg-[#162031] text-[#FFFFFF] border border-[#E3C285] px-5 py-3 shadow-2xl rounded flex items-center gap-3 animate-slideIn">
          <span className="material-symbols-outlined text-[#E3C285]">check_circle</span>
          <span className="text-sm font-medium">{feedbackToast}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#162031] via-[#1e2a3f] to-[#162031] p-6 sm:p-8 border border-[#E3C285]/30 shadow-xl rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-[#E3C285] font-label-caps text-xs uppercase tracking-widest block mb-1">
            TIẾN ĐỘ CÔNG TRƯỜNG • CLOUD FIRESTORE REALTIME
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#FFFFFF]">
            Quản Lý & Tải Lên Ảnh Tiến Độ Dự Án
          </h2>
          <p className="text-sm text-[#F9F7F2]/70 mt-1 max-w-2xl">
            Tải lên hình ảnh thi công thực tế, cập nhật ngày tháng và các mốc giai đoạn xây dựng. Mọi thay đổi sẽ hiển thị ngay lập tức trên mục "Tiến Độ Thi Công" ngoài trang chủ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleResetDefaults}
            className="px-4 py-2.5 bg-transparent border border-[#F9F7F2]/20 hover:bg-[#1e2a3f] text-[#F9F7F2]/80 text-xs font-label-caps uppercase tracking-wider rounded-sm transition-colors flex items-center gap-2 cursor-pointer"
            title="Khôi phục lại 3 ảnh tiến độ mặc định"
          >
            <span className="material-symbols-outlined text-base">restore</span>
            <span>Khôi Phục Mặc Định</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-5 py-2.5 bg-[#E3C285] text-[#162031] font-label-caps text-xs uppercase tracking-wider font-bold hover:bg-[#FFFFFF] transition-colors rounded-sm flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-amber-500/20"
          >
            <span className="material-symbols-outlined text-lg">add_photo_alternate</span>
            <span>Thêm Ảnh Tiến Độ Mới</span>
          </button>
        </div>
      </div>

      {/* Statistics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 p-4 rounded-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-[#F9F7F2]/60 uppercase tracking-wider font-label-caps">Tổng số ảnh đang hiển thị</span>
            <div className="text-2xl font-serif text-[#FFFFFF] font-bold mt-0.5">{displayList.length} Ảnh</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#E3C285]/10 border border-[#E3C285]/30 flex items-center justify-center text-[#E3C285]">
            <span className="material-symbols-outlined">collections</span>
          </div>
        </div>

        <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 p-4 rounded-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-[#F9F7F2]/60 uppercase tracking-wider font-label-caps">Đồng bộ Cloud Firestore</span>
            <div className="text-2xl font-serif text-emerald-400 font-bold mt-0.5">Tự động (Realtime)</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <span className="material-symbols-outlined">cloud_done</span>
          </div>
        </div>

        <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 p-4 rounded-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-[#F9F7F2]/60 uppercase tracking-wider font-label-caps">Định dạng hỗ trợ</span>
            <div className="text-2xl font-serif text-[#E3C285] font-bold mt-0.5">JPG, PNG, WebP</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#E3C285]/10 border border-[#E3C285]/30 flex items-center justify-center text-[#E3C285]">
            <span className="material-symbols-outlined">image</span>
          </div>
        </div>
      </div>

      {/* Grid of Progress Photos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayList.map((item, index) => (
          <div
            key={item.id || `default-${index}`}
            className="bg-[#1e2a3f] border border-[#F9F7F2]/10 rounded-sm overflow-hidden flex flex-col justify-between shadow-lg group hover:border-[#E3C285]/50 transition-all"
          >
            <div>
              {/* Photo Thumbnail */}
              <div className="aspect-[16/10] bg-black/40 overflow-hidden relative border-b border-[#F9F7F2]/10">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Date Badge */}
                <div className="absolute top-2.5 left-2.5 bg-[#162031]/90 backdrop-blur-md text-[#E3C285] text-[11px] font-mono px-2.5 py-1 rounded border border-[#E3C285]/30 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">calendar_today</span>
                  <span>{item.date}</span>
                </div>

                {/* Index badge */}
                <div className="absolute top-2.5 right-2.5 bg-black/70 text-white text-[10px] font-mono px-2 py-0.5 rounded">
                  Vị trí #{index + 1}
                </div>

                {/* Click to preview overlay */}
                <button
                  onClick={() => setPreviewLightbox(item.imageUrl)}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1 text-xs uppercase tracking-wider font-semibold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">zoom_in</span>
                  <span>Xem ảnh lớn</span>
                </button>
              </div>

              {/* Photo Details */}
              <div className="p-5">
                <div className="text-[11px] text-[#E3C285] font-label-caps uppercase tracking-wider mb-1">
                  {item.phase || 'Tiến độ thi công'}
                </div>
                <h3 className="font-serif text-lg text-[#FFFFFF] font-medium leading-snug mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-[#F9F7F2]/70 leading-relaxed line-clamp-3">
                  {item.description || 'Chưa có mô tả chi tiết.'}
                </p>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="p-4 bg-[#162031]/70 border-t border-[#F9F7F2]/10 flex items-center justify-between">
              <span className="text-[11px] text-[#F9F7F2]/40 font-mono">
                {item.id ? 'Cloud ID: ' + item.id.slice(0, 6) + '...' : 'Ảnh Mẫu Hệ Thống'}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenStudio(item.imageUrl, `Chỉnh Sửa Ảnh: ${item.title}`, item)}
                  className="px-2.5 py-1.5 bg-[#E3C285]/20 hover:bg-[#E3C285] text-[#E3C285] hover:text-[#162031] border border-[#E3C285]/40 rounded text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                  title="Mở studio chỉnh sửa ảnh & AI"
                >
                  <span className="material-symbols-outlined text-sm">auto_fix_high</span>
                  <span>Sửa Ảnh & AI</span>
                </button>

                <button
                  onClick={() => handleOpenEditModal(item)}
                  className="px-3 py-1.5 bg-[#1e2a3f] hover:bg-[#2a3854] text-[#E3C285] border border-[#E3C285]/30 rounded text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                  title="Chỉnh sửa thông tin / Thay ảnh"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                  <span>Chi Tiết</span>
                </button>

                <button
                  onClick={() => handleDelete(item)}
                  type="button"
                  className="py-1.5 px-2 bg-red-950/40 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 rounded text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0"
                  title="Xóa ảnh tiến độ này"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL: ADD / EDIT PROGRESS PHOTO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-[#162031] border border-[#E3C285]/40 max-w-2xl w-full rounded-sm shadow-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="p-5 bg-[#1e2a3f] border-b border-[#F9F7F2]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#E3C285] text-2xl">
                  {editingItem ? 'edit_document' : 'add_photo_alternate'}
                </span>
                <h3 className="font-serif text-lg text-[#FFFFFF]">
                  {editingItem ? 'Chỉnh Sửa Ảnh Tiến Độ' : 'Thêm Ảnh Tiến Độ Dự Án Mới'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#F9F7F2]/60 hover:text-[#FFFFFF] cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Image Preview & Upload Controls */}
              <div className="space-y-3">
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] tracking-wider font-semibold">
                  Hình ảnh tiến độ thực tế *
                </label>

                {/* Preview Box */}
                <div className="aspect-[16/9] w-full bg-[#0f1724] border border-[#F9F7F2]/20 rounded-sm overflow-hidden relative flex items-center justify-center">
                  {formData.imageUrl ? (
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 text-[#F9F7F2]/40 text-xs">
                      <span className="material-symbols-outlined text-4xl block mb-1">image</span>
                      Chưa có hình ảnh. Vui lòng tải file từ máy hoặc dán link bên dưới.
                    </div>
                  )}
                </div>

                {/* Upload Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-[#E3C285] text-[#162031] text-xs font-label-caps uppercase font-bold hover:bg-white transition-colors rounded flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <span className="material-symbols-outlined text-base">upload</span>
                    <span>Tải ảnh từ máy tính / Điện thoại</span>
                  </button>

                  {formData.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenStudio(
                          formData.imageUrl,
                          `Chỉnh Sửa Ảnh: ${formData.title || 'Ảnh tiến độ mới'}`,
                          editingItem
                        )
                      }
                      className="px-4 py-2 bg-[#1e2a3f] hover:bg-[#283852] text-[#E3C285] border border-[#E3C285]/50 text-xs font-label-caps uppercase font-bold transition-all rounded flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <span className="material-symbols-outlined text-base">auto_fix_high</span>
                      <span>Chỉnh Sửa Ảnh & AI Studio</span>
                    </button>
                  )}

                  <span className="text-xs text-[#F9F7F2]/50">hoặc dán URL ảnh trực tiếp:</span>
                </div>

                {/* URL Input */}
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... hoặc link ảnh bất kỳ"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full bg-[#0f1724] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-[#FFFFFF] font-mono outline-none"
                />

                {/* Presets Quick Picker */}
                <div>
                  <span className="text-[11px] text-[#F9F7F2]/60 block mb-2 font-medium">
                    Hoặc chọn nhanh từ thư viện ảnh phối cảnh chất lượng cao:
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {PRESET_CONSTRUCTION_PHOTOS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            imageUrl: preset.url,
                            title: formData.title || preset.title,
                            phase: formData.phase || preset.phase,
                          })
                        }
                        className={`aspect-[16/10] rounded overflow-hidden border-2 transition-all cursor-pointer relative ${
                          formData.imageUrl === preset.url
                            ? 'border-[#E3C285] ring-2 ring-[#E3C285]/40'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                        title={preset.title}
                      >
                        <img
                          src={preset.url}
                          alt={preset.title}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Title & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80 tracking-wider">
                    Tiêu đề ảnh tiến độ *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Đổ sàn bê tông tầng 15 tháp Sole"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-[#0f1724] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-[#FFFFFF] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80 tracking-wider">
                    Thời gian cập nhật *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Tháng 08/2026"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-[#0f1724] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-[#FFFFFF] outline-none"
                  />
                </div>
              </div>

              {/* Phase */}
              <div className="space-y-1.5">
                <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80 tracking-wider">
                  Giai đoạn / Hạng mục thi công
                </label>
                <input
                  type="text"
                  placeholder="VD: Giai đoạn 2: Kết cấu thân tháp & lắp kính Low-E"
                  value={formData.phase}
                  onChange={(e) => setFormData({ ...formData, phase: e.target.value })}
                  className="w-full bg-[#0f1724] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-[#FFFFFF] outline-none"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80 tracking-wider">
                  Mô tả chi tiết / Ghi chú công trường
                </label>
                <textarea
                  rows={3}
                  placeholder="Mô tả các hạng mục đang hoàn thiện, giám sát an toàn lao động và kế hoạch nghiệm thu..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-[#0f1724] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-[#FFFFFF] outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[#F9F7F2]/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  {editingItem && (
                    <button
                      type="button"
                      onClick={() => setDeleteTargetItem(editingItem)}
                      className="px-3.5 py-2 bg-red-950/40 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                      <span>Xóa Ảnh Này</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-transparent border border-[#F9F7F2]/20 hover:bg-[#1e2a3f] text-[#F9F7F2]/80 text-xs font-label-caps uppercase rounded cursor-pointer"
                  >
                    Hủy
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 bg-[#E3C285] hover:bg-[#FFFFFF] text-[#162031] text-xs font-label-caps uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-base">sync</span>
                        <span>Đang lưu lên Firestore...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-base">cloud_upload</span>
                        <span>{editingItem ? 'Lưu Thay Đổi' : 'Đăng Ảnh Lên Website'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Progress Photo Confirmation Modal */}
      {deleteTargetItem && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#162031] border border-red-500/60 max-w-lg w-full rounded shadow-2xl overflow-hidden animate-scaleUp">
            <div className="p-5 bg-red-950/40 border-b border-red-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                  <span className="material-symbols-outlined text-xl">delete_forever</span>
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white font-bold">
                    Xác Nhận Xóa Ảnh Tiến Độ
                  </h3>
                  <p className="text-xs text-red-300/80">
                    Gỡ bỏ hình ảnh công trường khỏi website
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isDeleting && setDeleteTargetItem(null)}
                disabled={isDeleting}
                className="text-[#F9F7F2]/60 hover:text-white cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-start gap-4 p-3 bg-[#0e1624] border border-[#E3C285]/20 rounded">
                <img
                  src={deleteTargetItem.imageUrl}
                  alt={deleteTargetItem.title}
                  className="w-20 h-16 object-cover rounded border border-white/10 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-[#E3C285] font-bold uppercase block mb-0.5">
                    {deleteTargetItem.date}
                  </span>
                  <h4 className="text-sm font-bold text-white truncate">
                    {deleteTargetItem.title}
                  </h4>
                  <p className="text-xs text-[#F9F7F2]/60 truncate mt-0.5">
                    {deleteTargetItem.phase}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-red-950/20 border border-red-500/20 rounded text-xs text-red-200/90 leading-relaxed">
                <span className="font-semibold block mb-0.5 text-red-300">Lưu ý:</span>
                Hình ảnh này sẽ không còn hiển thị trong mục "Tiến Độ Công Trường" trên trang chủ.
              </div>
            </div>

            <div className="p-4 bg-[#111824] border-t border-[#F9F7F2]/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTargetItem(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-[#1e2a3f] hover:bg-[#273854] text-[#F9F7F2]/80 hover:text-white text-xs font-label-caps uppercase rounded cursor-pointer disabled:opacity-50"
              >
                Hủy Bỏ
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-label-caps uppercase font-bold tracking-wider rounded shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                    <span>Đang Xóa...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">delete</span>
                    <span>Xác Nhận Xóa</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Defaults Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#162031] border border-[#E3C285]/60 max-w-lg w-full rounded shadow-2xl overflow-hidden animate-scaleUp">
            <div className="p-5 bg-[#121a29] border-b border-[#E3C285]/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#E3C285]/20 border border-[#E3C285]/40 flex items-center justify-center text-[#E3C285]">
                  <span className="material-symbols-outlined text-xl">restart_alt</span>
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white font-bold">
                    Khôi Phục Ảnh Mặc Định
                  </h3>
                  <p className="text-xs text-[#E3C285]">
                    3 Ảnh tiến độ thi công dự án Maison Privée
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isDeleting && setIsResetConfirmOpen(false)}
                disabled={isDeleting}
                className="text-[#F9F7F2]/60 hover:text-white cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-2 text-xs text-[#F9F7F2]/80 leading-relaxed">
              <p>
                Khôi phục lại danh sách ảnh tiến độ về 3 hình ảnh chụp thực tế chất lượng cao chuẩn của dự án.
              </p>
            </div>

            <div className="p-4 bg-[#111824] border-t border-[#F9F7F2]/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                disabled={isDeleting}
                className="px-4 py-2 bg-[#1e2a3f] hover:bg-[#273854] text-[#F9F7F2]/80 text-xs font-label-caps uppercase rounded cursor-pointer disabled:opacity-50"
              >
                Đóng
              </button>

              <button
                type="button"
                onClick={handleConfirmResetDefaults}
                disabled={isDeleting}
                className="px-5 py-2.5 bg-[#E3C285] hover:bg-white text-[#162031] text-xs font-label-caps uppercase font-bold tracking-wider rounded shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                    <span>Đang Khôi Phục...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">restart_alt</span>
                    <span>Khôi Phục Ngay</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Preview Modal */}
      {previewLightbox && (
        <div
          onClick={() => setPreviewLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded shadow-2xl">
            <img
              src={previewLightbox}
              alt="Preview Full"
              className="w-full h-full object-contain max-h-[85vh]"
            />
            <button
              onClick={() => setPreviewLightbox(null)}
              className="absolute top-3 right-3 bg-black/70 text-white p-2 rounded-full hover:bg-black"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>
      )}
      {/* Image Editor Studio & AI Assistant Modal */}
      {isStudioOpen && (
        <ImageEditorStudioModal
          isOpen={isStudioOpen}
          initialImageUrl={studioInitialImage}
          title={studioTitle}
          onClose={() => setIsStudioOpen(false)}
          onApply={handleApplyFromStudio}
        />
      )}
    </div>
  );
};
