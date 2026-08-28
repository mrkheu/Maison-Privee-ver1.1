import React, { useState, useRef } from 'react';
import { ApartmentLayout } from '../types';
import {
  createApartmentLayout,
  updateApartmentLayout,
  deleteApartmentLayout,
  seedInitialApartmentLayoutsIfEmpty,
} from '../firebase/services';
import { APARTMENT_LAYOUTS as DEFAULT_APARTMENT_LAYOUTS } from '../data/propertyData';
import { ImageEditorStudioModal, AIAnalysisResult } from './ImageEditorStudioModal';
import { GoogleDriveImportModal, GoogleDriveImportResultItem } from '../components/GoogleDriveImportModal';
import { sanitizeImageUrl, isGoogleDriveUrl, transformGoogleDriveUrl } from '../utils/googleDriveUtils';

interface ApartmentLayoutsManagerProps {
  layouts: ApartmentLayout[];
}

const PRESET_FLOOR_PLAN_IMAGES = [
  {
    title: 'Mặt bằng mẫu 1 - Phối cảnh kiến trúc chuẩn CapitaLand',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1UFT4CLLFIAbrL-5AO1KzXbvfJD_CUyOBJubVIK4z7vPLneFussmOT8xMdrK4zv7OoMKineErlI1TXKsr0k5UsFDnmeuxNnEpxyESUQ_2py6nd8kGEWoeapqpio--gImRBq0W78QwJOrltMRF0K6wrruJzd4nmAz8L5KwYiI6Wx3ildpHOD9L-2MAEBZEDkzGWlaHDnUkDq1V7e7beuSi5Q3h6csVZ147Y22ElMUHbGwvmA9hx4ynlS0SNW',
    category: 'Mặt bằng tổng thể',
  },
  {
    title: 'Phối cảnh căn góc Panorama ven Sông Hồng & Hồ Tây',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1VNKBJ7Xnok43rmIASkL0hUfWYLm-Vfjl0karVFAWd8BjF6C3_APy8u6gYGTpcGpgRtcBt8oNa_FN8RopWEizLzrxZHw4zSY9emOVUXTGFun5zW0sUxMQZhAnpAVLqIbtf2ZTtVsRqVG02zsX_O64Z8g7C81OretdR-d3NOqh0b501qVa0V7mDC6XMlBiaNcqQlcQ_gSQvlnzQY6I09AHbIfNOaMXLVdmUbc087fQ_78F5OKhhyuMAvXrw',
    category: 'Nội thất & Ban công',
  },
  {
    title: 'Phối cảnh kiến trúc tháp căn hộ Maison Privée',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBH30ahpk97Xqx9Q4BwxFOBz4Pqgzot4q2eyHULSnsSdMcgEX7V9gF5BgprNEQcz_8Icbl_bNI7tPh8ySi__5ojJvKfUrOhCE58_LwrnhGn9ai_J8lFHSx0MsE6bhTUMLQMi3HMbQDjDy82YxcpcyAUM3grL6xST6tH2FGJL4x-hoRuH13rQ3vBxdng1kw2rULa3upvoeioHTj8e0mzH6JcIX0Y8TXr0nrvtG74SYVdZxJ4E0-gexIZbA',
    category: 'Tòa tháp',
  },
  {
    title: 'Phối cảnh phòng khách hoàng gia & đảo bếp hiện đại',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    category: 'Nội thất Master',
  },
  {
    title: 'Mặt bằng thiết kế không gian mở sang trọng',
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    category: 'Phòng ngủ & View',
  },
  {
    title: 'Bản vẽ phối cảnh kiến trúc Luxury Penthouse',
    url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
    category: 'Penthouse & Duplex',
  },
];

