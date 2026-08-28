import React, { useState, useRef } from 'react';
import { Amenity } from '../types';
import {
  createAmenity,
  updateAmenity,
  deleteAmenity,
  batchCreateAmenities,
  resetAmenitiesToDefault,
} from '../firebase/services';
import { DEFAULT_AMENITIES } from '../data/propertyData';
import { ImageEditorStudioModal, AIAnalysisResult } from './ImageEditorStudioModal';
import { GoogleDriveImportModal, GoogleDriveImportResultItem } from '../components/GoogleDriveImportModal';
import { sanitizeImageUrl, isGoogleDriveUrl, transformGoogleDriveUrl } from '../utils/googleDriveUtils';

interface AmenitiesManagerProps {
  amenities: Amenity[];
}

interface StagedBulkImage {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
  category: string;
  badge: string;
  tagline: string;
  description: string;
}

const PRESET_AMENITY_IMAGES = [
  {
    title: 'Bể bơi vô cực Sole & Luna & Đường dạo trên không',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1XKwwrQ_pIkgvpeWYfdS0_XfmhbjSeMyMdySFtJahoF8KV0lcv1i2ma8sXh46Mi_tHR31TLrnUcVYVnFJMpzA7P4ADbtgNO8p2vZqZ9sLgstHdFLpuQy9mNT7qzRG-1r7CjpPe_ab-3VthwE5pZ86U2C_Vs7gL_-x1BhKItf4myTIW4MDT2hI3X3KnMpSCXCd6baVl6ja4gs1SBWdeHtLHrhoxwAy-LwKaEQVmhMrzNJiYGZSYBNNKTsNA',
    category: 'wellness',
  },
  {
    title: 'Gara siêu xe & Trạm sạc điện siêu tốc',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1V9H8DeUn6-vSQaPPIB3z5LPAmgm2IvwtmefOvMa_3ZbQifBavKi4KSwBZBGDFNXXu7LSMXHZ3bQY7fjwwzE9c_mqm5UE8GTCc_aFAm5OaL9mW7aiA34T6TsRHM4m9w3NF2BPt_HVoOAhm4Yn1SxWwIeNQnKqBFoAdNTtdnoY19BONhAJVmusPraXzM_Evs63h_DNhkz_3wmvuYdakmpALr-_FtjiLiI35feNucHPCEGRgWrpDe7DWgnEi_',
    category: 'exclusive',
  },
  {
    title: 'Đặc quyền sảnh thang máy riêng từng căn',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1UFT4CLLFIAbrL-5AO1KzXbvfJD_CUyOBJubVIK4z7vPLneFussmOT8xMdrK4zv7OoMKineErlI1TXKsr0k5UsFDnmeuxNnEpxyESUQ_2py6nd8kGEWoeapqpio--gImRBq0W78QwJOrltMRF0K6wrruJzd4nmAz8L5KwYiI6Wx3ildpHOD9L-2MAEBZEDkzGWlaHDnUkDq1V7e7beuSi5Q3h6csVZ147Y22ElMUHbGwvmA9hx4ynlS0SNW',
    category: 'architecture',
  },
  {
    title: 'Sảnh đón Grand Lobby 5 sao lộng lẫy',
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    category: 'exclusive',
  },
  {
    title: 'Onsen Spa & Xông hơi đá muối Himalaya',
    url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
    category: 'wellness',
  },
  {
    title: 'Sky Garden Horizon ngắm trọn Hồ Tây & Sông Hồng',
    url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    category: 'landscape',
  },
  {
    title: 'Phòng tập Golf 3D Simulator Quốc Tế',
    url: 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&w=1200&q=80',
    category: 'exclusive',
  },
  {
    title: 'Private Wine & Cigar Lounge',
    url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=80',
    category: 'exclusive',
  },
  {
    title: 'Phòng Fitness Gym & Yoga Panorama',
    url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
    category: 'wellness',
  },
];

const AVAILABLE_ICONS = [
  { id: 'pool', label: 'Bể bơi' },
  { id: 'elevator', label: 'Thang máy riêng' },
  { id: 'directions_car', label: 'Gara ô tô' },
  { id: 'spa', label: 'Spa Onsen' },
  { id: 'deck', label: 'Sky Garden' },
  { id: 'sports_golf', label: 'Phòng Golf 3D' },
  { id: 'wine_bar', label: 'Wine & Cigar' },
  { id: 'fitness_center', label: 'Gym & Yoga' },
  { id: 'apartment', label: 'Sảnh Lobby' },
  { id: 'shield_lock', label: 'An ninh 24/7' },
  { id: 'local_florist', label: 'Cảnh quan Zen' },
  { id: 'room_service', label: 'Concierge VIP' },
  { id: 'photo_library', label: 'Gallery' },
  { id: 'star', label: 'Ngôi sao' },
];

