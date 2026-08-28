import React, { useState } from 'react';
import { Project } from '../types';
import { createProject, updateProjectDoc, deleteProjectDoc, seedInitialProjectsIfEmpty } from '../firebase/services';

const PROJECT_STATUSES: ('Planning' | 'Under Construction' | 'Open For Booking' | 'Handing Over' | 'Sold Out')[] = [
  'Planning',
  'Under Construction',
  'Open For Booking',
  'Handing Over',
  'Sold Out',
];

interface ProjectsManagerProps {
  projects: Project[];
  onOpenAddModal: () => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({
  projects,
  onOpenAddModal,
  isAddModalOpen,
  setIsAddModalOpen,
}) => {
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const [deleteTargetProject, setDeleteTargetProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State for new project
  const [formData, setFormData] = useState<Omit<Project, 'id'>>({
    name: '',
    tagline: '',
    location: '',
    totalUnits: 490,
    priceRange: '15 - 45 Tỷ VNĐ',
    handoverYear: 'Quý I/2029',
    status: 'Open For Booking',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBH30ahpk97Xqx9Q4BwxFOBz4Pqgzot4q2eyHULSnsSdMcgEX7V9gF5BgprNEQcz_8Icbl_bNI7tPh8ySi__5ojJvKfUrOhCE58_LwrnhGn9ai_J8lFHSx0MsE6bhTUMLQMi3HMbQDjDy82YxcpcyAUM3grL6xST6tH2FGJL4x-hoRuH13rQ3vBxdng1kw2rULa3upvoeioHTj8e0mzH6JcIX0Y8TXr0nrvtG74SYVdZxJ4E0-gexIZbA',
    description: '',
    developer: 'CapitaLand Development & Mitsubishi Estate & Nomura Real Estate',
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.location.trim()) return;

    setLoading(true);
    try {
      await createProject(formData);
      showToast('Đã thêm dự án mới vào Firestore!');
      setIsAddModalOpen(false);
      setFormData({
        name: '',
        tagline: '',
        location: '',
        totalUnits: 100,
        priceRange: '15 - 30 Tỷ VNĐ',
        handoverYear: '2028',
        status: 'Open For Booking',
        imageUrl: '',
        description: '',
        developer: 'CapitaLand Development',
      });
    } catch (err) {
      console.error('Error creating project:', err);
      alert('Không thể tạo dự án trong Firestore.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.id) return;

    setLoading(true);
    try {
      await updateProjectDoc(editingProject.id, editingProject);
      showToast('Đã cập nhật dự án thành công!');
      setIsEditModalOpen(false);
      setEditingProject(null);
    } catch (err) {
      console.error('Error updating project:', err);
      alert('Không thể cập nhật dự án.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = (project: Project) => {
    setDeleteTargetProject(project);
  };

  const handleConfirmDeleteProject = async () => {
    if (!deleteTargetProject || !deleteTargetProject.id) return;
    setLoading(true);
    try {
      await deleteProjectDoc(deleteTargetProject.id);
      showToast(`Đã xóa dự án "${deleteTargetProject.name}" thành công!`);
      setDeleteTargetProject(null);
    } catch (err) {
      console.error('Error deleting project:', err);
      showToast('Không thể xóa dự án.');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedDefaults = async () => {
    try {
      await seedInitialProjectsIfEmpty();
      showToast('Đã đồng bộ dự án mặc định vào Firestore!');
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Open For Booking':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Under Construction':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Handing Over':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
      case 'Sold Out':
        return 'bg-red-500/20 text-red-300 border-red-500/40';
      default:
        return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#162031] border border-[#E3C285] text-[#FFFFFF] px-5 py-3 rounded shadow-2xl flex items-center gap-3 animate-fadeIn">
          <span className="material-symbols-outlined text-[#E3C285]">check_circle</span>
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 p-5 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#FFFFFF]">Quản Lý Dự Án Bất Động Sản</h2>
          <p className="text-xs text-[#F9F7F2]/60 mt-0.5">
            Quản lý danh mục dự án, tiến độ xây dựng, quỹ căn và thông tin thương mại trên Cloud Firestore
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {projects.length === 0 && (
            <button
              onClick={handleSeedDefaults}
              className="px-3.5 py-2 bg-[#162031] border border-[#E3C285]/40 text-[#E3C285] text-xs font-label-caps uppercase rounded flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">cloud_sync</span>
              <span>Khởi tạo Dự Án Mẫu</span>
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-[#E3C285] hover:bg-[#FFFFFF] text-[#162031] text-xs font-label-caps uppercase tracking-wider font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
          >
            <span className="material-symbols-outlined text-base">domain_add</span>
            <span>Thêm Dự Án Mới</span>
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 rounded-sm p-12 text-center">
          <span className="material-symbols-outlined text-[#E3C285] text-5xl mb-3">
            apartment
          </span>
          <h3 className="font-serif text-xl text-[#FFFFFF] mb-2">Chưa Có Dự Án Trong Database</h3>
          <p className="text-xs text-[#F9F7F2]/60 max-w-md mx-auto mb-6">
            Hãy thêm dự án bất động sản đầu tiên hoặc nhấn khởi tạo dữ liệu mẫu để bắt đầu quản lý.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={handleSeedDefaults}
              className="px-4 py-2.5 bg-[#162031] border border-[#E3C285] text-[#E3C285] text-xs font-label-caps uppercase rounded hover:bg-[#E3C285] hover:text-[#162031] transition-colors"
            >
              Khởi Tạo Dữ Liệu Mẫu
            </button>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 bg-[#E3C285] text-[#162031] text-xs font-label-caps uppercase font-semibold rounded hover:bg-[#FFFFFF] transition-colors"
            >
              Thêm Dự Án Mới
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-[#1e2a3f] border border-[#F9F7F2]/10 hover:border-[#E3C285]/50 rounded-sm overflow-hidden shadow-lg transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Image Banner */}
                <div className="h-48 bg-[#162031] relative overflow-hidden">
                  <img
                    src={proj.imageUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBH30ahpk97Xqx9Q4BwxFOBz4Pqgzot4q2eyHULSnsSdMcgEX7V9gF5BgprNEQcz_8Icbl_bNI7tPh8ySi__5ojJvKfUrOhCE58_LwrnhGn9ai_J8lFHSx0MsE6bhTUMLQMi3HMbQDjDy82YxcpcyAUM3grL6xST6tH2FGJL4x-hoRuH13rQ3vBxdng1kw2rULa3upvoeioHTj8e0mzH6JcIX0Y8TXr0nrvtG74SYVdZxJ4E0-gexIZbA'}
                    alt={proj.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e2a3f] via-transparent to-black/40" />

                  {/* Status Badge */}
                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-label-caps uppercase rounded border ${getStatusBadgeClass(
                        proj.status
                      )}`}
                    >
                      {proj.status}
                    </span>
                  </div>

                  {/* Developer */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="text-[10px] font-label-caps uppercase text-[#E3C285] tracking-widest block drop-shadow">
                      {proj.developer}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="font-serif text-xl text-[#FFFFFF] group-hover:text-[#E3C285] transition-colors">
                      {proj.name}
                    </h3>
                    <p className="text-xs text-[#F9F7F2]/60 line-clamp-1">{proj.tagline || proj.location}</p>
                  </div>

                  <p className="text-xs text-[#F9F7F2]/80 line-clamp-3 leading-relaxed">
                    {proj.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#F9F7F2]/10 text-xs">
                    <div className="bg-[#162031] p-2 rounded">
                      <span className="text-[10px] text-[#F9F7F2]/50 font-label-caps uppercase block">Quy Mô</span>
                      <span className="font-medium text-[#FFFFFF]">{proj.totalUnits} Căn hộ</span>
                    </div>
                    <div className="bg-[#162031] p-2 rounded">
                      <span className="text-[10px] text-[#F9F7F2]/50 font-label-caps uppercase block">Bàn Giao</span>
                      <span className="font-medium text-[#FFFFFF]">{proj.handoverYear}</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#162031] rounded flex items-center justify-between">
                    <span className="text-xs text-[#F9F7F2]/60 font-label-caps uppercase">Giá Dự Kiến:</span>
                    <span className="text-sm font-semibold text-[#E3C285]">{proj.priceRange}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 bg-[#162031] border-t border-[#F9F7F2]/10 flex items-center justify-between">
                <button
                  onClick={() => setPreviewProject(proj)}
                  className="text-xs text-[#F9F7F2]/70 hover:text-[#FFFFFF] flex items-center gap-1 font-label-caps uppercase"
                >
                  <span className="material-symbols-outlined text-sm">visibility</span>
                  <span>Xem Chi Tiết</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingProject(proj);
                      setIsEditModalOpen(true);
                    }}
                    className="p-1.5 hover:bg-[#E3C285]/20 text-[#E3C285] rounded transition-colors"
                    title="Chỉnh sửa dự án"
                  >
                    <span className="material-symbols-outlined text-base">edit</span>
                  </button>

                  <button
                    onClick={() => handleDeleteProject(proj)}
                    className="p-1.5 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                    title="Xóa dự án"
                  >
                    <span className="material-symbols-outlined text-base">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= MODAL: ADD PROJECT ================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#1e2a3f] border border-[#E3C285]/40 rounded-sm shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[#162031] p-5 border-b border-[#F9F7F2]/10 flex items-center justify-between">
              <div>
                <span className="text-[#E3C285] font-label-caps text-[10px] uppercase tracking-widest block">
                  FIRESTORE PROJECT CREATION
                </span>
                <h3 className="font-serif text-xl text-[#FFFFFF]">Thêm Dự Án Bất Động Sản Mới</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#F9F7F2]/60 hover:text-[#FFFFFF] p-1.5"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Tên dự án *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Maison Privée Ciputra"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Khẩu hiệu / Slogan ngắn
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Tuyệt Tác Căn Hộ Hạng Sang Tây Hồ"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Vị trí địa lý *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Lô IA20 KĐT Ciputra, Tây Hồ, Hà Nội"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Tổng số căn hộ
                  </label>
                  <input
                    type="number"
                    value={formData.totalUnits}
                    onChange={(e) => setFormData({ ...formData, totalUnits: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Khoảng giá
                  </label>
                  <input
                    type="text"
                    placeholder="15 - 45 Tỷ VNĐ"
                    value={formData.priceRange}
                    onChange={(e) => setFormData({ ...formData, priceRange: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Thời gian bàn giao
                  </label>
                  <input
                    type="text"
                    placeholder="Quý I/2029"
                    value={formData.handoverYear}
                    onChange={(e) => setFormData({ ...formData, handoverYear: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Chủ đầu tư / Liên doanh
                  </label>
                  <input
                    type="text"
                    placeholder="CapitaLand, Mitsubishi Estate & Nomura"
                    value={formData.developer}
                    onChange={(e) => setFormData({ ...formData, developer: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Giai đoạn thương mại
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Link ảnh phối cảnh kiến trúc (Image URL)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Mô tả chi tiết dự án
                </label>
                <textarea
                  rows={3}
                  placeholder="Nhập thông tin giới thiệu kiến trúc, tiện ích, vị trí và đối tác..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-3 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-[#162031] border border-[#F9F7F2]/20 text-[#FFFFFF] text-xs font-label-caps uppercase rounded"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#E3C285] text-[#162031] text-xs font-label-caps uppercase font-bold rounded hover:bg-[#FFFFFF] transition-colors"
                >
                  {loading ? 'Đang lưu...' : 'Thêm Vào Firestore'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT PROJECT ================= */}
      {isEditModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#1e2a3f] border border-[#E3C285]/40 rounded-sm shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[#162031] p-5 border-b border-[#F9F7F2]/10 flex items-center justify-between">
              <div>
                <span className="text-[#E3C285] font-label-caps text-[10px] uppercase tracking-widest block">
                  FIRESTORE PROJECT EDIT
                </span>
                <h3 className="font-serif text-xl text-[#FFFFFF]">Chỉnh Sửa Thông Tin Dự Án</h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-[#F9F7F2]/60 hover:text-[#FFFFFF] p-1.5"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            <form onSubmit={handleUpdateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Tên dự án *
                </label>
                <input
                  type="text"
                  required
                  value={editingProject.name}
                  onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Khẩu hiệu / Slogan ngắn
                </label>
                <input
                  type="text"
                  value={editingProject.tagline}
                  onChange={(e) => setEditingProject({ ...editingProject, tagline: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Vị trí địa lý *
                </label>
                <input
                  type="text"
                  required
                  value={editingProject.location}
                  onChange={(e) => setEditingProject({ ...editingProject, location: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Tổng số căn hộ
                  </label>
                  <input
                    type="number"
                    value={editingProject.totalUnits}
                    onChange={(e) => setEditingProject({ ...editingProject, totalUnits: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Khoảng giá
                  </label>
                  <input
                    type="text"
                    value={editingProject.priceRange}
                    onChange={(e) => setEditingProject({ ...editingProject, priceRange: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Thời gian bàn giao
                  </label>
                  <input
                    type="text"
                    value={editingProject.handoverYear}
                    onChange={(e) => setEditingProject({ ...editingProject, handoverYear: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Chủ đầu tư
                  </label>
                  <input
                    type="text"
                    value={editingProject.developer}
                    onChange={(e) => setEditingProject({ ...editingProject, developer: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Giai đoạn thương mại
                  </label>
                  <select
                    value={editingProject.status}
                    onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Link ảnh phối cảnh kiến trúc (Image URL)
                </label>
                <input
                  type="url"
                  value={editingProject.imageUrl}
                  onChange={(e) => setEditingProject({ ...editingProject, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Mô tả chi tiết dự án
                </label>
                <textarea
                  rows={3}
                  value={editingProject.description}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  className="w-full p-3 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 bg-[#162031] border border-[#F9F7F2]/20 text-[#FFFFFF] text-xs font-label-caps uppercase rounded"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#E3C285] text-[#162031] text-xs font-label-caps uppercase font-bold rounded hover:bg-[#FFFFFF] transition-colors"
                >
                  {loading ? 'Đang cập nhật...' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: PREVIEW PROJECT ================= */}
      {previewProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#1e2a3f] border border-[#E3C285]/40 rounded-sm shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[#162031] p-5 border-b border-[#F9F7F2]/10 flex items-center justify-between">
              <div>
                <span className="text-[#E3C285] font-label-caps text-[10px] uppercase tracking-widest block">
                  PROJECT SPECIFICATION
                </span>
                <h3 className="font-serif text-xl text-[#FFFFFF]">{previewProject.name}</h3>
              </div>
              <button
                onClick={() => setPreviewProject(null)}
                className="text-[#F9F7F2]/60 hover:text-[#FFFFFF] p-1.5"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="h-60 rounded overflow-hidden relative">
                <img
                  src={previewProject.imageUrl}
                  alt={previewProject.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-[#162031] rounded">
                  <span className="text-[10px] text-[#F9F7F2]/50 font-label-caps uppercase block">Quy Mô</span>
                  <span className="font-medium text-[#E3C285] text-sm">{previewProject.totalUnits} Căn</span>
                </div>
                <div className="p-3 bg-[#162031] rounded">
                  <span className="text-[10px] text-[#F9F7F2]/50 font-label-caps uppercase block">Giá Bán</span>
                  <span className="font-medium text-[#E3C285] text-sm">{previewProject.priceRange}</span>
                </div>
                <div className="p-3 bg-[#162031] rounded">
                  <span className="text-[10px] text-[#F9F7F2]/50 font-label-caps uppercase block">Bàn Giao</span>
                  <span className="font-medium text-[#FFFFFF] text-sm">{previewProject.handoverYear}</span>
                </div>
                <div className="p-3 bg-[#162031] rounded">
                  <span className="text-[10px] text-[#F9F7F2]/50 font-label-caps uppercase block">Trạng Thái</span>
                  <span className="font-medium text-emerald-300 text-sm">{previewProject.status}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-label-caps uppercase text-[#E3C285] mb-1">Vị Trí Dự Án</h4>
                <p className="text-sm text-[#FFFFFF]">{previewProject.location}</p>
              </div>

              <div>
                <h4 className="text-xs font-label-caps uppercase text-[#E3C285] mb-1">Chủ Đầu Tư & Phát Triển</h4>
                <p className="text-sm text-[#FFFFFF]">{previewProject.developer}</p>
              </div>

              <div>
                <h4 className="text-xs font-label-caps uppercase text-[#E3C285] mb-1">Giới Thiệu Tổng Quan</h4>
                <p className="text-xs text-[#F9F7F2]/80 leading-relaxed bg-[#162031] p-3 rounded">
                  {previewProject.description}
                </p>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setPreviewProject(null)}
                  className="px-5 py-2 bg-[#E3C285] text-[#162031] text-xs font-label-caps uppercase font-bold rounded cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Project Confirmation Modal */}
      {deleteTargetProject && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#162031] border border-red-500/60 max-w-lg w-full rounded shadow-2xl overflow-hidden animate-scaleUp">
            <div className="p-5 bg-red-950/40 border-b border-red-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                  <span className="material-symbols-outlined text-xl">delete_forever</span>
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white font-bold">
                    Xác Nhận Xóa Dự Án
                  </h3>
                  <p className="text-xs text-red-300/80">
                    Xóa dự án khỏi cơ sở dữ liệu Firestore
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !loading && setDeleteTargetProject(null)}
                disabled={loading}
                className="text-[#F9F7F2]/60 hover:text-white cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="p-3 bg-[#0e1624] border border-[#E3C285]/20 rounded">
                <h4 className="text-sm font-bold text-white mb-1">{deleteTargetProject.name}</h4>
                <p className="text-xs text-[#F9F7F2]/70">{deleteTargetProject.location}</p>
              </div>
              <p className="text-xs text-red-200/90 leading-relaxed">
                Bạn có chắc chắn muốn xóa dự án này? Thao tác này không thể hoàn tác.
              </p>
            </div>

            <div className="p-4 bg-[#111824] border-t border-[#F9F7F2]/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTargetProject(null)}
                disabled={loading}
                className="px-4 py-2 bg-[#1e2a3f] hover:bg-[#273854] text-[#F9F7F2]/80 hover:text-white text-xs font-label-caps uppercase rounded cursor-pointer disabled:opacity-50"
              >
                Hủy Bỏ
              </button>

              <button
                type="button"
                onClick={handleConfirmDeleteProject}
                disabled={loading}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-label-caps uppercase font-bold rounded shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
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
    </div>
  );
};