export const ApartmentLayoutsManager: React.FC<ApartmentLayoutsManagerProps> = ({ layouts }) => {
  const displayList = layouts.length > 0 ? layouts : DEFAULT_APARTMENT_LAYOUTS;

  // Filter states
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'building' | 'unit'>('ALL');
  const [filterTower, setFilterTower] = useState<'ALL' | 'M' | 'P'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [quickImageTargetLayout, setQuickImageTargetLayout] = useState<ApartmentLayout | null>(null);
  const [quickImageUrl, setQuickImageUrl] = useState<string>('');
  
  const [isFullEditModalOpen, setIsFullEditModalOpen] = useState(false);
  const [editingLayout, setEditingLayout] = useState<ApartmentLayout | null>(null);

  // Delete & Reset Confirmation Modal states
  const [deleteTargetLayout, setDeleteTargetLayout] = useState<ApartmentLayout | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  
  // Image Editor Studio Modal State
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);
  const [studioInitialImage, setStudioInitialImage] = useState<string>('');
  const [studioTitle, setStudioTitle] = useState<string>('Studio Chỉnh Sửa Ảnh & AI Trợ Lý');
  const [studioContext, setStudioContext] = useState<'full' | 'quick' | 'direct'>('full');
  const [studioTargetLayout, setStudioTargetLayout] = useState<ApartmentLayout | null>(null);
  const [latestAiAnalysis, setLatestAiAnalysis] = useState<AIAnalysisResult | null>(null);

  // Google Drive Modal State
  const [isDriveModalOpen, setIsDriveModalOpen] = useState<boolean>(false);
  const [driveModalContext, setDriveModalContext] = useState<'bulk' | 'full' | 'quick'>('bulk');
  const [driveTargetLayout, setDriveTargetLayout] = useState<ApartmentLayout | null>(null);

  const [previewLightbox, setPreviewLightbox] = useState<{ url: string; title: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingLayoutId, setUploadingLayoutId] = useState<string | null>(null);
  const [dragOverLayoutId, setDragOverLayoutId] = useState<string | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Full Edit Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: 'unit' as 'building' | 'unit',
    unitNumbers: '',
    tower: 'Tòa M',
    towerCode: 'M' as 'M' | 'P' | 'S',
    netArea: '',
    totalUnitsCount: 29,
    bedrooms: 2,
    bathrooms: 2,
    hasPrivateLift: false,
    tagline: '',
    description: '',
    roomListText: '',
    imageUrl: '',
    badge: '',
  });

  const quickFileInputRef = useRef<HTMLInputElement>(null);
  const fullEditFileInputRef = useRef<HTMLInputElement>(null);
  const cardFileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3500);
  };

  // Helper: Compress and optimize image to high-quality crisp WebP/JPEG under 450KB
  const optimizeFloorPlanImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // If SVG or very light image (< 200KB), read directly
      if (file.type === 'image/svg+xml' || file.size < 200 * 1024) {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            let width = img.naturalWidth || img.width;
            let height = img.naturalHeight || img.height;

            // Maintain max dimension of 2200px for crystal-clear architectural blueprint details
            const MAX_DIM = 2200;
            if (width > MAX_DIM || height > MAX_DIM) {
              if (width > height) {
                height = Math.round((height * MAX_DIM) / width);
                width = MAX_DIM;
              } else {
                width = Math.round((width * MAX_DIM) / height);
                height = MAX_DIM;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(event.target?.result as string);
              return;
            }

            // High quality image smoothing
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // Background fill
            ctx.fillStyle = '#0f1724';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);

            // Compress to WebP (fallback JPEG)
            let resultData = canvas.toDataURL('image/webp', 0.9);
            if (!resultData.startsWith('data:image/webp')) {
              resultData = canvas.toDataURL('image/jpeg', 0.9);
            }
            resolve(resultData);
          } catch (err) {
            resolve(event.target?.result as string);
          }
        };
        img.onerror = () => resolve(event.target?.result as string);
        img.src = event.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Filtered list
  const filteredList = displayList.filter((item) => {
    if (filterCategory !== 'ALL' && (item.category || 'unit') !== filterCategory) return false;
    if (filterTower !== 'ALL' && item.towerCode !== filterTower && item.towerCode !== 'S') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchCode = item.code.toLowerCase().includes(q);
      const matchUnits = item.unitNumbers.toLowerCase().includes(q);
      const matchArea = item.netArea.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchUnits && !matchArea) return false;
    }
    return true;
  });

  // Open Quick Image Change Modal
  const handleOpenQuickImageModal = (layout: ApartmentLayout) => {
    setQuickImageTargetLayout(layout);
    setQuickImageUrl(layout.imageUrl || '');
  };

  // Direct card upload handler
  const handleDirectCardUpload = async (file: File, layout: ApartmentLayout) => {
    if (!layout.id) return;
    setUploadingLayoutId(layout.id);
    try {
      const optimizedUrl = await optimizeFloorPlanImage(file);
      await updateApartmentLayout(layout.id, {
        imageUrl: optimizedUrl,
      });
      showToast(`Đã thay đổi và lưu ảnh thành công cho "${layout.name}"!`);
    } catch (err: any) {
      console.error('Error direct uploading image:', err);
      alert('Lỗi khi tải ảnh: ' + (err.message || 'Không thể xử lý ảnh'));
    } finally {
      setUploadingLayoutId(null);
    }
  };

  // Save Quick Image Change
  const handleSaveQuickImage = async () => {
    if (!quickImageTargetLayout) return;
    if (!quickImageUrl.trim()) {
      alert('Vui lòng chọn ảnh hoặc dán link ảnh mặt bằng.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (quickImageTargetLayout.id) {
        await updateApartmentLayout(quickImageTargetLayout.id, {
          imageUrl: quickImageUrl,
        });
      }
      showToast(`Đã thay đổi và lưu ảnh mặt bằng cho "${quickImageTargetLayout.name}" thành công!`);
      setQuickImageTargetLayout(null);
    } catch (err: any) {
      console.error('Error updating layout image:', err);
      alert('Lỗi khi lưu ảnh mặt bằng: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Full Edit Modal
  const handleOpenEditModal = (layout: ApartmentLayout) => {
    setEditingLayout(layout);
    setFormData({
      name: layout.name,
      code: layout.code,
      category: layout.category || 'unit',
      unitNumbers: layout.unitNumbers || '',
      tower: layout.tower,
      towerCode: layout.towerCode,
      netArea: layout.netArea || '',
      totalUnitsCount: layout.totalUnitsCount || 0,
      bedrooms: layout.bedrooms || 0,
      bathrooms: layout.bathrooms || 0,
      hasPrivateLift: Boolean(layout.hasPrivateLift),
      tagline: layout.tagline || '',
      description: layout.description || '',
      roomListText: layout.roomList ? layout.roomList.join(', ') : '',
      imageUrl: layout.imageUrl,
      badge: layout.badge || '',
    });
    setIsFullEditModalOpen(true);
  };

  // Open Add New Layout Modal
  const handleOpenAddModal = (initialCategory: 'building' | 'unit' = filterCategory === 'building' ? 'building' : 'unit') => {
    setEditingLayout(null);
    if (initialCategory === 'building') {
      setFormData({
        name: 'Mặt Bằng Tầng Điển Hình - Tòa M',
        code: 'FLOOR-PLAN',
        category: 'building',
        unitNumbers: 'Tầng 04 - 34',
        tower: 'Tòa M (Maison)',
        towerCode: 'M',
        netArea: '',
        totalUnitsCount: 0,
        bedrooms: 0,
        bathrooms: 0,
        hasPrivateLift: false,
        tagline: 'Mặt bằng sàn tầng điển hình tháp Maison',
        description: 'Bản vẽ chi tiết quy hoạch không gian kiến trúc sàn tầng và hệ thống thang máy.',
        roomListText: '',
        imageUrl: PRESET_FLOOR_PLAN_IMAGES[0]?.url || '',
        badge: 'Tòa M • Tầng Điển Hình',
      });
    } else {
      setFormData({
        name: 'Căn 3PN Hạng Sang',
        code: '3PN+VIP',
        category: 'unit',
        unitNumbers: 'Căn 08 Tòa P',
        tower: 'Tòa P (Premium)',
        towerCode: 'P',
        netArea: '145 m²',
        totalUnitsCount: 30,
        bedrooms: 3,
        bathrooms: 2,
        hasPrivateLift: true,
        tagline: 'Mặt bằng căn hộ cao cấp tầm nhìn sông Hồng',
        description: 'Thiết kế tối ưu không gian sinh hoạt chung, đón ánh sáng tự nhiên với sảnh thang máy riêng tư.',
        roomListText: 'Phòng ngủ Master, Phòng ngủ 1, Phòng ngủ 2, Phòng khách & Bàn ăn, Khu bếp cao cấp, Ban công view sông, 2 WC',
        imageUrl: PRESET_FLOOR_PLAN_IMAGES[0]?.url || '',
        badge: 'Mặt Bằng Mới',
      });
    }
    setIsFullEditModalOpen(true);
  };

  // Open Image Studio
  const handleOpenStudio = (
    imageUrl: string,
    title: string,
    context: 'full' | 'quick' | 'direct',
    targetLayout: ApartmentLayout | null = null
  ) => {
    if (!imageUrl) {
      alert('Vui lòng chọn hoặc tải ảnh trước khi mở studio chỉnh sửa.');
      return;
    }
    setStudioInitialImage(imageUrl);
    setStudioTitle(title);
    setStudioContext(context);
    setStudioTargetLayout(targetLayout);
    setIsStudioOpen(true);
  };

  // Apply Changes from Studio
  const handleApplyFromStudio = async (editedImageUrl: string, aiAnalysis?: AIAnalysisResult) => {
    if (aiAnalysis) {
      setLatestAiAnalysis(aiAnalysis);
    }

    if (studioContext === 'full') {
      setFormData((prev) => ({
        ...prev,
        imageUrl: editedImageUrl,
        // Auto populate if form is mostly empty
        name: prev.name || aiAnalysis?.suggestedName || prev.name,
        code: prev.code || aiAnalysis?.suggestedCode || prev.code,
        tower: prev.tower || aiAnalysis?.suggestedTower || 'Tòa M',
        towerCode: prev.towerCode || aiAnalysis?.suggestedTowerCode || 'M',
        netArea: prev.netArea || aiAnalysis?.suggestedNetArea || prev.netArea,
        bedrooms: prev.bedrooms || aiAnalysis?.suggestedBedrooms || prev.bedrooms,
        hasPrivateLift: prev.hasPrivateLift || Boolean(aiAnalysis?.hasPrivateLift),
        description: prev.description || aiAnalysis?.description || prev.description,
        tagline: prev.tagline || aiAnalysis?.tagline || prev.tagline,
        roomListText:
          prev.roomListText ||
          (aiAnalysis?.roomList ? aiAnalysis.roomList.join(', ') : prev.roomListText),
      }));
      showToast('Đã áp dụng ảnh đã chỉnh sửa & gợi ý từ AI vào biểu mẫu!');
    } else if (studioContext === 'quick') {
      setQuickImageUrl(editedImageUrl);
      showToast('Đã áp dụng ảnh đã chỉnh sửa vào khung thay ảnh nhanh!');
    } else if (studioContext === 'direct' && studioTargetLayout) {
      // Direct save to layout
      setIsSubmitting(true);
      try {
        if (studioTargetLayout.id) {
          await updateApartmentLayout(studioTargetLayout.id, {
            imageUrl: editedImageUrl,
          });
        }
        showToast(`Đã lưu ảnh mới cho căn "${studioTargetLayout.name}" thành công!`);
      } catch (err: any) {
        alert('Lỗi khi lưu ảnh: ' + err.message);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // --------------------------------------------------------------------------
  // GOOGLE DRIVE IMPORT HANDLERS FOR FLOOR PLANS
  // --------------------------------------------------------------------------
  const handleOpenDriveModal = (
    context: 'bulk' | 'full' | 'quick' = 'full',
    targetLayout: ApartmentLayout | null = null
  ) => {
    setDriveModalContext(context);
    setDriveTargetLayout(targetLayout);
    setIsDriveModalOpen(true);
  };

  const handleImportSingleFromDrive = async (item: GoogleDriveImportResultItem) => {
    if (driveModalContext === 'quick') {
      setQuickImageUrl(item.directUrl);
      showToast(`Đã nhận ảnh mặt bằng từ Google Drive. Nhấn "Lưu Ảnh Thay Thế" để cập nhật!`);
    } else if (driveModalContext === 'direct' && driveTargetLayout) {
      setIsSubmitting(true);
      try {
        await updateApartmentLayout(driveTargetLayout.id, {
          imageUrl: item.directUrl,
        });
        showToast(`Đã cập nhật ảnh mặt bằng từ Google Drive cho "${driveTargetLayout.name}"!`);
      } catch (err: any) {
        showToast('Lỗi khi cập nhật ảnh: ' + err.message);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        imageUrl: item.directUrl,
        name: prev.name || item.title,
        badge: prev.badge || item.badge || 'Mặt Bằng Chuẩn',
      }));
      showToast('Đã nhận link ảnh Google Drive vào biểu mẫu mặt bằng!');
    }
  };

  const handleImportMultipleFromDrive = async (items: GoogleDriveImportResultItem[]) => {
    if (items.length === 0) return;
    setIsSubmitting(true);
    showToast(`Đang nhập ${items.length} mặt bằng từ Google Drive...`);

    const isBuildingFilter = filterCategory === 'building';

    try {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (isBuildingFilter) {
          await createApartmentLayout({
            name: item.title || `Mặt Bằng Tầng Điển Hình #${displayList.length + i + 1}`,
            code: `FLOOR-PLAN-${displayList.length + i + 1}`,
            category: 'building',
            unitNumbers: 'Mặt bằng tổng thể',
            tower: 'Toàn Dự Án',
            towerCode: 'S',
            netArea: '',
            totalUnitsCount: 0,
            bedrooms: 0,
            bathrooms: 0,
            hasPrivateLift: false,
            tagline: 'Bản vẽ mặt bằng kiến trúc tòa nhà',
            description: 'Bản vẽ chi tiết mặt bằng kiến trúc sàn tầng dự án.',
            roomList: [],
            imageUrl: item.directUrl,
            badge: item.badge || 'Tầng Điển Hình',
          });
        } else {
          await createApartmentLayout({
            name: item.title || `Mặt Bằng Căn Hộ #${displayList.length + i + 1}`,
            code: `MP-${displayList.length + i + 1}`,
            category: 'unit',
            unitNumbers: `Căn ${i + 1}`,
            tower: 'Tòa M (Maison)',
            towerCode: 'M',
            netArea: '115 m²',
            totalUnitsCount: 29,
            bedrooms: 2,
            bathrooms: 2,
            hasPrivateLift: true,
            tagline: 'Mặt bằng căn hộ cao cấp tầm nhìn panorama',
            description: 'Thiết kế thông minh tối ưu ánh sáng tự nhiên với sảnh thang máy riêng biệt.',
            roomList: ['Phòng khách', 'Phòng ăn & bếp', 'Phòng ngủ Master', 'Phòng ngủ 2', '2 WC', 'Logia'],
            imageUrl: item.directUrl,
            badge: item.badge || 'Mới Nhập',
          });
        }
      }
      showToast(`Đã nhập thành công ${items.length} mặt bằng từ Google Drive!`);
    } catch (err: any) {
      showToast('Lỗi khi nhập mặt bằng: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Manual trigger to fill AI insights to Form
  const handleApplyAiInsightsToForm = (analysis: AIAnalysisResult) => {
    setFormData((prev) => ({
      ...prev,
      name: analysis.suggestedName || prev.name,
      code: analysis.suggestedCode || prev.code,
      tower: analysis.suggestedTower || 'Tòa M',
      towerCode: analysis.suggestedTowerCode || 'M',
      netArea: analysis.suggestedNetArea || prev.netArea,
      bedrooms: analysis.suggestedBedrooms || prev.bedrooms,
      hasPrivateLift: Boolean(analysis.hasPrivateLift),
      description: analysis.description || prev.description,
      tagline: analysis.tagline || prev.tagline,
      roomListText: analysis.roomList ? analysis.roomList.join(', ') : prev.roomListText,
    }));
    showToast('Đã điền tự động các thông số từ AI vào biểu mẫu!');
  };

  // Handle File upload conversion with automatic smart compression
  const handleProcessFile = async (file: File, target: 'quick' | 'full' | 'direct', targetLayout?: ApartmentLayout) => {
    if (file.size > 15 * 1024 * 1024) {
      alert('Kích thước ảnh vượt quá 15MB. Vui lòng chọn file nhẹ hơn.');
      return;
    }

    try {
      const optimizedBase64 = await optimizeFloorPlanImage(file);
      if (target === 'quick') {
        setQuickImageUrl(optimizedBase64);
        showToast('Đã tải ảnh lên! Nhấn "Lưu Thay Đổi Ảnh" để hoàn tất.');
      } else if (target === 'full') {
        setFormData((prev) => ({ ...prev, imageUrl: optimizedBase64 }));
        showToast('Đã tải ảnh lên biểu mẫu thành công!');
      } else if (target === 'direct' && targetLayout && targetLayout.id) {
        setUploadingLayoutId(targetLayout.id);
        await updateApartmentLayout(targetLayout.id, {
          imageUrl: optimizedBase64,
        });
        showToast(`Đã thay đổi ảnh cho "${targetLayout.name}" thành công!`);
        setUploadingLayoutId(null);
      }
    } catch (err: any) {
      console.error('Error optimizing floor plan image:', err);
      alert('Lỗi khi tải và nén ảnh: ' + (err.message || 'Không thể xử lý'));
      setUploadingLayoutId(null);
    }
  };

  // Submit Full Edit Form
  const handleSubmitFullEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isBuilding = formData.category === 'building';

    if (!formData.name.trim()) {
      alert('Vui lòng nhập tên bản vẽ / mặt bằng.');
      return;
    }
    if (!isBuilding && !formData.netArea.trim()) {
      alert('Vui lòng nhập diện tích thông thủy cho căn hộ.');
      return;
    }
    if (!formData.imageUrl.trim()) {
      alert('Vui lòng tải lên ảnh hoặc nhập URL ảnh mặt bằng layout.');
      return;
    }

    setIsSubmitting(true);
    try {
      const roomListParsed = isBuilding
        ? []
        : formData.roomListText
            .split(/[,;\n]/)
            .map((r) => r.trim())
            .filter((r) => r.length > 0);

      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim() || (isBuilding ? 'MASTER-PLAN' : 'UNIT-PLAN'),
        category: formData.category || 'unit',
        unitNumbers: isBuilding ? (formData.unitNumbers || formData.badge || 'Bản vẽ tổng thể') : formData.unitNumbers,
        tower: formData.tower || (isBuilding ? 'Toàn Dự Án' : 'Tòa M'),
        towerCode: formData.towerCode || 'S',
        netArea: isBuilding ? (formData.netArea || '') : formData.netArea,
        totalUnitsCount: isBuilding ? 0 : (Number(formData.totalUnitsCount) || 0),
        bedrooms: isBuilding ? 0 : (Number(formData.bedrooms) || 0),
        bathrooms: isBuilding ? 0 : (Number(formData.bathrooms) || 0),
        hasPrivateLift: isBuilding ? false : Boolean(formData.hasPrivateLift),
        tagline: formData.tagline || '',
        description: formData.description || '',
        roomList: roomListParsed.length > 0 ? roomListParsed : (isBuilding ? [] : ['Phòng khách', 'Phòng ngủ Master', 'Khu Bếp', 'WC']),
        imageUrl: formData.imageUrl,
        badge: formData.badge || '',
      };

      if (editingLayout && editingLayout.id) {
        await updateApartmentLayout(editingLayout.id, payload);
        showToast(`Đã cập nhật thông tin mặt bằng "${formData.name}" thành công!`);
      } else {
        await createApartmentLayout({
          ...payload,
          orderIndex: layouts.length,
        });
        showToast(`Đã lưu mặt bằng mới "${formData.name}" thành công!`);
      }
      setIsFullEditModalOpen(false);
    } catch (err: any) {
      console.error('Error saving layout:', err);
      alert('Lỗi khi lưu thông tin mặt bằng: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Layout - Open interactive confirmation dialog
  const handleDeleteLayout = (layout: ApartmentLayout) => {
    setDeleteTargetLayout(layout);
  };

  // Perform confirmed layout deletion
  const handleConfirmDeleteLayout = async () => {
    if (!deleteTargetLayout) return;
    setIsDeleting(true);
    try {
      if (deleteTargetLayout.id) {
        await deleteApartmentLayout(deleteTargetLayout.id);
      }
      showToast(`Đã xóa thành công mặt bằng "${deleteTargetLayout.name}" (${deleteTargetLayout.unitNumbers || deleteTargetLayout.code})!`);
      if (editingLayout?.id === deleteTargetLayout.id) {
        setIsFullEditModalOpen(false);
        setEditingLayout(null);
      }
      setDeleteTargetLayout(null);
    } catch (err: any) {
      console.error('Error deleting layout:', err);
      showToast('Lỗi khi xóa layout: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Reset to default 7 layouts
  const handleResetDefaults = () => {
    setIsResetConfirmOpen(true);
  };

  const handleConfirmResetDefaults = async () => {
    setIsDeleting(true);
    try {
      for (const item of layouts) {
        if (item.id) {
          await deleteApartmentLayout(item.id);
        }
      }
      if (typeof window !== 'undefined') {
        localStorage.removeItem('mp_layouts_seeded_v1');
      }
      await seedInitialApartmentLayoutsIfEmpty(DEFAULT_APARTMENT_LAYOUTS);
      showToast('Đã khôi phục 7 layout mặt bằng chuẩn của dự án!');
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
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 bg-[#E3C285]/20 border border-[#E3C285]/40 text-[#E3C285] text-[10px] font-label-caps uppercase rounded tracking-wider">
              BẢN VẼ KIẾN TRÚC & FLOOR PLANS
            </span>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Realtime Firestore
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#FFFFFF] font-bold">
            Quản Lý & Thay Ảnh Mặt Bằng Layout Căn Hộ
          </h2>
          <p className="text-sm text-[#F9F7F2]/70 mt-1 max-w-2xl leading-relaxed">
            Công cụ chuyên dụng cho phép tải lên hình ảnh bản vẽ mặt bằng kiến trúc mới, cập nhật diện tích, bố cục không gian và gắn thẻ thang máy riêng. Ảnh mới sẽ hiển thị tức thì trên cả trang chủ và cửa sổ phóng to.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleOpenDriveModal('bulk')}
            className="px-4 py-2.5 bg-gradient-to-r from-[#E3C285] to-[#c9a66b] text-[#162031] font-label-caps text-xs uppercase tracking-wider font-bold hover:brightness-110 transition-all rounded-sm flex items-center gap-2 cursor-pointer shadow-lg ring-1 ring-[#E3C285]/50"
            title="Nhập ảnh mặt bằng hàng loạt hoặc lẻ từ Google Drive"
          >
            <span className="material-symbols-outlined text-base">cloud_sync</span>
            <span>Nhập Mặt Bằng Từ Google Drive</span>
          </button>

          <button
            onClick={handleResetDefaults}
            className="px-4 py-2.5 bg-transparent border border-[#F9F7F2]/20 hover:bg-[#1e2a3f] text-[#F9F7F2]/80 text-xs font-label-caps uppercase tracking-wider rounded-sm transition-colors flex items-center gap-2 cursor-pointer"
            title="Khôi phục 7 layout mặt bằng chuẩn"
          >
            <span className="material-symbols-outlined text-base">restore</span>
            <span>Khôi Phục Gốc</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-5 py-2.5 bg-[#E3C285] text-[#162031] font-label-caps text-xs uppercase tracking-wider font-bold hover:bg-[#FFFFFF] transition-colors rounded-sm flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-amber-500/20"
          >
            <span className="material-symbols-outlined text-lg">add_circle</span>
            <span>Thêm Mặt Bằng Mới</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#162031] border border-[#F9F7F2]/10 p-4 rounded-sm flex flex-col gap-4">
        {/* Category Tabs: All, Building, Unit */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-label-caps uppercase text-[#E3C285] font-semibold">Phân Loại:</span>
            <div className="flex items-center gap-1.5 bg-[#0f1724] p-1 rounded border border-[#F9F7F2]/10">
              <button
                onClick={() => setFilterCategory('ALL')}
                className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors cursor-pointer ${
                  filterCategory === 'ALL'
                    ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                    : 'text-[#F9F7F2]/70 hover:text-white'
                }`}
              >
                Tất Cả ({displayList.length})
              </button>
              <button
                onClick={() => setFilterCategory('building')}
                className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors cursor-pointer flex items-center gap-1 ${
                  filterCategory === 'building'
                    ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                    : 'text-[#F9F7F2]/70 hover:text-white'
                }`}
              >
                <span>🏢 Layout Tổng Tòa Nhà</span>
                <span>({displayList.filter((l) => l.category === 'building').length})</span>
              </button>
              <button
                onClick={() => setFilterCategory('unit')}
                className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors cursor-pointer flex items-center gap-1 ${
                  filterCategory === 'unit'
                    ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                    : 'text-[#F9F7F2]/70 hover:text-white'
                }`}
              >
                <span>🛋️ Layout Điển Hình Căn Hộ</span>
                <span>({displayList.filter((l) => l.category !== 'building').length})</span>
              </button>
            </div>
          </div>

          {/* Tower Tabs & Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-[#0f1724] p-1 rounded border border-[#F9F7F2]/10">
              <button
                onClick={() => setFilterTower('ALL')}
                className={`px-2.5 py-1 text-xs uppercase rounded transition-colors cursor-pointer ${
                  filterTower === 'ALL' ? 'bg-white/20 text-white font-bold' : 'text-[#F9F7F2]/60 hover:text-white'
                }`}
              >
                Tất Cả Tháp
              </button>
              <button
                onClick={() => setFilterTower('M')}
                className={`px-2.5 py-1 text-xs uppercase rounded transition-colors cursor-pointer ${
                  filterTower === 'M' ? 'bg-white/20 text-white font-bold' : 'text-[#F9F7F2]/60 hover:text-white'
                }`}
              >
                Tòa M
              </button>
              <button
                onClick={() => setFilterTower('P')}
                className={`px-2.5 py-1 text-xs uppercase rounded transition-colors cursor-pointer ${
                  filterTower === 'P' ? 'bg-white/20 text-white font-bold' : 'text-[#F9F7F2]/60 hover:text-white'
                }`}
              >
                Tòa P
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <span className="material-symbols-outlined absolute left-3 top-2 text-[#F9F7F2]/40 text-base">
                search
              </span>
              <input
                type="text"
                placeholder="Tìm mã căn, diện tích..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-4 py-1.5 bg-[#0f1724] border border-[#F9F7F2]/20 focus:border-[#E3C285] rounded text-xs text-white placeholder-[#F9F7F2]/40 outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Layouts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredList.map((layout, index) => {
          const isCurrentUploading = uploadingLayoutId === layout.id;
          const isCardDragOver = dragOverLayoutId === layout.id;

          return (
            <div
              key={layout.id || `layout-${index}`}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragOverLayoutId(layout.id);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dragOverLayoutId === layout.id) setDragOverLayoutId(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragOverLayoutId(null);
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  handleDirectCardUpload(file, layout);
                }
              }}
              className={`bg-[#162031] border rounded-sm overflow-hidden flex flex-col justify-between shadow-xl transition-all duration-300 group relative ${
                isCardDragOver
                  ? 'border-[#E3C285] ring-2 ring-[#E3C285]/50 scale-[1.01]'
                  : 'border-[#E3C285]/20 hover:border-[#E3C285]/60'
              }`}
            >
              {/* Hidden file input for direct 1-click upload per card */}
              <input
                type="file"
                ref={(el) => {
                  cardFileInputRefs.current[layout.id] = el;
                }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleDirectCardUpload(file, layout);
                    e.target.value = '';
                  }
                }}
                accept="image/*"
                className="hidden"
              />

              {/* Uploading loading overlay */}
              {isCurrentUploading && (
                <div className="absolute inset-0 bg-[#0a0f18]/90 z-30 flex flex-col items-center justify-center gap-3 backdrop-blur-xs animate-fadeIn">
                  <span className="material-symbols-outlined text-[#E3C285] text-4xl animate-spin">
                    sync
                  </span>
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Đang nén & lưu ảnh...
                  </span>
                </div>
              )}

              <div>
                {/* Header Badge */}
                <div className="p-4 pb-3 border-b border-[#F9F7F2]/10 flex items-start justify-between bg-[#121a29]">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs ${
                        layout.category === 'building'
                          ? 'bg-blue-600/30 text-blue-300 border border-blue-400/40'
                          : 'bg-[#E3C285]/20 border border-[#E3C285]/40 text-[#E3C285]'
                      }`}>
                        {layout.category === 'building' ? '🏢 Layout Tổng Tòa Nhà' : '🛋️ Layout Căn Hộ'}
                      </span>
                      <span className="px-2 py-0.5 bg-[#E3C285]/20 border border-[#E3C285]/40 text-[#E3C285] text-[10px] font-bold uppercase rounded-xs">
                        {layout.tower}
                      </span>
                      {layout.category !== 'building' && layout.hasPrivateLift && (
                        <span className="px-2 py-0.5 bg-blue-500/20 border border-blue-400/50 text-blue-300 text-[10px] font-bold uppercase rounded-xs flex items-center gap-1">
                          <span className="material-symbols-outlined text-[11px]">elevator</span>
                          Thang Riêng
                        </span>
                      )}
                      {layout.category === 'building' && layout.badge && (
                        <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold uppercase rounded-xs">
                          {layout.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-xl text-white font-bold">
                      {layout.name}
                    </h3>
                    <div className="text-xs text-[#E3C285] font-medium">
                      {layout.unitNumbers}
                    </div>
                  </div>

                  {layout.category !== 'building' ? (
                    <div className="text-right">
                      <div className="text-lg font-serif font-bold text-[#E3C285]">
                        {layout.netArea}
                      </div>
                      {layout.totalUnitsCount > 0 && (
                        <div className="text-[10px] text-[#F9F7F2]/50">
                          {layout.totalUnitsCount} căn
                        </div>
                      )}
                    </div>
                  ) : (
                    layout.netArea && (
                      <div className="text-right">
                        <span className="text-xs font-mono font-semibold text-[#E3C285]">
                          {layout.netArea}
                        </span>
                      </div>
                    )
                  )}
                </div>

                {/* Layout Floor Plan Image Display Area */}
                <div className="relative bg-[#0a0f18] aspect-[16/10] overflow-hidden border-b border-[#F9F7F2]/10 flex items-center justify-center group/img">
                  {layout.imageUrl ? (
                    <img
                      src={layout.imageUrl}
                      alt={`Mặt bằng ${layout.name}`}
                      className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="text-center p-4 text-[#F9F7F2]/40 text-xs">
                      <span className="material-symbols-outlined text-4xl block mb-1 text-[#E3C285]/50">
                        floor
                      </span>
                      Chưa gắn ảnh mặt bằng
                    </div>
                  )}

                  {/* Top Blueprint Code Tag */}
                  <div className="absolute top-2.5 left-2.5 bg-[#162031]/90 backdrop-blur-sm px-2.5 py-1 rounded border border-[#E3C285]/30 text-[11px] font-mono text-[#E3C285] font-bold">
                    Mã: {layout.code}
                  </div>

                  {/* Drag-over indicator banner */}
                  {isCardDragOver && (
                    <div className="absolute inset-0 bg-[#E3C285]/20 border-2 border-dashed border-[#E3C285] flex items-center justify-center z-20 backdrop-blur-xs">
                      <span className="text-xs font-bold text-white uppercase tracking-wider bg-[#162031] px-3 py-1.5 rounded border border-[#E3C285]">
                        Thả ảnh vào đây để thay thế
                      </span>
                    </div>
                  )}

                  {/* Quick Change Image Action Button Overlaid on Image */}
                  <div className="absolute inset-0 bg-black/75 opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-4">
                    <button
                      onClick={() => cardFileInputRefs.current[layout.id]?.click()}
                      type="button"
                      className="px-4 py-2 bg-gradient-to-r from-[#E3C285] to-amber-200 hover:to-white text-[#162031] text-xs font-bold font-label-caps uppercase rounded-sm flex items-center gap-1.5 shadow-xl transform transition-transform hover:scale-105 cursor-pointer w-full justify-center"
                    >
                      <span className="material-symbols-outlined text-base">upload_file</span>
                      <span>Tải Ảnh Mới Từ Máy</span>
                    </button>

                    <div className="flex items-center gap-2 w-full">
                      <button
                        onClick={() => handleOpenQuickImageModal(layout)}
                        type="button"
                        className="flex-1 px-2.5 py-1.5 bg-[#162031] hover:bg-[#202d42] text-[#E3C285] text-xs font-bold font-label-caps uppercase rounded-sm flex items-center justify-center gap-1 border border-[#E3C285]/50 shadow cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">link</span>
                        <span>Đổi Link/Mẫu</span>
                      </button>

                      <button
                        onClick={() =>
                          handleOpenStudio(
                            layout.imageUrl,
                            `Chỉnh Sửa Mặt Bằng: ${layout.name} (${layout.tower})`,
                            'direct',
                            layout
                          )
                        }
                        type="button"
                        className="flex-1 px-2.5 py-1.5 bg-[#1e2a3f] hover:bg-[#283852] text-amber-200 text-xs font-bold font-label-caps uppercase rounded-sm flex items-center justify-center gap-1 border border-amber-300/40 shadow cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">auto_fix_high</span>
                        <span>Studio AI</span>
                      </button>
                    </div>

                    <button
                      onClick={() =>
                        setPreviewLightbox({
                          url: layout.imageUrl,
                          title: `${layout.name} - ${layout.tower} (${layout.unitNumbers})`,
                        })
                      }
                      type="button"
                      className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium rounded flex items-center gap-1 border border-white/20 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">zoom_in</span>
                      <span>Phóng To Xem</span>
                    </button>
                  </div>
                </div>

                {/* Details Section */}
                {layout.category === 'building' ? (
                  <div className="p-4 space-y-2.5 bg-[#111a28]/60">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#E3C285] font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">apartment</span>
                        Mặt bằng tổng thể kiến trúc
                      </span>
                      {layout.badge && (
                        <span className="text-[11px] text-white/70 font-mono">
                          {layout.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#F9F7F2]/75 line-clamp-2 leading-relaxed">
                      {layout.description || layout.tagline || 'Bản vẽ mặt bằng kiến trúc toàn khu và sơ đồ phân bổ tòa nhà.'}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-[#121c2c] p-2 rounded border border-white/5">
                        <span className="text-[#F9F7F2]/50 block text-[10px] uppercase">Phòng ngủ / WC</span>
                        <strong className="text-white">{layout.bedrooms} PN • {layout.bathrooms} WC</strong>
                      </div>
                      <div className="bg-[#121c2c] p-2 rounded border border-white/5">
                        <span className="text-[#F9F7F2]/50 block text-[10px] uppercase">Thang máy</span>
                        <strong className={layout.hasPrivateLift ? 'text-blue-300' : 'text-white'}>
                          {layout.hasPrivateLift ? 'Sảnh Thang Riêng' : 'Hành lang chung'}
                        </strong>
                      </div>
                    </div>

                    {/* Room list chips */}
                    <div className="flex flex-wrap gap-1">
                      {layout.roomList.slice(0, 3).map((room, rIdx) => (
                        <span
                          key={rIdx}
                          className="px-2 py-0.5 bg-[#1e2b40] text-[#F9F7F2]/80 text-[10px] rounded border border-white/10"
                        >
                          {room}
                        </span>
                      ))}
                      {layout.roomList.length > 3 && (
                        <span className="px-2 py-0.5 bg-[#1e2b40] text-[#E3C285] text-[10px] rounded border border-[#E3C285]/20">
                          +{layout.roomList.length - 3} khu vực
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#F9F7F2]/70 line-clamp-2 leading-relaxed">
                      {layout.description}
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Actions Bar */}
              <div className="p-3 bg-[#111824] border-t border-[#F9F7F2]/10 flex items-center justify-between gap-2">
                <button
                  onClick={() => cardFileInputRefs.current[layout.id]?.click()}
                  className="py-2 px-2.5 bg-[#E3C285] hover:bg-white text-[#162031] rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer shadow"
                  title="Chọn ảnh từ máy và thay đổi ngay lập tức"
                >
                  <span className="material-symbols-outlined text-sm">upload</span>
                  <span>Đổi Ảnh</span>
                </button>

                <button
                  onClick={() => handleOpenQuickImageModal(layout)}
                  className="flex-1 py-2 px-2 bg-[#1e2a3f] hover:bg-[#273854] text-[#F9F7F2]/90 border border-white/10 rounded text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  title="Thay đổi link hoặc chọn ảnh mẫu"
                >
                  <span className="material-symbols-outlined text-sm">tune</span>
                  <span className="hidden sm:inline">Link / Mẫu</span>
                </button>

                <button
                  onClick={() => handleOpenEditModal(layout)}
                  className="flex-1 py-2 px-2 bg-[#1e2a3f] hover:bg-[#273854] text-[#E3C285] border border-[#E3C285]/30 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer"
                  title="Chỉnh sửa thông số chi tiết"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                  <span>Sửa Chi Tiết</span>
                </button>

                <button
                  onClick={() => handleDeleteLayout(layout)}
                  type="button"
                  className="py-2 px-2.5 bg-red-950/40 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 hover:border-red-500 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0"
                  title={`Xóa mặt bằng ${layout.name}`}
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL 1: QUICK CHANGE IMAGE TOOL */}
      {quickImageTargetLayout && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-[#162031] border border-[#E3C285] max-w-xl w-full rounded-sm shadow-2xl overflow-hidden my-8">
            {/* Header */}
            <div className="p-5 bg-[#121a29] border-b border-[#E3C285]/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#E3C285] text-2xl">
                  add_photo_alternate
                </span>
                <div>
                  <h3 className="font-serif text-lg text-white font-bold">
                    Thay Ảnh Mặt Bằng: {quickImageTargetLayout.name}
                  </h3>
                  <span className="text-xs text-[#E3C285]">
                    {quickImageTargetLayout.tower} • {quickImageTargetLayout.unitNumbers} ({quickImageTargetLayout.netArea})
                  </span>
                </div>
              </div>
              <button
                onClick={() => setQuickImageTargetLayout(null)}
                className="text-[#F9F7F2]/60 hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              {/* Image Preview Window */}
              <div className="space-y-2">
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] font-semibold">
                  Xem trước ảnh mặt bằng mới:
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleProcessFile(file, 'quick');
                  }}
                  onClick={() => quickFileInputRef.current?.click()}
                  className="aspect-[16/10] w-full bg-[#0a0f18] border-2 border-dashed border-[#E3C285]/40 hover:border-[#E3C285] rounded-sm overflow-hidden relative flex items-center justify-center cursor-pointer transition-colors group/preview"
                  title="Nhấn hoặc kéo thả file ảnh vào đây để tải lên"
                >
                  {quickImageUrl ? (
                    <>
                      <img
                        src={quickImageUrl}
                        alt="Preview Layout"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <span className="px-3 py-1.5 bg-[#E3C285] text-[#162031] font-bold text-xs rounded uppercase">
                          Nhấp để chọn ảnh khác
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-4 text-[#F9F7F2]/50 text-xs">
                      <span className="material-symbols-outlined text-4xl block mb-1 text-[#E3C285]">
                        cloud_upload
                      </span>
                      Kéo thả ảnh vào đây hoặc nhấp để chọn file từ máy
                    </div>
                  )}
                </div>
              </div>

              {/* Upload from device & Direct URL */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    ref={quickFileInputRef}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleProcessFile(file, 'quick');
                    }}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => handleOpenDriveModal('quick', quickImageTargetLayout)}
                    className="px-3.5 py-2.5 bg-gradient-to-r from-[#E3C285] to-[#c9a66b] text-[#162031] text-xs font-label-caps uppercase font-bold hover:brightness-110 transition-all rounded-sm flex items-center gap-1.5 cursor-pointer shadow"
                    title="Chọn hoặc dán link Google Drive"
                  >
                    <span className="material-symbols-outlined text-base">cloud_sync</span>
                    <span>Chọn Từ Google Drive</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => quickFileInputRef.current?.click()}
                    className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-label-caps uppercase font-medium transition-colors rounded-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">upload_file</span>
                    <span>Tải từ Máy tính</span>
                  </button>

                  <span className="text-xs text-[#F9F7F2]/50">hoặc link:</span>

                  {quickImageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenStudio(
                          quickImageUrl,
                          `Chỉnh Sửa Ảnh: ${quickImageTargetLayout.name}`,
                          'quick',
                          quickImageTargetLayout
                        )
                      }
                      className="px-3.5 py-2 bg-[#1e2a3f] hover:bg-[#2a3a55] text-[#E3C285] border border-[#E3C285]/50 text-xs font-bold font-label-caps uppercase rounded-sm flex items-center gap-1.5 cursor-pointer transition-all ml-auto"
                    >
                      <span className="material-symbols-outlined text-base">auto_fix_high</span>
                      <span>Mở Studio Sửa Ảnh & AI</span>
                    </button>
                  )}
                </div>

                <input
                  type="url"
                  placeholder="https://... dán link ảnh bản vẽ hoặc link Google Drive"
                  value={quickImageUrl}
                  onChange={(e) => setQuickImageUrl(sanitizeImageUrl(e.target.value))}
                  className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white font-mono outline-none"
                />
              </div>

              {/* Preset Selector */}
              <div>
                <span className="text-[11px] text-[#F9F7F2]/70 block mb-2 font-medium">
                  Hoặc chọn nhanh từ thư viện ảnh phối cảnh chất lượng cao:
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {PRESET_FLOOR_PLAN_IMAGES.map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => setQuickImageUrl(preset.url)}
                      className={`aspect-[16/10] rounded overflow-hidden border-2 transition-all cursor-pointer relative ${
                        quickImageUrl === preset.url
                          ? 'border-[#E3C285] ring-2 ring-[#E3C285]/50'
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

              {/* Actions */}
              <div className="pt-4 border-t border-[#F9F7F2]/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setQuickImageTargetLayout(null)}
                  className="px-4 py-2 bg-transparent border border-[#F9F7F2]/20 hover:bg-[#1e2a3f] text-[#F9F7F2]/80 text-xs font-label-caps uppercase rounded cursor-pointer"
                >
                  Đóng
                </button>

                <button
                  type="button"
                  onClick={handleSaveQuickImage}
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-[#E3C285] hover:bg-white text-[#162031] text-xs font-label-caps uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-base">sync</span>
                      <span>Đang lưu lên Firestore...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-base">save</span>
                      <span>Lưu Thay Đổi Ảnh</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: FULL LAYOUT EDITOR & CREATOR */}
      {isFullEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-[#162031] border border-[#E3C285]/50 max-w-3xl w-full rounded-sm shadow-2xl overflow-hidden my-8">
            {/* Header */}
            <div className="p-5 bg-[#121a29] border-b border-[#F9F7F2]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#E3C285] text-2xl">
                  {editingLayout ? 'edit_note' : 'add_circle'}
                </span>
                <div>
                  <h3 className="font-serif text-lg text-white font-bold">
                    {editingLayout ? `Chỉnh Sửa Mặt Bằng: ${editingLayout.name}` : 'Thêm Mặt Bằng Layout Căn Hộ Mới'}
                  </h3>
                  <span className="text-xs text-[#F9F7F2]/60">
                    Cập nhật đầy đủ thông số kỹ thuật, hình ảnh và danh mục không gian bàn giao
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsFullEditModalOpen(false)}
                className="text-[#F9F7F2]/60 hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitFullEdit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Floor Plan Image Area */}
              <div className="space-y-3">
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] font-semibold">
                  Hình ảnh bản vẽ mặt bằng kiến trúc *
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleProcessFile(file, 'full');
                  }}
                  onClick={() => fullEditFileInputRef.current?.click()}
                  className="aspect-[16/9] w-full bg-[#0a0f18] border-2 border-dashed border-[#E3C285]/40 hover:border-[#E3C285] rounded overflow-hidden relative flex items-center justify-center cursor-pointer transition-colors group/preview"
                  title="Nhấn hoặc kéo thả file ảnh vào đây để tải lên"
                >
                  {formData.imageUrl ? (
                    <>
                      <img
                        src={formData.imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <span className="px-3 py-1.5 bg-[#E3C285] text-[#162031] font-bold text-xs rounded uppercase">
                          Nhấp để thay đổi ảnh
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-4 text-[#F9F7F2]/40 text-xs">
                      <span className="material-symbols-outlined text-4xl block mb-1 text-[#E3C285]">
                        cloud_upload
                      </span>
                      Kéo thả ảnh vào đây hoặc nhấp để chọn file từ máy
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenDriveModal('full')}
                    className="px-4 py-2 bg-gradient-to-r from-[#E3C285] to-[#c9a66b] text-[#162031] text-xs font-label-caps uppercase font-bold hover:brightness-110 transition-all rounded flex items-center gap-1.5 cursor-pointer shadow ring-1 ring-[#E3C285]/50"
                  >
                    <span className="material-symbols-outlined text-base">cloud_sync</span>
                    <span>Chọn Từ Google Drive</span>
                  </button>

                  <input
                    type="file"
                    ref={fullEditFileInputRef}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleProcessFile(file, 'full');
                    }}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fullEditFileInputRef.current?.click()}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-label-caps uppercase font-medium transition-colors rounded flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">upload</span>
                    <span>Tải từ máy tính</span>
                  </button>

                  {formData.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenStudio(
                          formData.imageUrl,
                          `Chỉnh Sửa Mặt Bằng: ${formData.name || 'Layout mới'}`,
                          'full',
                          editingLayout
                        )
                      }
                      className="px-4 py-2 bg-[#1e2a3f] hover:bg-[#283852] text-[#E3C285] border border-[#E3C285]/50 text-xs font-label-caps uppercase font-bold transition-all rounded flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <span className="material-symbols-outlined text-base">auto_fix_high</span>
                      <span>Chỉnh Sửa Ảnh & AI Studio</span>
                    </button>
                  )}

                  <span className="text-xs text-[#F9F7F2]/50">hoặc link:</span>
                </div>

                <input
                  type="url"
                  placeholder="https://... link ảnh mặt bằng hoặc link Google Drive"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: sanitizeImageUrl(e.target.value) })}
                  className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white font-mono outline-none"
                />

                {/* AI Extracted Information Suggestion Banner */}
                {latestAiAnalysis && (
                  <div className="p-3 bg-[#0c1420] border border-[#E3C285]/40 rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fadeIn">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#E3C285] text-xl">
                        auto_awesome
                      </span>
                      <div>
                        <span className="text-xs font-bold text-white block">
                          AI đã phát hiện thông số từ bản vẽ: {latestAiAnalysis.suggestedName} ({latestAiAnalysis.suggestedNetArea})
                        </span>
                        <span className="text-[11px] text-[#F9F7F2]/60">
                          {latestAiAnalysis.suggestedTower} • {latestAiAnalysis.suggestedBedrooms} Phòng ngủ • {latestAiAnalysis.hasPrivateLift ? 'Thang riêng' : 'Thang tiêu chuẩn'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyAiInsightsToForm(latestAiAnalysis)}
                      className="px-3 py-1.5 bg-[#E3C285] text-[#162031] text-xs font-bold rounded cursor-pointer hover:bg-white transition-colors shrink-0 shadow flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-sm">download_done</span>
                      <span>Điền Vào Biểu Mẫu</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Category Selection */}
              <div className="space-y-1.5 bg-[#121c2c] p-3.5 rounded border border-[#E3C285]/30">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] font-semibold">
                    Phân loại mục hiển thị mặt bằng *
                  </label>
                  <span className="text-[11px] text-white/50">
                    {formData.category === 'building' ? '⚡ Chế độ chỉ upload ảnh (đã bỏ thông số căn)' : 'Đầy đủ thông số chi tiết'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
                  <label
                    onClick={() => setFormData({ ...formData, category: 'building' })}
                    className={`flex items-center gap-2 p-2.5 rounded border cursor-pointer transition-all ${
                      formData.category === 'building'
                        ? 'bg-[#E3C285]/20 border-[#E3C285] text-white font-bold ring-1 ring-[#E3C285]/40'
                        : 'bg-[#0a0f18] border-white/10 text-white/70 hover:border-white/30'
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value="building"
                      checked={formData.category === 'building'}
                      onChange={() => setFormData({ ...formData, category: 'building' })}
                      className="accent-[#E3C285]"
                    />
                    <div>
                      <div className="text-xs flex items-center gap-1.5">
                        <span>🏢 1. Layout Tổng Tòa Nhà</span>
                        <span className="px-1.5 py-0.2 bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[9px] rounded font-mono">
                          Chỉ Upload Ảnh
                        </span>
                      </div>
                      <div className="text-[10px] text-white/50">Mặt bằng tổng thể, sàn tầng, tiện ích (không cần thông số căn)</div>
                    </div>
                  </label>

                  <label
                    onClick={() => setFormData({ ...formData, category: 'unit' })}
                    className={`flex items-center gap-2 p-2.5 rounded border cursor-pointer transition-all ${
                      formData.category === 'unit'
                        ? 'bg-[#E3C285]/20 border-[#E3C285] text-white font-bold ring-1 ring-[#E3C285]/40'
                        : 'bg-[#0a0f18] border-white/10 text-white/70 hover:border-white/30'
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value="unit"
                      checked={formData.category === 'unit'}
                      onChange={() => setFormData({ ...formData, category: 'unit' })}
                      className="accent-[#E3C285]"
                    />
                    <div>
                      <div className="text-xs">🛋️ 2. Layout Điển Hình Căn Hộ</div>
                      <div className="text-[10px] text-white/50">Mặt bằng căn 2PN, 3PN, 4PN, Duplex... (đầy đủ thông số)</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Conditional Form Body: Building Layout (Image + Simple Title/Tower Only) vs Unit Layout (Full Specs) */}
              {formData.category === 'building' ? (
                /* --- FORM FOR BUILDING / MASTER PLAN LAYOUTS --- */
                <div className="space-y-4 bg-[#0e1624] p-4 rounded border border-blue-400/20">
                  <div className="p-3 bg-blue-950/50 border border-blue-400/30 rounded flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-blue-300 text-lg shrink-0 mt-0.5">apartment</span>
                    <div className="text-xs text-blue-200 leading-relaxed">
                      <strong className="text-white block font-sans">Chế độ Mặt Bằng Tổng Thể Tòa Nhà:</strong>
                      Đã tự động ẩn toàn bộ các thông số căn hộ (phòng ngủ, phòng vệ sinh, diện tích thông thủy, sảnh thang máy riêng, danh mục phòng...). Bạn chỉ cần kiểm tra ảnh tải lên, đặt tên bản vẽ và chọn tòa tháp áp dụng.
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Tên bản vẽ mặt bằng * (VD: Mặt Bằng Tầng Điển Hình - Tòa M)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="VD: Mặt Bằng Tầng Điển Hình - Tòa M"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Tòa tháp / Phân khu áp dụng *
                      </label>
                      <select
                        value={formData.tower}
                        onChange={(e) => {
                          const towerName = e.target.value;
                          let tCode: 'M' | 'P' | 'S' = 'S';
                          if (towerName.includes('Maison') || towerName === 'Tòa M') tCode = 'M';
                          else if (towerName.includes('Privée') || towerName === 'Tòa P') tCode = 'P';
                          setFormData({
                            ...formData,
                            tower: towerName,
                            towerCode: tCode,
                          });
                        }}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      >
                        <option value="Toàn Dự Án">Toàn Dự Án / Cả 2 Tháp</option>
                        <option value="Tòa M (Maison)">Tòa M (Maison)</option>
                        <option value="Tòa P (Privée)">Tòa P (Privée VIP)</option>
                        <option value="Cầu Nối 2 Tòa">Cầu Nối Chân Mây & Tiện Ích</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Mã bản vẽ kiến trúc (Tùy chọn, VD: FLOOR-TOWER-M)
                      </label>
                      <input
                        type="text"
                        placeholder="VD: FLOOR-TOWER-M, MASTER-PLAN"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white font-mono outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Nhãn chú thích / Vị trí tầng (Badge - Tùy chọn)
                      </label>
                      <input
                        type="text"
                        placeholder="VD: Tòa M • 10 Căn/Sàn, Tầng 04 - 34, Tổng Thể 1.5ha"
                        value={formData.badge}
                        onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                      Ghi chú / Mô tả bản vẽ (Tùy chọn)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Mô tả tóm tắt về sơ đồ phân bổ, mật độ căn hoặc tiện ích trên bản vẽ..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                    />
                  </div>
                </div>
              ) : (
                /* --- FORM FOR UNIT / APARTMENT LAYOUTS --- */
                <div className="space-y-4">
                  {/* Basic Specs */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Tên hiển thị * (VD: Căn 2PN+1)
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Mã Layout (VD: 2PN+1, 3PN+PA)
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Diện tích thông thủy * (VD: 98 m²)
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.netArea}
                        onChange={(e) => setFormData({ ...formData, netArea: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none font-bold text-[#E3C285]"
                      />
                    </div>
                  </div>

                  {/* Tower & Units */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Tòa tháp *
                      </label>
                      <select
                        value={formData.towerCode}
                        onChange={(e) => {
                          const code = e.target.value as 'M' | 'P';
                          setFormData({
                            ...formData,
                            towerCode: code,
                            tower: code === 'M' ? 'Tòa M' : 'Tòa P (Premium)',
                          });
                        }}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      >
                        <option value="M">Tòa M</option>
                        <option value="P">Tòa P (Premium)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Vị trí mã căn (VD: Căn 01, 02, 03)
                      </label>
                      <input
                        type="text"
                        value={formData.unitNumbers}
                        onChange={(e) => setFormData({ ...formData, unitNumbers: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Tổng số lượng căn (VD: 183)
                      </label>
                      <input
                        type="number"
                        value={formData.totalUnitsCount}
                        onChange={(e) => setFormData({ ...formData, totalUnitsCount: Number(e.target.value) })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  {/* Bedrooms, Bathrooms, Private Lift */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#121c2c] p-4 rounded border border-white/10">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Số phòng ngủ
                      </label>
                      <select
                        value={formData.bedrooms}
                        onChange={(e) => setFormData({ ...formData, bedrooms: Number(e.target.value) })}
                        className="w-full bg-[#0a0f18] border border-white/20 p-2 rounded text-xs text-white outline-none"
                      >
                        <option value={2}>2 Phòng ngủ</option>
                        <option value={3}>3 Phòng ngủ</option>
                        <option value={4}>4 Phòng ngủ</option>
                        <option value={5}>5+ Phòng ngủ / Penthouse</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Số phòng vệ sinh (WC)
                      </label>
                      <select
                        value={formData.bathrooms}
                        onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                        className="w-full bg-[#0a0f18] border border-white/20 p-2 rounded text-xs text-white outline-none"
                      >
                        <option value={2}>2 WC</option>
                        <option value={3}>3 WC</option>
                        <option value={4}>4 WC</option>
                        <option value={5}>5 WC</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 pt-6">
                      <label className="flex items-center gap-2 text-xs text-[#F9F7F2] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.hasPrivateLift}
                          onChange={(e) => setFormData({ ...formData, hasPrivateLift: e.target.checked })}
                          className="w-4 h-4 accent-[#E3C285] rounded cursor-pointer"
                        />
                        <span className="font-semibold text-blue-300 flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">elevator</span>
                          Có Sảnh Thang Máy Riêng
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Tagline & Badge */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Tiêu đề điểm nhấn (Tagline)
                      </label>
                      <input
                        type="text"
                        value={formData.tagline}
                        onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                        Badge nhãn góc (VD: 183 Căn • Phổ Biến)
                      </label>
                      <input
                        type="text"
                        value={formData.badge}
                        onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                        className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  {/* Room list items text */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                      Danh mục không gian bàn giao (Phân tách bằng dấu phẩy)
                    </label>
                    <input
                      type="text"
                      placeholder="Phòng ngủ Master, Phòng ngủ 1, Phòng khách & Ban công, Bếp khép kín, 2 WC..."
                      value={formData.roomListText}
                      onChange={(e) => setFormData({ ...formData, roomListText: e.target.value })}
                      className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-label-caps uppercase text-[#F9F7F2]/80">
                      Mô tả chi tiết bố cục căn hộ
                    </label>
                    <textarea
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-[#0a0f18] border border-[#F9F7F2]/20 focus:border-[#E3C285] p-2.5 rounded text-xs text-white outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Footer buttons */}
              <div className="pt-4 border-t border-[#F9F7F2]/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  {editingLayout && (
                    <button
                      type="button"
                      onClick={() => setDeleteTargetLayout(editingLayout)}
                      className="px-3.5 py-2 bg-red-950/40 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                      <span>Xóa Mặt Bằng Này</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsFullEditModalOpen(false)}
                    className="px-4 py-2 bg-transparent border border-[#F9F7F2]/20 hover:bg-[#1e2a3f] text-[#F9F7F2]/80 text-xs font-label-caps uppercase rounded cursor-pointer"
                  >
                    Hủy
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 bg-[#E3C285] hover:bg-white text-[#162031] text-xs font-label-caps uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-base">sync</span>
                        <span>Đang lưu lên Cloud...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-base">save</span>
                        <span>{editingLayout ? 'Lưu Thông Tin Mặt Bằng' : 'Tạo Mặt Bằng Mới'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: INTERACTIVE DELETE LAYOUT CONFIRMATION DIALOG */}
      {deleteTargetLayout && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#162031] border border-red-500/60 max-w-lg w-full rounded shadow-2xl overflow-hidden animate-scaleUp">
            {/* Modal Header */}
            <div className="p-5 bg-red-950/40 border-b border-red-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                  <span className="material-symbols-outlined text-xl">delete_forever</span>
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white font-bold">
                    Xác Nhận Xóa Mặt Bằng Căn Hộ
                  </h3>
                  <p className="text-xs text-red-300/80">
                    Thao tác này sẽ gỡ bỏ căn hộ khỏi hệ thống & website
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isDeleting && setDeleteTargetLayout(null)}
                disabled={isDeleting}
                className="text-[#F9F7F2]/60 hover:text-white cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Body: Target Info */}
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-4 p-3.5 bg-[#0e1624] border border-[#E3C285]/20 rounded">
                {deleteTargetLayout.imageUrl ? (
                  <img
                    src={deleteTargetLayout.imageUrl}
                    alt={deleteTargetLayout.name}
                    className="w-20 h-16 object-cover rounded border border-white/10 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-16 bg-[#1a2538] rounded border border-white/10 flex items-center justify-center text-[#E3C285]/50 shrink-0">
                    <span className="material-symbols-outlined text-2xl">floor</span>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-[#E3C285]/20 text-[#E3C285] text-[10px] font-bold uppercase rounded-xs">
                      {deleteTargetLayout.tower}
                    </span>
                    <span className="text-[11px] font-mono text-[#E3C285] font-semibold">
                      Mã: {deleteTargetLayout.code}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white truncate">
                    {deleteTargetLayout.name}
                  </h4>
                  <div className="text-xs text-[#F9F7F2]/70">
                    {deleteTargetLayout.unitNumbers} • {deleteTargetLayout.netArea} • {deleteTargetLayout.bedrooms} PN
                  </div>
                </div>
              </div>

              <div className="p-3 bg-red-950/20 border border-red-500/20 rounded text-xs text-red-200/90 leading-relaxed">
                <span className="font-semibold block mb-0.5 text-red-300">Lưu ý quan trọng:</span>
                Mặt bằng này sẽ bị xóa vĩnh viễn khỏi danh sách quản lý và không còn xuất hiện trên mục "Mặt Bằng Căn Hộ" ngoài trang chủ.
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#111824] border-t border-[#F9F7F2]/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTargetLayout(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-[#1e2a3f] hover:bg-[#273854] text-[#F9F7F2]/80 hover:text-white text-xs font-label-caps uppercase rounded transition-colors cursor-pointer disabled:opacity-50"
              >
                Hủy Bỏ
              </button>

              <button
                type="button"
                onClick={handleConfirmDeleteLayout}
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
                    <span>Xác Nhận Xóa Ngay</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RESET DEFAULTS CONFIRMATION DIALOG */}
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
                    Khôi Phục Mặt Bằng Chuẩn
                  </h3>
                  <p className="text-xs text-[#E3C285]">
                    7 Layout gốc dự án Maison Privée (Tòa M & Tòa P)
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

            <div className="p-6 space-y-3 text-xs text-[#F9F7F2]/80 leading-relaxed">
              <p>
                Thao tác này sẽ đồng bộ và khôi phục lại 7 bộ mặt bằng chuẩn theo hồ sơ kiến trúc CapitaLand của dự án Maison Privée Ciputra Tây Hồ.
              </p>
              <p className="text-[#E3C285]">
                Các mặt bằng tùy chỉnh thêm mới sẽ được dọn dẹp và thay thế bằng bộ layout chuẩn.
              </p>
            </div>

            <div className="p-4 bg-[#111824] border-t border-[#F9F7F2]/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                disabled={isDeleting}
                className="px-4 py-2 bg-[#1e2a3f] hover:bg-[#273854] text-[#F9F7F2]/80 text-xs font-label-caps uppercase rounded transition-colors cursor-pointer disabled:opacity-50"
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
                    <span>Xác Nhận Khôi Phục</span>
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
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-pointer animate-fadeIn"
        >
          <div
            className="relative max-w-5xl max-h-[90vh] bg-[#162031] p-2 rounded border border-[#E3C285] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 text-white">
              <span className="text-sm font-serif font-bold text-[#E3C285]">
                {previewLightbox.title}
              </span>
              <button
                onClick={() => setPreviewLightbox(null)}
                className="text-[#F9F7F2]/60 hover:text-white p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-2 flex items-center justify-center max-h-[80vh] overflow-hidden">
              <img
                src={previewLightbox.url}
                alt={previewLightbox.title}
                className="w-full h-full object-contain max-h-[75vh]"
              />
            </div>
          </div>
        </div>
      )}
      {/* Google Drive Import Modal for Floor Plans */}
      {isDriveModalOpen && (
        <GoogleDriveImportModal
          isOpen={isDriveModalOpen}
          onClose={() => setIsDriveModalOpen(false)}
          title="Chọn & Nhập Mặt Bằng Từ Google Drive"
          subtitle="Nhập link Google Drive để tải ảnh bản vẽ mặt bằng kiến trúc phân giải cao, nhanh chóng và ổn định 100%."
          defaultCategory="unit"
          categories={[
            { id: 'unit', label: 'Layout Điển Hình Căn Hộ' },
            { id: 'building', label: 'Layout Tổng Tòa Nhà' },
          ]}
          allowMultiple={driveModalContext === 'bulk'}
          onImportSingle={handleImportSingleFromDrive}
          onImportMultiple={handleImportMultipleFromDrive}
        />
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