export const AmenitiesManager: React.FC<AmenitiesManagerProps> = ({ amenities }) => {
  const displayList = amenities.length > 0 ? amenities : DEFAULT_AMENITIES;

  // View & Filter states
  const [adminViewMode, setAdminViewMode] = useState<'cards' | 'gallery'>('cards');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Bulk Selection for batch actions
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);

  // Bulk Upload Modal states
  const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState<boolean>(false);
  const [stagedBulkImages, setStagedBulkImages] = useState<StagedBulkImage[]>([]);
  const [bulkDefaultCategory, setBulkDefaultCategory] = useState<string>('wellness');
  const [bulkReplaceExisting, setBulkReplaceExisting] = useState<boolean>(false);
  const [bulkUploadProgress, setBulkUploadProgress] = useState<{ current: number; total: number } | null>(null);

  // Google Drive Modal states
  const [isDriveModalOpen, setIsDriveModalOpen] = useState<boolean>(false);
  const [driveModalContext, setDriveModalContext] = useState<'bulk' | 'full' | 'quick'>('bulk');

  // Single Item Modals state
  const [quickImageTarget, setQuickImageTarget] = useState<Amenity | null>(null);
  const [quickImageUrl, setQuickImageUrl] = useState<string>('');
  
  const [isFullEditModalOpen, setIsFullEditModalOpen] = useState(false);
  const [editingAmenity, setEditingAmenity] = useState<Amenity | null>(null);

  // Delete & Reset Confirmation Modal states
  const [deleteTargetAmenity, setDeleteTargetAmenity] = useState<Amenity | null>(null);
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState<boolean>(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  
  // Image Editor Studio Modal State
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);
  const [studioInitialImage, setStudioInitialImage] = useState<string>('');
  const [studioTitle, setStudioTitle] = useState<string>('Studio Chỉnh Sửa Ảnh & AI Trợ Lý');
  const [studioContext, setStudioContext] = useState<'full' | 'quick' | 'direct'>('full');
  const [studioTargetAmenity, setStudioTargetAmenity] = useState<Amenity | null>(null);

  const [previewLightbox, setPreviewLightbox] = useState<{ url: string; title: string } | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Full Edit Form State
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    tagline: '',
    description: '',
    icon: 'pool',
    category: 'wellness',
    badge: '',
    imageUrl: '',
    orderIndex: 1,
    highlightPointsText: '',
  });

  const quickFileInputRef = useRef<HTMLInputElement>(null);
  const fullEditFileInputRef = useRef<HTMLInputElement>(null);
  const bulkFileInputRef = useRef<HTMLInputElement>(null);
  const inlineReplaceInputRef = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const showToast = (message: string) => {
    setFeedbackToast(message);
    setTimeout(() => {
      setFeedbackToast(null);
    }, 4500);
  };

  // Helper to format clean title from filename
  const formatTitleFromFileName = (fileName: string): string => {
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
    const clean = nameWithoutExt
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return 'Đặc quyền tiện ích';
    return clean
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Filter and search logic
  const filteredList = displayList.filter((item) => {
    if (filterCategory !== 'ALL' && item.category !== filterCategory) {
      if (filterCategory === 'architecture' && (item.category === 'architecture' || item.category === 'landscape')) {
        // match
      } else {
        return false;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.badge && item.badge.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Client-side image compression
  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 1600; // high quality

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.86);
          resolve(compressed);
        };
        img.onerror = () => resolve(e.target?.result as string);
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // --------------------------------------------------------------------------
  // BULK UPLOAD HANDLERS
  // --------------------------------------------------------------------------
  const handleProcessBulkFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (fileArray.length === 0) {
      showToast('Vui lòng chọn các file hình ảnh hợp lệ (JPG, PNG, WebP).');
      return;
    }

    showToast(`Đang nạp và tối ưu ${fileArray.length} ảnh...`);
    setIsProcessing(true);

    try {
      const stagedList: StagedBulkImage[] = [];

      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const compressedBase64 = await compressImageFile(file);
        const formattedTitle = formatTitleFromFileName(file.name);

        stagedList.push({
          id: `staged-${Date.now()}-${i}`,
          file,
          previewUrl: compressedBase64,
          title: formattedTitle,
          category: bulkDefaultCategory,
          badge: 'Đặc Quyền',
          tagline: 'Maison Privée Ciputra',
          description: `Không gian tiện ích đặc quyền ${formattedTitle} chuẩn Resort Wellness quốc tế.`,
        });
      }

      setStagedBulkImages((prev) => [...prev, ...stagedList]);
      setIsBulkUploadModalOpen(true);
      showToast(`Đã thêm ${stagedList.length} ảnh vào danh sách chờ tải lên!`);
    } catch (err: any) {
      showToast('Lỗi khi nạp ảnh: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessBulkFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleBulkDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessBulkFiles(e.dataTransfer.files);
    }
  };

  const handleSaveBulkUpload = async () => {
    if (stagedBulkImages.length === 0) {
      showToast('Chưa có ảnh nào trong danh sách tải lên.');
      return;
    }

    setIsProcessing(true);
    setBulkUploadProgress({ current: 0, total: stagedBulkImages.length });

    try {
      const itemsToCreate = stagedBulkImages.map((staged, idx) => ({
        title: staged.title || `Đặc quyền tiện ích ${idx + 1}`,
        subtitle: staged.description,
        tagline: staged.tagline || 'Đặc Quyền Thượng Lưu',
        icon: staged.category === 'wellness' ? 'pool' : staged.category === 'exclusive' ? 'shield_lock' : 'apartment',
        description: staged.description,
        imageUrl: staged.previewUrl,
        highlightPoints: [
          'Không gian riêng tư biệt lập',
          'Vận hành chuẩn 5 sao quốc tế',
        ],
        category: staged.category || 'wellness',
        badge: staged.badge || 'Biểu Tượng',
        orderIndex: idx + 1,
      }));

      await batchCreateAmenities(itemsToCreate, bulkReplaceExisting);

      showToast(
        bulkReplaceExisting
          ? `Đã thay thế toàn bộ gallery bằng ${itemsToCreate.length} ảnh mới thành công!`
          : `Đã tải lên hàng loạt ${itemsToCreate.length} ảnh vào gallery thành công!`
      );

      setStagedBulkImages([]);
      setIsBulkUploadModalOpen(false);
    } catch (err: any) {
      showToast('Lỗi tải lên hàng loạt: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
      setBulkUploadProgress(null);
    }
  };

  // --------------------------------------------------------------------------
  // GOOGLE DRIVE IMPORT HANDLERS (High Performance & Zero Upload Errors)
  // --------------------------------------------------------------------------
  const handleOpenDriveModal = (context: 'bulk' | 'full' | 'quick' = 'bulk') => {
    setDriveModalContext(context);
    setIsDriveModalOpen(true);
  };

  const handleImportSingleFromDrive = (item: GoogleDriveImportResultItem) => {
    if (driveModalContext === 'quick') {
      setQuickImageUrl(item.directUrl);
      showToast(`Đã nhận ảnh từ Google Drive. Nhấn "Lưu Ảnh Thay Thế" để hoàn tất!`);
    } else {
      setFormData((prev) => ({
        ...prev,
        imageUrl: item.directUrl,
        title: prev.title.trim() ? prev.title : item.title,
        badge: prev.badge.trim() ? prev.badge : item.badge || 'Đặc Quyền',
        category: item.category || prev.category,
      }));
      showToast(`Đã nhận ảnh Google Drive vào biểu mẫu đặc quyền!`);
    }
  };

  const handleImportMultipleFromDrive = async (
    items: GoogleDriveImportResultItem[],
    replaceExisting: boolean = false
  ) => {
    if (items.length === 0) return;
    setIsProcessing(true);
    showToast(`Đang nhập ${items.length} ảnh từ Google Drive vào Gallery...`);

    try {
      const itemsToCreate = items.map((item, idx) => ({
        title: item.title || `Đặc Quyền Tiện Ích #${idx + 1}`,
        subtitle: item.description || `Không gian tiện ích đặc quyền thượng lưu chuẩn quốc tế.`,
        tagline: item.tagline || 'Maison Privée Ciputra',
        description: item.description || `Không gian tiện ích đặc quyền thượng lưu chuẩn quốc tế.`,
        icon: 'pool',
        category: item.category || 'wellness',
        badge: item.badge || 'Đặc Quyền',
        imageUrl: item.directUrl,
        orderIndex: displayList.length + idx + 1,
        highlightPoints: [
          'Thiết kế chuẩn resort wellness quốc tế',
          'Vật liệu hoàn thiện nhập khẩu cao cấp',
          'Đặc quyền riêng tư tuyệt đối cho cư dân',
        ],
      }));

      await batchCreateAmenities(itemsToCreate, replaceExisting);
      showToast(
        replaceExisting
          ? `Đã thay thế toàn bộ Gallery bằng ${items.length} ảnh Google Drive mới!`
          : `Đã nhập thành công ${items.length} ảnh từ Google Drive vào Gallery!`
      );
    } catch (err: any) {
      showToast('Lỗi khi nhập từ Google Drive: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
    }
  };

  // --------------------------------------------------------------------------
  // INLINE 1-CLICK REPLACE PHOTO ON CARDS
  // --------------------------------------------------------------------------
  const handleInlineReplacePhoto = async (item: Amenity, file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      showToast(`Đang nén và cập nhật ảnh cho "${item.title}"...`);
      setIsProcessing(true);
      const base64 = await compressImageFile(file);
      await updateAmenity(item.id, {
        imageUrl: base64,
        updatedAt: new Date().toISOString(),
      });
      showToast(`Đã đổi ảnh cho "${item.title}" thành công!`);
    } catch (err: any) {
      showToast('Lỗi khi đổi ảnh: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
    }
  };

  // --------------------------------------------------------------------------
  // BULK SELECTION & ACTIONS
  // --------------------------------------------------------------------------
  const handleToggleSelectAll = () => {
    if (selectedItemIds.length === filteredList.length) {
      setSelectedItemIds([]);
    } else {
      setSelectedItemIds(filteredList.map((item) => item.id));
    }
  };

  const handleToggleSelectItem = (id: string) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedItemIds.length === 0) return;
    setIsProcessing(true);
    try {
      for (const id of selectedItemIds) {
        await deleteAmenity(id);
      }
      showToast(`Đã xóa ${selectedItemIds.length} đặc quyền được chọn thành công!`);
      setSelectedItemIds([]);
      setIsBulkDeleteConfirmOpen(false);
    } catch (err: any) {
      showToast('Lỗi khi xóa: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
    }
  };

  // --------------------------------------------------------------------------
  // QUICK IMAGE MODAL HANDLERS
  // --------------------------------------------------------------------------
  const handleOpenQuickImageModal = (item: Amenity) => {
    setQuickImageTarget(item);
    setQuickImageUrl(item.imageUrl || '');
  };

  const handleQuickFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      showToast('Đang xử lý và tối ưu ảnh tải lên...');
      const base64 = await compressImageFile(file);
      setQuickImageUrl(base64);
      showToast('Đã tải ảnh lên! Nhấn "Lưu Ảnh Thay Thế" để cập nhật.');
    } catch (err: any) {
      showToast('Không thể xử lý file ảnh: ' + (err.message || 'Lỗi'));
    }
  };

  const handleSaveQuickImage = async () => {
    if (!quickImageTarget || !quickImageUrl) {
      showToast('Vui lòng chọn hoặc dán đường dẫn ảnh hợp lệ.');
      return;
    }
    setIsProcessing(true);
    try {
      await updateAmenity(quickImageTarget.id, {
        imageUrl: quickImageUrl,
        updatedAt: new Date().toISOString(),
      });
      showToast(`Đã thay đổi ảnh cho đặc quyền "${quickImageTarget.title}" thành công!`);
      setQuickImageTarget(null);
    } catch (err: any) {
      showToast('Lỗi khi lưu ảnh: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
    }
  };

  // --------------------------------------------------------------------------
  // FULL EDIT MODAL HANDLERS
  // --------------------------------------------------------------------------
  const handleOpenCreateModal = () => {
    setEditingAmenity(null);
    setFormData({
      title: '',
      subtitle: '',
      tagline: 'Đặc Quyền Thượng Lưu',
      description: '',
      icon: 'pool',
      category: 'wellness',
      badge: 'WELL Certified',
      imageUrl: '',
      orderIndex: displayList.length + 1,
      highlightPointsText: 'Bể bơi điện phân muối\nĐường dạo chân mây\nVận hành 5 sao',
    });
    setIsFullEditModalOpen(true);
  };

  const handleOpenEditModal = (item: Amenity) => {
    setEditingAmenity(item);
    setFormData({
      title: item.title,
      subtitle: item.subtitle || '',
      tagline: item.tagline || '',
      description: item.description || '',
      icon: item.icon || 'pool',
      category: item.category || 'wellness',
      badge: item.badge || '',
      imageUrl: item.imageUrl || '',
      orderIndex: item.orderIndex || 1,
      highlightPointsText: (item.highlightPoints || []).join('\n'),
    });
    setIsFullEditModalOpen(true);
  };

  const handleFullEditFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      showToast('Đang xử lý và tối ưu ảnh tải lên...');
      const base64 = await compressImageFile(file);
      setFormData((prev) => ({ ...prev, imageUrl: base64 }));
      showToast('Đã tải ảnh lên thành công!');
    } catch (err: any) {
      showToast('Lỗi tải file ảnh: ' + (err.message || 'Lỗi'));
    }
  };

  const handleSaveFullEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast('Vui lòng nhập tên đặc quyền.');
      return;
    }
    if (!formData.imageUrl.trim()) {
      showToast('Vui lòng cung cấp hình ảnh cho đặc quyền.');
      return;
    }

    setIsProcessing(true);
    const highlightPoints = formData.highlightPointsText
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const payload = {
      title: formData.title.trim(),
      subtitle: formData.subtitle.trim() || formData.description.trim(),
      tagline: formData.tagline.trim(),
      description: formData.description.trim() || formData.subtitle.trim(),
      icon: formData.icon || 'pool',
      category: formData.category,
      badge: formData.badge.trim(),
      imageUrl: formData.imageUrl.trim(),
      orderIndex: Number(formData.orderIndex) || 1,
      highlightPoints,
    };

    try {
      if (editingAmenity) {
        await updateAmenity(editingAmenity.id, payload);
        showToast(`Đã cập nhật đặc quyền "${formData.title}" thành công!`);
      } else {
        await createAmenity(payload);
        showToast(`Đã thêm đặc quyền mới "${formData.title}" thành công!`);
      }
      setIsFullEditModalOpen(false);
    } catch (err: any) {
      showToast('Lỗi khi lưu dữ liệu: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
    }
  };

  // --------------------------------------------------------------------------
  // ORDER & DELETE & RESET HANDLERS
  // --------------------------------------------------------------------------
  const handleMoveOrder = async (item: Amenity, direction: 'up' | 'down') => {
    const sorted = [...displayList].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
    const idx = sorted.findIndex((a) => a.id === item.id);
    if (idx === -1) return;

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;

    const currentOrder = item.orderIndex || idx + 1;
    const targetOrder = sorted[targetIdx].orderIndex || targetIdx + 1;

    try {
      await updateAmenity(item.id, { orderIndex: targetOrder });
      await updateAmenity(sorted[targetIdx].id, { orderIndex: currentOrder });
      showToast('Đã sắp xếp lại thứ tự hiển thị!');
    } catch (err: any) {
      showToast('Lỗi sắp xếp: ' + (err.message || 'Lỗi'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetAmenity) return;
    setIsProcessing(true);
    try {
      await deleteAmenity(deleteTargetAmenity.id);
      showToast(`Đã xóa đặc quyền "${deleteTargetAmenity.title}" thành công!`);
      setDeleteTargetAmenity(null);
    } catch (err: any) {
      showToast('Lỗi khi xóa: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmReset = async () => {
    setIsProcessing(true);
    try {
      await resetAmenitiesToDefault(DEFAULT_AMENITIES);
      showToast('Đã khôi phục danh sách 8 đặc quyền chuẩn của Maison Privée!');
      setIsResetConfirmOpen(false);
    } catch (err: any) {
      showToast('Lỗi khôi phục: ' + (err.message || 'Lỗi'));
    } finally {
      setIsProcessing(false);
    }
  };

  // Studio Save
  const handleStudioSave = async (resultImage: string, aiAnalysis?: AIAnalysisResult) => {
    if (studioContext === 'direct' && studioTargetAmenity) {
      setIsProcessing(true);
      try {
        await updateAmenity(studioTargetAmenity.id, {
          imageUrl: resultImage,
          updatedAt: new Date().toISOString(),
        });
        showToast(`Đã áp dụng ảnh từ Studio cho "${studioTargetAmenity.title}"!`);
      } catch (err: any) {
        showToast('Lỗi cập nhật ảnh: ' + err.message);
      } finally {
        setIsProcessing(false);
      }
    } else if (studioContext === 'quick') {
      setQuickImageUrl(resultImage);
      showToast('Đã cập nhật ảnh từ Studio! Nhấn "Lưu Ảnh Thay Thế" để hoàn tất.');
    } else {
      setFormData((prev) => ({
        ...prev,
        imageUrl: resultImage,
        title: prev.title || aiAnalysis?.suggestedName || prev.title,
      }));
      showToast('Đã cập nhật ảnh từ Studio vào biểu mẫu!');
    }
    setIsStudioOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header with Quick Stats & Bulk Actions */}
      <div className="bg-[#162031] border border-[#E3C285]/40 p-6 rounded shadow-xl relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#E3C285]/10 border border-[#E3C285]/30 text-[#E3C285] text-xs font-label-caps uppercase tracking-wider rounded">
            <span className="material-symbols-outlined text-sm">photo_library</span>
            <span>CÔNG CỤ QUẢN LÝ GALLERY & TIỆN ÍCH</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#FFFFFF] font-bold">
            Bộ Sưu Tập Đặc Quyền Thượng Lưu
          </h2>
          <p className="text-xs sm:text-sm text-[#F9F7F2]/70 max-w-2xl font-light">
            Tải lên hàng loạt ảnh tiện ích độc bản, thay đổi nhanh ảnh 1 chạm, phân loại theo phong cách Resort Wellness và tự động đồng bộ sang giao diện Gallery trang chủ.
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Google Drive Import Button (Zero Error & Unlimited Storage) */}
          <button
            type="button"
            onClick={() => handleOpenDriveModal('bulk')}
            className="px-4 py-2.5 bg-gradient-to-r from-[#E3C285] to-[#c9a66b] hover:from-[#c9a66b] hover:to-[#b38e55] text-[#162031] font-bold text-xs sm:text-sm rounded shadow-lg flex items-center gap-2 transition-transform hover:scale-105 active:scale-95 cursor-pointer ring-2 ring-[#E3C285]/50"
            title="Nhập ảnh trực tiếp từ Google Drive - Siêu tốc và không lo lỗi dung lượng"
          >
            <span className="material-symbols-outlined text-lg">cloud_sync</span>
            <span>Nhập Từ Google Drive</span>
          </button>

          {/* Main Bulk Upload Tool Button */}
          <input
            type="file"
            ref={bulkFileInputRef}
            multiple
            accept="image/png, image/jpeg, image/webp"
            onChange={handleBulkFileInputChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => bulkFileInputRef.current?.click()}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-medium text-xs sm:text-sm rounded border border-white/20 flex items-center gap-2 transition-colors cursor-pointer"
            title="Chọn nhiều ảnh từ máy tính để tải lên hàng loạt"
          >
            <span className="material-symbols-outlined text-lg">drive_folder_upload</span>
            <span>Upload Từ Máy Tính</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm rounded font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">add_circle</span>
            <span>Thêm Lẻ 1 Mục</span>
          </button>

          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-3 py-2.5 bg-white/5 hover:bg-white/10 text-[#F9F7F2]/70 hover:text-white border border-white/15 text-xs rounded flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Khôi phục danh sách đặc quyền chuẩn"
          >
            <span className="material-symbols-outlined text-base">restart_alt</span>
            <span className="hidden sm:inline">Khôi Phục Gốc</span>
          </button>
        </div>
      </div>

      {/* Prominent Multi-Photo Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={handleBulkDrop}
        className="bg-[#121a29] border-2 border-dashed border-[#E3C285]/40 hover:border-[#E3C285] p-6 sm:p-8 rounded text-center transition-all group flex flex-col items-center justify-center gap-3 hover:bg-[#162031]"
      >
        <div className="w-14 h-14 rounded-full bg-[#E3C285]/10 border border-[#E3C285]/30 flex items-center justify-center text-[#E3C285] group-hover:scale-110 group-hover:bg-[#E3C285] group-hover:text-[#162031] transition-all shadow-md">
          <span className="material-symbols-outlined text-2xl sm:text-3xl">add_photo_alternate</span>
        </div>
        <div>
          <div className="text-sm sm:text-base font-bold text-white group-hover:text-[#E3C285] transition-colors">
            Kéo thả nhiều ảnh vào đây hoặc chọn ảnh từ Google Drive
          </div>
          <div className="text-xs text-[#F9F7F2]/60 font-light mt-1">
            Hỗ trợ dán hàng loạt link Google Drive hoặc chọn file trực tiếp từ máy (JPG, PNG, WebP)
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenDriveModal('bulk');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#E3C285] text-[#162031] font-bold rounded text-xs shadow hover:bg-[#c9a66b] transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">cloud_sync</span>
            <span>Dán Link Google Drive Hàng Loạt</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              bulkFileInputRef.current?.click();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/10 text-white hover:bg-white/20 border border-white/20 rounded text-xs transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">folder_open</span>
            <span>Chọn File Từ Máy Tính</span>
          </button>
        </div>
      </div>

      {/* Control Bar: Filter, Search, View Mode, Selection Actions */}
      <div className="bg-[#121a29] border border-[#E3C285]/20 p-4 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'ALL', label: 'Tất Cả', icon: 'apps' },
            { id: 'wellness', label: 'Resort Wellness', icon: 'spa' },
            { id: 'exclusive', label: 'Độc Bản & Riêng Tư', icon: 'shield_lock' },
            { id: 'architecture', label: 'Kiến Trúc & Tầm Nhìn', icon: 'apartment' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                filterCategory === cat.id
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'bg-[#162031] text-[#F9F7F2]/70 hover:text-[#FFFFFF] border border-white/10'
              }`}
            >
              <span className="material-symbols-outlined text-sm">{cat.icon}</span>
              <span>{cat.label}</span>
              <span className="text-[10px] px-1 bg-black/30 rounded-full">
                {cat.id === 'ALL'
                  ? displayList.length
                  : displayList.filter((a) =>
                      cat.id === 'architecture'
                        ? a.category === 'architecture' || a.category === 'landscape'
                        : a.category === cat.id
                    ).length}
              </span>
            </button>
          ))}
        </div>

        {/* Right Tools: View Toggle, Search & Bulk Delete */}
        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-[#162031] p-1 rounded border border-white/15">
            <button
              type="button"
              onClick={() => setAdminViewMode('cards')}
              className={`p-1.5 rounded text-xs transition-colors cursor-pointer ${
                adminViewMode === 'cards'
                  ? 'bg-[#E3C285] text-[#162031] font-bold'
                  : 'text-white/60 hover:text-white'
              }`}
              title="Dạng thẻ chi tiết"
            >
              <span className="material-symbols-outlined text-base">view_agenda</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminViewMode('gallery')}
              className={`p-1.5 rounded text-xs transition-colors cursor-pointer ${
                adminViewMode === 'gallery'
                  ? 'bg-[#E3C285] text-[#162031] font-bold'
                  : 'text-white/60 hover:text-white'
              }`}
              title="Dạng lưới ảnh Gallery"
            >
              <span className="material-symbols-outlined text-base">grid_view</span>
            </button>
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-60">
            <input
              type="text"
              placeholder="Tìm kiếm đặc quyền..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#162031] border border-white/15 rounded px-3 py-1.5 pl-8 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#E3C285]"
            />
            <span className="material-symbols-outlined absolute left-2 top-2 text-white/40 text-sm">
              search
            </span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1.5 text-white/40 hover:text-white"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </div>

          {/* Selected Count & Delete Button */}
          {selectedItemIds.length > 0 && (
            <button
              type="button"
              onClick={() => setIsBulkDeleteConfirmOpen(true)}
              className="px-3 py-1.5 bg-red-600/90 hover:bg-red-600 text-white rounded text-xs font-bold flex items-center gap-1 shrink-0 animate-fadeIn"
            >
              <span className="material-symbols-outlined text-sm">delete</span>
              <span>Xóa ({selectedItemIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Select All Toggle Checkbox bar */}
      <div className="flex items-center justify-between text-xs text-[#F9F7F2]/60 px-1">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={selectedItemIds.length > 0 && selectedItemIds.length === filteredList.length}
            onChange={handleToggleSelectAll}
            className="rounded border-white/30 text-[#E3C285] focus:ring-0 cursor-pointer"
          />
          <span>Chọn tất cả ({filteredList.length} đặc quyền)</span>
        </label>
        <span className="font-mono text-[11px] text-[#E3C285]">
          Kéo thả ảnh trực tiếp lên thẻ bất kỳ để đổi ảnh ngay lập tức
        </span>
      </div>

      {/* ========================================================================= */}
      {/* VIEW MODE 1: CARDS VIEW */}
      {/* ========================================================================= */}
      {adminViewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredList.map((item, index) => {
            const isSelected = selectedItemIds.includes(item.id);

            return (
              <div
                key={item.id || index}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleInlineReplacePhoto(item, e.dataTransfer.files[0]);
                  }
                }}
                className={`bg-[#162031] border rounded overflow-hidden shadow-xl flex flex-col justify-between transition-all duration-200 ${
                  isSelected ? 'border-[#E3C285] ring-2 ring-[#E3C285]/40' : 'border-[#E3C285]/30 hover:border-[#E3C285]'
                }`}
              >
                <div>
                  {/* Photo Area with Fast Actions */}
                  <div className="relative h-52 bg-black/50 overflow-hidden group">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#162031] via-transparent to-black/50" />

                    {/* Checkbox Select */}
                    <div className="absolute top-3 left-3 z-10">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectItem(item.id)}
                        className="w-4 h-4 rounded border-white/30 text-[#E3C285] focus:ring-0 cursor-pointer bg-black/60"
                      />
                    </div>

                    {/* Badge */}
                    {item.badge && (
                      <div className="absolute top-3 left-9">
                        <span className="px-2.5 py-0.5 bg-[#162031]/90 backdrop-blur-md border border-[#E3C285]/60 text-[#E3C285] text-[10px] font-label-caps uppercase tracking-wider font-bold rounded">
                          {item.badge}
                        </span>
                      </div>
                    )}

                    {/* Icon */}
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#162031]/90 border border-[#E3C285]/50 flex items-center justify-center text-[#E3C285]">
                      <span className="material-symbols-outlined text-base">
                        {item.icon || 'star'}
                      </span>
                    </div>

                    {/* 1-Click Replace File Input per Card */}
                    <input
                      type="file"
                      ref={(el) => (inlineReplaceInputRef.current[item.id] = el)}
                      accept="image/png, image/jpeg, image/webp"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleInlineReplacePhoto(item, e.target.files[0]);
                          e.target.value = '';
                        }
                      }}
                      className="hidden"
                    />

                    {/* Hover Quick Action Buttons on Image */}
                    <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-4">
                      <button
                        type="button"
                        onClick={() => inlineReplaceInputRef.current[item.id]?.click()}
                        className="px-3.5 py-1.5 bg-[#E3C285] text-[#162031] text-xs font-bold rounded flex items-center gap-1.5 shadow hover:bg-white cursor-pointer"
                        title="Tải ảnh mới từ máy tính để thay ngay"
                      >
                        <span className="material-symbols-outlined text-base">file_upload</span>
                        <span>Chọn Ảnh Từ Máy Đổi Ngay</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenQuickImageModal(item)}
                          className="px-2.5 py-1 bg-white/20 hover:bg-white/30 text-white rounded text-xs flex items-center gap-1"
                          title="Dán link ảnh hoặc chọn từ thư viện mẫu"
                        >
                          <span className="material-symbols-outlined text-sm">link</span>
                          <span>Đổi Bằng URL</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setStudioTargetAmenity(item);
                            setStudioInitialImage(item.imageUrl);
                            setStudioTitle(`Studio Sửa Ảnh: ${item.title}`);
                            setStudioContext('direct');
                            setIsStudioOpen(true);
                          }}
                          className="p-1.5 bg-[#1e2a3f] text-[#E3C285] border border-[#E3C285]/50 hover:bg-[#E3C285] hover:text-[#162031] rounded transition-colors"
                          title="Mở Image Studio"
                        >
                          <span className="material-symbols-outlined text-base">brush</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreviewLightbox({ url: item.imageUrl, title: item.title })}
                          className="p-1.5 bg-black/60 text-white hover:text-[#E3C285] rounded transition-colors"
                          title="Xem ảnh phóng to"
                        >
                          <span className="material-symbols-outlined text-base">fullscreen</span>
                        </button>
                      </div>

                      <span className="text-[10px] text-white/70 font-mono">
                        (Hoặc thả file ảnh vào khung này)
                      </span>
                    </div>

                    {/* Order indicator */}
                    <div className="absolute bottom-2 left-3 text-[11px] font-mono text-[#E3C285] bg-[#162031]/90 px-2 py-0.5 rounded border border-[#E3C285]/30">
                      Thứ tự: #{item.orderIndex || index + 1}
                    </div>
                  </div>

                  {/* Text Information */}
                  <div className="p-4 space-y-1">
                    {item.tagline && (
                      <div className="text-[10px] text-[#E3C285] font-label-caps uppercase tracking-widest font-semibold">
                        {item.tagline}
                      </div>
                    )}
                    <h3 className="font-serif text-lg text-white font-bold truncate">
                      {item.title}
                    </h3>
                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className="p-3.5 bg-[#121a29] border-t border-white/10 flex items-center justify-between gap-2">
                  {/* Move Order buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(item, 'up')}
                      disabled={index === 0}
                      className="p-1 text-white/60 hover:text-[#E3C285] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      title="Di chuyển lên trước"
                    >
                      <span className="material-symbols-outlined text-base">arrow_upward</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(item, 'down')}
                      disabled={index === filteredList.length - 1}
                      className="p-1 text-white/60 hover:text-[#E3C285] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      title="Di chuyển xuống sau"
                    >
                      <span className="material-symbols-outlined text-base">arrow_downward</span>
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => inlineReplaceInputRef.current[item.id]?.click()}
                      className="px-2.5 py-1 text-xs text-[#E3C285] bg-[#E3C285]/10 border border-[#E3C285]/30 hover:bg-[#E3C285] hover:text-[#162031] rounded font-medium transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">photo_camera</span>
                      <span>Đổi ảnh</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(item)}
                      className="px-2.5 py-1 text-xs text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded font-medium transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                      <span>Sửa</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTargetAmenity(item)}
                      className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-colors cursor-pointer"
                      title="Xóa đặc quyền này"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW MODE 2: COMPACT GALLERY MOSAIC VIEW */}
      {/* ========================================================================= */}
      {adminViewMode === 'gallery' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredList.map((item, index) => {
            const isSelected = selectedItemIds.includes(item.id);

            return (
              <div
                key={item.id || index}
                className={`group relative bg-[#162031] border rounded overflow-hidden shadow-md aspect-square flex flex-col justify-between ${
                  isSelected ? 'border-[#E3C285] ring-2 ring-[#E3C285]' : 'border-white/15 hover:border-[#E3C285]'
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />

                {/* Top Info */}
                <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleSelectItem(item.id)}
                    className="w-4 h-4 rounded border-white/40 text-[#E3C285] bg-black/60 cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-[#E3C285] bg-black/70 px-1.5 py-0.5 rounded">
                    #{index + 1}
                  </span>
                </div>

                {/* Bottom Details & Quick Actions */}
                <div className="absolute bottom-0 inset-x-0 p-2 text-white">
                  <div className="text-xs font-bold truncate">{item.title}</div>
                  <div className="text-[10px] text-[#E3C285] uppercase">{item.category}</div>

                  <div className="flex items-center justify-between gap-1 pt-1.5 mt-1 border-t border-white/20 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => handleOpenQuickImageModal(item)}
                      className="px-2 py-0.5 bg-[#E3C285] text-[#162031] text-[10px] font-bold rounded"
                    >
                      Đổi ảnh
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(item)}
                      className="p-1 bg-white/20 text-white rounded hover:bg-white/30"
                    >
                      <span className="material-symbols-outlined text-xs">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTargetAmenity(item)}
                      className="p-1 bg-red-500/30 text-red-300 rounded hover:bg-red-500/60"
                    >
                      <span className="material-symbols-outlined text-xs">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredList.length === 0 && (
        <div className="bg-[#162031] border border-white/10 rounded p-12 text-center text-white/60">
          <span className="material-symbols-outlined text-4xl text-[#E3C285] mb-2">search_off</span>
          <p className="text-sm">Không tìm thấy đặc quyền nào phù hợp với bộ lọc tìm kiếm.</p>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BULK UPLOAD MODAL (STAGING & BATCH SUBMIT) */}
      {/* ========================================================================= */}
      {isBulkUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#162031] border border-[#E3C285] max-w-4xl w-full rounded shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="px-6 py-4 border-b border-white/10 bg-[#121a29] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#E3C285] text-2xl">
                  drive_folder_upload
                </span>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#E3C285]">
                    Tải Lên Hàng Loạt ({stagedBulkImages.length} Bức Ảnh)
                  </h3>
                  <p className="text-xs text-[#F9F7F2]/60 font-light">
                    Xem trước, tinh chỉnh tiêu đề, phân loại danh mục và đồng bộ toàn bộ ảnh vào Gallery
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBulkUploadModalOpen(false)}
                className="text-white/60 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Batch Settings Bar */}
              <div className="p-4 bg-[#121a29] border border-white/10 rounded flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-wrap">
                  <div>
                    <label className="block text-[11px] text-[#F9F7F2]/70 uppercase font-semibold mb-1">
                      Áp dụng danh mục cho tất cả:
                    </label>
                    <select
                      value={bulkDefaultCategory}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBulkDefaultCategory(val);
                        setStagedBulkImages((prev) =>
                          prev.map((item) => ({ ...item, category: val }))
                        );
                      }}
                      className="bg-[#162031] border border-white/20 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#E3C285]"
                    >
                      <option value="wellness">Resort Wellness</option>
                      <option value="exclusive">Độc Bản & Riêng Tư</option>
                      <option value="architecture">Kiến Trúc & Tầm Nhìn</option>
                      <option value="landscape">Cảnh Quan & Sân Vườn</option>
                    </select>
                  </div>

                  {/* Mode Option: Append vs Replace */}
                  <div>
                    <label className="block text-[11px] text-[#F9F7F2]/70 uppercase font-semibold mb-1">
                      Chế độ tải lên:
                    </label>
                    <div className="flex items-center gap-4 text-xs text-white">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="bulkMode"
                          checked={!bulkReplaceExisting}
                          onChange={() => setBulkReplaceExisting(false)}
                          className="text-[#E3C285]"
                        />
                        <span>Thêm tiếp vào gallery</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-amber-300">
                        <input
                          type="radio"
                          name="bulkMode"
                          checked={bulkReplaceExisting}
                          onChange={() => setBulkReplaceExisting(true)}
                          className="text-[#E3C285]"
                        />
                        <span>Thay thế toàn bộ gallery cũ</span>
                      </label>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => bulkFileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded text-xs flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">add_photo_alternate</span>
                  <span>Chọn thêm ảnh</span>
                </button>
              </div>

              {/* Progress Bar when uploading */}
              {bulkUploadProgress && (
                <div className="p-4 bg-[#E3C285]/10 border border-[#E3C285]/40 rounded space-y-2 animate-pulse">
                  <div className="flex items-center justify-between text-xs text-[#E3C285] font-bold">
                    <span>Đang lưu dữ liệu lên hệ thống...</span>
                    <span>
                      {bulkUploadProgress.current} / {bulkUploadProgress.total}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#E3C285] transition-all duration-300"
                      style={{
                        width: `${(bulkUploadProgress.current / bulkUploadProgress.total) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Staged Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {stagedBulkImages.map((staged, sIdx) => (
                  <div
                    key={staged.id || sIdx}
                    className="bg-[#121a29] border border-white/15 rounded p-3 relative flex flex-col justify-between gap-2 shadow"
                  >
                    <div className="relative aspect-video rounded overflow-hidden bg-black/40">
                      <img
                        src={staged.previewUrl}
                        alt={staged.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setStagedBulkImages((prev) => prev.filter((_, i) => i !== sIdx))
                        }
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600/90 text-white flex items-center justify-center hover:bg-red-600 shadow"
                        title="Xóa ảnh này khỏi danh sách tải lên"
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                      <span className="absolute bottom-1 left-1.5 px-1.5 py-0.2 rounded bg-black/70 text-[10px] font-mono text-[#E3C285]">
                        #{sIdx + 1}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <label className="block text-[10px] text-white/60 font-mono uppercase">
                          Tiêu đề:
                        </label>
                        <input
                          type="text"
                          value={staged.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setStagedBulkImages((prev) =>
                              prev.map((item, i) => (i === sIdx ? { ...item, title: val } : item))
                            );
                          }}
                          className="w-full bg-[#162031] border border-white/20 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#E3C285]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-white/60 font-mono uppercase">
                          Danh mục:
                        </label>
                        <select
                          value={staged.category}
                          onChange={(e) => {
                            const val = e.target.value;
                            setStagedBulkImages((prev) =>
                              prev.map((item, i) => (i === sIdx ? { ...item, category: val } : item))
                            );
                          }}
                          className="w-full bg-[#162031] border border-white/20 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#E3C285]"
                        >
                          <option value="wellness">Resort Wellness</option>
                          <option value="exclusive">Độc Bản & Riêng Tư</option>
                          <option value="architecture">Kiến Trúc & Tầm Nhìn</option>
                          <option value="landscape">Cảnh Quan & Sân Vườn</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="px-6 py-4 bg-[#121a29] border-t border-white/10 flex items-center justify-between">
              <div className="text-xs text-white/60 font-light">
                Tổng cộng: <strong className="text-white">{stagedBulkImages.length}</strong> bức ảnh
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsBulkUploadModalOpen(false)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded text-xs font-medium"
                >
                  Hủy bỏ
                </button>

                <button
                  type="button"
                  onClick={handleSaveBulkUpload}
                  disabled={isProcessing || stagedBulkImages.length === 0}
                  className="px-6 py-2 bg-[#E3C285] hover:bg-[#c9a66b] text-[#162031] font-bold rounded text-xs flex items-center gap-1.5 shadow-lg disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">cloud_done</span>
                  <span>
                    {isProcessing
                      ? 'Đang lưu vào hệ thống...'
                      : `Bắt Đầu Tải Lên (${stagedBulkImages.length} Ảnh)`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BULK DELETE CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {isBulkDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#162031] border border-red-500/50 max-w-md w-full rounded p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">delete_sweep</span>
            </div>
            <h3 className="font-serif text-lg font-bold text-white">
              Xóa Hàng Loạt ({selectedItemIds.length} Mục)?
            </h3>
            <p className="text-xs text-[#F9F7F2]/70 leading-relaxed font-light">
              Bạn có chắc chắn muốn xóa vĩnh viễn <strong>{selectedItemIds.length}</strong> đặc quyền đã chọn khỏi bộ sưu tập? Thao tác này không thể hoàn tác.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsBulkDeleteConfirmOpen(false)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded text-xs"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkDelete}
                disabled={isProcessing}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded text-xs flex items-center gap-1 shadow-lg"
              >
                <span className="material-symbols-outlined text-sm">delete</span>
                <span>{isProcessing ? 'Đang xóa...' : 'Xác Nhận Xóa Hàng Loạt'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* QUICK IMAGE REPLACE MODAL */}
      {/* ========================================================================= */}
      {quickImageTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#162031] border border-[#E3C285]/60 max-w-xl w-full rounded shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-white/10 bg-[#121a29] flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <span className="material-symbols-outlined text-[#E3C285]">photo_library</span>
                <h3 className="font-serif text-lg font-bold text-[#E3C285]">
                  Thay Ảnh Đặc Quyền: {quickImageTarget.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickImageTarget(null)}
                className="text-white/60 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {/* Image Preview Box */}
              <div className="relative h-48 bg-black/40 border border-white/15 rounded overflow-hidden flex items-center justify-center">
                {quickImageUrl ? (
                  <img
                    src={quickImageUrl}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-white/40">Chưa có ảnh</span>
                )}
                {quickImageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setStudioTargetAmenity(quickImageTarget);
                      setStudioInitialImage(quickImageUrl);
                      setStudioTitle(`Studio Sửa Ảnh: ${quickImageTarget.title}`);
                      setStudioContext('quick');
                      setIsStudioOpen(true);
                    }}
                    className="absolute top-2 right-2 px-2.5 py-1 bg-[#162031]/90 border border-[#E3C285]/50 text-[#E3C285] hover:bg-[#E3C285] hover:text-[#162031] text-xs font-semibold rounded shadow flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">brush</span>
                    <span>Mở Image Studio</span>
                  </button>
                )}
              </div>

              {/* Upload from Local Computer */}
              <div>
                <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">
                  Cách 1: Chọn hoặc Dán Link Google Drive (Khuyên Dùng)
                </label>
                <button
                  type="button"
                  onClick={() => handleOpenDriveModal('quick')}
                  className="w-full py-2.5 bg-[#E3C285]/20 hover:bg-[#E3C285]/30 border border-[#E3C285] text-[#E3C285] rounded text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer mb-2"
                >
                  <span className="material-symbols-outlined text-lg">cloud_sync</span>
                  <span>Mở Trình Nhập Link Google Drive</span>
                </button>
              </div>

              {/* Upload from Local Computer */}
              <div>
                <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">
                  Cách 2: Tải ảnh từ máy tính (JPG, PNG, WebP)
                </label>
                <input
                  type="file"
                  ref={quickFileInputRef}
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleQuickFileSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => quickFileInputRef.current?.click()}
                  className="w-full py-2.5 bg-[#1e2a3f] hover:bg-[#25354e] border-2 border-dashed border-[#E3C285]/40 text-white rounded text-xs sm:text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg text-[#E3C285]">
                    upload_file
                  </span>
                  <span>Nhấn để chọn file ảnh từ máy tính của bạn</span>
                </button>
              </div>

              {/* Direct URL Input */}
              <div>
                <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">
                  Cách 3: Hoặc Dán Link Ảnh Trực Tiếp (URL / Drive Link)
                </label>
                <input
                  type="url"
                  value={quickImageUrl}
                  onChange={(e) => setQuickImageUrl(sanitizeImageUrl(e.target.value))}
                  placeholder="https://images.unsplash.com/... hoặc link Google Drive"
                  className="w-full bg-[#121a29] border border-white/20 rounded px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#E3C285]"
                />
              </div>

              {/* Presets Library */}
              <div>
                <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">
                  Cách 4: Chọn từ Thư Viện Ảnh Tiện Ích Chuẩn
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto p-1 bg-black/20 rounded border border-white/10">
                  {PRESET_AMENITY_IMAGES.map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => setQuickImageUrl(preset.url)}
                      className={`relative aspect-video rounded overflow-hidden border-2 transition-all cursor-pointer ${
                        quickImageUrl === preset.url
                          ? 'border-[#E3C285] ring-2 ring-[#E3C285]/40 scale-95'
                          : 'border-white/15 opacity-70 hover:opacity-100'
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

            {/* Modal Actions */}
            <div className="px-6 py-4 bg-[#121a29] border-t border-white/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setQuickImageTarget(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded text-xs font-medium"
              >
                Hủy bỏ
              </button>

              <button
                type="button"
                onClick={handleSaveQuickImage}
                disabled={isProcessing || !quickImageUrl}
                className="px-5 py-2 bg-[#E3C285] hover:bg-[#c9a66b] text-[#162031] font-bold rounded text-xs flex items-center gap-1.5 shadow-lg disabled:opacity-50 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">check</span>
                <span>{isProcessing ? 'Đang lưu...' : 'Lưu Ảnh Thay Thế'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FULL CREATE / EDIT MODAL */}
      {/* ========================================================================= */}
      {isFullEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#162031] border border-[#E3C285]/60 max-w-2xl w-full rounded shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="px-6 py-4 border-b border-white/10 bg-[#121a29] flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-[#E3C285]">
                {editingAmenity ? 'Chỉnh Sửa Chi Tiết Đặc Quyền' : 'Thêm Đặc Quyền Thượng Lưu Mới'}
              </h3>
              <button
                type="button"
                onClick={() => setIsFullEditModalOpen(false)}
                className="text-white/60 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveFullEdit} className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Title & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-white mb-1">
                    Tên Đặc Quyền / Tiện Ích *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="VD: Bể Bơi Bốn Mùa Sole & Luna"
                    className="w-full bg-[#121a29] border border-white/20 rounded px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#E3C285]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Huy Hiệu (Badge)
                  </label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="VD: WELL Certified"
                    className="w-full bg-[#121a29] border border-white/20 rounded px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#E3C285]"
                  />
                </div>
              </div>

              {/* Tagline & Subtitle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Tagline Ngắn Gọn
                  </label>
                  <input
                    type="text"
                    value={formData.tagline}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    placeholder="VD: Resort Wellness Tại Gia"
                    className="w-full bg-[#121a29] border border-white/20 rounded px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#E3C285]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Danh Mục & Thứ Tự
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="bg-[#121a29] border border-white/20 rounded px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#E3C285]"
                    >
                      <option value="wellness">Resort Wellness</option>
                      <option value="exclusive">Độc Bản & Riêng Tư</option>
                      <option value="architecture">Kiến Trúc & Tầm Nhìn</option>
                      <option value="landscape">Cảnh Quan & Sân Vườn</option>
                    </select>

                    <input
                      type="number"
                      min={1}
                      value={formData.orderIndex}
                      onChange={(e) => setFormData({ ...formData, orderIndex: Number(e.target.value) })}
                      placeholder="Thứ tự"
                      className="bg-[#121a29] border border-white/20 rounded px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#E3C285]"
                    />
                  </div>
                </div>
              </div>

              {/* Icon Selector */}
              <div>
                <label className="block text-xs font-bold text-white mb-1.5">
                  Biểu Tượng (Icon): <span className="text-[#E3C285] font-mono">{formData.icon}</span>
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-[#121a29] border border-white/15 rounded max-h-24 overflow-y-auto">
                  {AVAILABLE_ICONS.map((ic) => (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon: ic.id })}
                      className={`px-2 py-1 rounded text-xs flex items-center gap-1 transition-all cursor-pointer ${
                        formData.icon === ic.id
                          ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                          : 'bg-white/5 text-white/80 hover:bg-white/10'
                      }`}
                      title={ic.label}
                    >
                      <span className="material-symbols-outlined text-sm">{ic.id}</span>
                      <span>{ic.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Input & Upload */}
              <div className="border-t border-white/10 pt-3">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-white">
                    Ảnh Đặc Quyền *
                  </label>
                  <button
                    type="button"
                    onClick={() => handleOpenDriveModal('full')}
                    className="text-[11px] text-[#E3C285] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xs">cloud_sync</span>
                    <span>Chọn từ Google Drive</span>
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: sanitizeImageUrl(e.target.value) })}
                    placeholder="Dán link ảnh hoặc link Google Drive vào đây"
                    className="flex-1 bg-[#121a29] border border-white/20 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E3C285]"
                  />

                  <button
                    type="button"
                    onClick={() => handleOpenDriveModal('full')}
                    className="px-3 py-2 bg-[#E3C285]/20 border border-[#E3C285] text-[#E3C285] hover:bg-[#E3C285] hover:text-[#162031] rounded text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    title="Nhập trực tiếp từ Google Drive"
                  >
                    <span className="material-symbols-outlined text-base">cloud_download</span>
                    <span>Drive</span>
                  </button>

                  <input
                    type="file"
                    ref={fullEditFileInputRef}
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleFullEditFileSelected}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fullEditFileInputRef.current?.click()}
                    className="px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors"
                    title="Tải ảnh từ máy tính"
                  >
                    <span className="material-symbols-outlined text-base">upload</span>
                    <span>Máy</span>
                  </button>

                  {formData.imageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setStudioInitialImage(formData.imageUrl);
                        setStudioTitle('Studio Sửa Ảnh Đặc Quyền');
                        setStudioContext('full');
                        setIsStudioOpen(true);
                      }}
                      className="p-2 bg-white/10 hover:bg-white/20 text-[#E3C285] rounded border border-white/15 cursor-pointer"
                      title="Mở Studio sửa ảnh"
                    >
                      <span className="material-symbols-outlined text-base">brush</span>
                    </button>
                  )}
                </div>

                {/* Small Preview */}
                {formData.imageUrl && (
                  <div className="mt-2 h-28 bg-black/40 rounded border border-white/10 overflow-hidden flex items-center justify-center">
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFullEditModalOpen(false)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded text-xs font-medium"
                >
                  Hủy bỏ
                </button>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2 bg-[#E3C285] hover:bg-[#c9a66b] text-[#162031] font-bold rounded text-xs flex items-center gap-1.5 shadow-lg disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">save</span>
                  <span>{isProcessing ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {deleteTargetAmenity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#162031] border border-red-500/50 max-w-md w-full rounded p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">delete_forever</span>
            </div>
            <h3 className="font-serif text-lg font-bold text-white">
              Xác Nhận Xóa Đặc Quyền?
            </h3>
            <p className="text-xs text-[#F9F7F2]/70 leading-relaxed font-light">
              Bạn có chắc chắn muốn xóa đặc quyền <strong>"{deleteTargetAmenity.title}"</strong>? Thao tác này sẽ xóa vĩnh viễn khỏi danh sách hiển thị trên trang chủ.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetAmenity(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded text-xs"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isProcessing}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded text-xs flex items-center gap-1 shadow-lg"
              >
                <span className="material-symbols-outlined text-sm">delete</span>
                <span>{isProcessing ? 'Đang xóa...' : 'Xác Nhận Xóa'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* RESET TO DEFAULT CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#162031] border border-[#E3C285]/60 max-w-md w-full rounded p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#E3C285]/20 text-[#E3C285] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">restart_alt</span>
            </div>
            <h3 className="font-serif text-lg font-bold text-[#E3C285]">
              Khôi Phục Danh Sách Gốc?
            </h3>
            <p className="text-xs text-[#F9F7F2]/70 leading-relaxed font-light">
              Hệ thống sẽ thay thế danh sách đặc quyền hiện tại bằng 8 đặc quyền chuẩn của Maison Privée Ciputra (Bể bơi Sole & Luna, Gara siêu xe, Thang máy riêng, Grand Lobby, Onsen Spa, Sky Garden, Golf 3D, Wine Lounge).
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded text-xs"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                disabled={isProcessing}
                className="px-5 py-2 bg-[#E3C285] hover:bg-[#c9a66b] text-[#162031] font-bold rounded text-xs flex items-center gap-1 shadow-lg"
              >
                <span className="material-symbols-outlined text-sm">check</span>
                <span>{isProcessing ? 'Đang khôi phục...' : 'Đồng Ý Khôi Phục'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* GOOGLE DRIVE IMPORT MODAL */}
      {/* ========================================================================= */}
      {isDriveModalOpen && (
        <GoogleDriveImportModal
          isOpen={isDriveModalOpen}
          onClose={() => setIsDriveModalOpen(false)}
          title="Chọn & Nhập Ảnh Đặc Quyền Từ Google Drive"
          subtitle="Nhập link Google Drive để tải ảnh siêu nét, tốc độ cao qua Google CDN và không bao giờ bị lỗi dung lượng."
          defaultCategory="wellness"
          categories={[
            { id: 'wellness', label: 'Resort Wellness' },
            { id: 'exclusive', label: 'Độc Bản & Riêng Tư' },
            { id: 'architecture', label: 'Kiến Trúc & Tầm Nhìn' },
            { id: 'landscape', label: 'Cảnh Quan' },
          ]}
          allowMultiple={driveModalContext === 'bulk'}
          onImportSingle={handleImportSingleFromDrive}
          onImportMultiple={handleImportMultipleFromDrive}
        />
      )}

      {/* ========================================================================= */}
      {/* IMAGE EDITOR STUDIO MODAL */}
      {/* ========================================================================= */}
      {isStudioOpen && (
        <ImageEditorStudioModal
          isOpen={isStudioOpen}
          initialImageUrl={studioInitialImage}
          title={studioTitle}
          onClose={() => setIsStudioOpen(false)}
          onApply={handleStudioSave}
        />
      )}

      {/* Lightbox Single Preview */}
      {previewLightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          onClick={() => setPreviewLightbox(null)}
        >
          <div className="relative max-w-4xl w-full bg-[#162031] border border-[#E3C285] rounded p-2 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center px-4 py-2 text-white border-b border-white/10">
              <span className="font-serif text-sm text-[#E3C285] font-bold">
                {previewLightbox.title}
              </span>
              <button
                onClick={() => setPreviewLightbox(null)}
                className="text-white/60 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-2 max-h-[75vh] flex items-center justify-center">
              <img
                src={previewLightbox.url}
                alt={previewLightbox.title}
                className="max-h-[70vh] object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}

      {/* Feedback Toast */}
      {feedbackToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#162031] text-white border border-[#E3C285] px-5 py-3 rounded shadow-2xl flex items-center gap-3 animate-slideIn">
          <span className="material-symbols-outlined text-[#E3C285]">info</span>
          <span className="text-xs sm:text-sm font-medium">{feedbackToast}</span>
          <button
            onClick={() => setFeedbackToast(null)}
            className="text-white/60 hover:text-white ml-2"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}
    </div>
  );
};
