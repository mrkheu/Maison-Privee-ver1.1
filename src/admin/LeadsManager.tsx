import React, { useState, useMemo } from 'react';
import { Lead, LeadStatus, Project } from '../types';
import { updateLeadStatus, updateLeadDetails, deleteLeadDoc, createLead } from '../firebase/services';

const ALL_STATUSES: { key: LeadStatus; label: string; badgeClass: string }[] = [
  { key: 'New', label: 'Mới nhận (New)', badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
  { key: 'Contacted', label: 'Đã liên hệ (Contacted)', badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  { key: 'Consulting', label: 'Đang tư vấn (Consulting)', badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' },
  { key: 'Appointment', label: 'Hẹn tư vấn (Appointment)', badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
  { key: 'Site Visit', label: 'Xem nhà mẫu (Site Visit)', badgeClass: 'bg-pink-500/20 text-pink-300 border-pink-500/40' },
  { key: 'Negotiating', label: 'Đàm phán/Cọc (Negotiating)', badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-500/40' },
  { key: 'Won', label: 'Thành công (Won)', badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
  { key: 'Lost', label: 'Đã hủy (Lost)', badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-500/40' },
];

interface LeadsManagerProps {
  leads: Lead[];
  projects: Project[];
  initialFilterStatus?: LeadStatus;
}

export const LeadsManager: React.FC<LeadsManagerProps> = ({
  leads,
  projects,
  initialFilterStatus,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>(initialFilterStatus || 'ALL');
  const [selectedProject, setSelectedProject] = useState<string>('ALL');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteTargetLead, setDeleteTargetLead] = useState<Lead | null>(null);
  const [isDeletingLead, setIsDeletingLead] = useState(false);
  const [editingNotes, setEditingNotes] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Lead Form State
  const [newLeadData, setNewLeadData] = useState<Omit<Lead, 'id'>>({
    fullName: '',
    phone: '',
    email: '',
    project: 'Maison Privée Ciputra',
    budget: '15 - 25 Tỷ VNĐ',
    message: '',
    status: 'New',
    createdAt: new Date().toISOString(),
    notes: '',
    source: 'Tạo thủ công bởi Admin',
  });
  const [isCreatingLead, setIsCreatingLead] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filtered leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      // Search term
      const matchesSearch =
        !searchTerm.trim() ||
        lead.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.budget.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.message.toLowerCase().includes(searchTerm.toLowerCase());

      // Status filter
      const matchesStatus = selectedStatus === 'ALL' || lead.status === selectedStatus;

      // Project filter
      const matchesProj = selectedProject === 'ALL' || lead.project.toLowerCase().includes(selectedProject.toLowerCase());

      return matchesSearch && matchesStatus && matchesProj;
    });
  }, [leads, searchTerm, selectedStatus, selectedProject]);

  // Quick inline status change
  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    try {
      await updateLeadStatus(leadId, newStatus);
      showToast(`Đã cập nhật trạng thái: ${newStatus}`);
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead({ ...selectedLead, status: newStatus });
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Không thể cập nhật trạng thái Firestore.');
    }
  };

  // Save internal notes
  const handleSaveNotes = async () => {
    if (!selectedLead || !selectedLead.id) return;
    setIsSavingNote(true);
    try {
      await updateLeadDetails(selectedLead.id, { notes: editingNotes });
      setSelectedLead({ ...selectedLead, notes: editingNotes });
      showToast('Đã lưu ghi chú nội bộ!');
    } catch (err) {
      console.error('Error saving notes:', err);
      alert('Không thể lưu ghi chú.');
    } finally {
      setIsSavingNote(false);
    }
  };

  // Delete lead
  const handleDeleteLead = (lead: Lead) => {
    setDeleteTargetLead(lead);
  };

  const handleConfirmDeleteLead = async () => {
    if (!deleteTargetLead || !deleteTargetLead.id) return;
    setIsDeletingLead(true);
    try {
      await deleteLeadDoc(deleteTargetLead.id);
      showToast(`Đã xóa khách hàng "${deleteTargetLead.fullName}" thành công!`);
      if (selectedLead?.id === deleteTargetLead.id) {
        setIsDetailModalOpen(false);
        setSelectedLead(null);
      }
      setDeleteTargetLead(null);
    } catch (err) {
      console.error('Error deleting lead:', err);
      showToast('Lỗi xóa khách hàng từ Firestore.');
    } finally {
      setIsDeletingLead(false);
    }
  };

  // Create manual lead
  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadData.fullName.trim() || !newLeadData.phone.trim()) return;

    setIsCreatingLead(true);
    try {
      await createLead({
        ...newLeadData,
        createdAt: new Date().toISOString(),
      });
      showToast('Thêm khách hàng thành công!');
      setIsAddModalOpen(false);
      setNewLeadData({
        fullName: '',
        phone: '',
        email: '',
        project: 'Maison Privée Ciputra',
        budget: '15 - 25 Tỷ VNĐ',
        message: '',
        status: 'New',
        createdAt: new Date().toISOString(),
        notes: '',
        source: 'Tạo thủ công bởi Admin',
      });
    } catch (err) {
      console.error('Error creating lead:', err);
      alert('Lỗi thêm khách hàng vào Firestore.');
    } finally {
      setIsCreatingLead(false);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredLeads.length === 0) {
      alert('Không có dữ liệu để xuất file.');
      return;
    }

    const headers = ['Họ Tên', 'Số Điện Thoại', 'Email', 'Dự Án', 'Ngân Sách', 'Nội Dung', 'Trạng Thái', 'Thời Gian Gửi', 'Ghi Chú'];
    const rows = filteredLeads.map((l) => [
      `"${l.fullName.replace(/"/g, '""')}"`,
      `"${l.phone}"`,
      `"${l.email}"`,
      `"${l.project.replace(/"/g, '""')}"`,
      `"${l.budget.replace(/"/g, '""')}"`,
      `"${l.message.replace(/"/g, '""')}"`,
      `"${l.status}"`,
      `"${new Date(l.createdAt).toLocaleString('vi-VN')}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Leads_MaisonPrivee_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Đã tải xuống file CSV thành công!');
  };

  const getStatusBadge = (status: LeadStatus) => {
    const s = ALL_STATUSES.find((item) => item.key === status);
    return s ? s.badgeClass : 'bg-slate-500/20 text-slate-300 border-slate-500/40';
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#162031] border border-[#E3C285] text-[#FFFFFF] px-5 py-3 rounded shadow-2xl flex items-center gap-3 animate-fadeIn">
          <span className="material-symbols-outlined text-[#E3C285]">check_circle</span>
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Header Controls Bar */}
      <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 p-5 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#FFFFFF]">Quản Lý Khách Hàng (Leads CRM)</h2>
          <p className="text-xs text-[#F9F7F2]/60 mt-0.5">
            Tổng cộng {leads.length} khách hàng • Đang hiển thị {filteredLeads.length} kết quả
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-[#162031] border border-[#F9F7F2]/20 hover:border-[#E3C285] text-[#FFFFFF] text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">download</span>
            <span>Xuất Excel/CSV</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-[#E3C285] hover:bg-[#FFFFFF] text-[#162031] text-xs font-label-caps uppercase tracking-wider font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
          >
            <span className="material-symbols-outlined text-base">person_add</span>
            <span>Thêm Khách Hàng Mới</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 p-4 rounded-sm space-y-4">
        {/* Search row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <input
              type="text"
              placeholder="Tìm kiếm theo Tên, Số điện thoại, Email, Dự án, Ngân sách, Nội dung..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none placeholder-[#F9F7F2]/40"
            />
            <span className="material-symbols-outlined absolute left-3 top-2 text-[#F9F7F2]/40 text-lg">
              search
            </span>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2 text-[#F9F7F2]/40 hover:text-[#FFFFFF] text-xs"
              >
                ✕
              </button>
            )}
          </div>

          <div>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none cursor-pointer"
            >
              <option value="ALL">Tất cả dự án quan tâm</option>
              <option value="Maison Privée">Maison Privée Ciputra</option>
              <option value="Heritage West Lake">Heritage West Lake</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          <button
            onClick={() => setSelectedStatus('ALL')}
            className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded whitespace-nowrap transition-colors cursor-pointer ${
              selectedStatus === 'ALL'
                ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                : 'bg-[#162031] text-[#F9F7F2]/70 hover:bg-[#162031]/80 hover:text-[#FFFFFF]'
            }`}
          >
            Tất Cả ({leads.length})
          </button>

          {ALL_STATUSES.map((st) => {
            const count = leads.filter((l) => l.status === st.key).length;
            const isSelected = selectedStatus === st.key;
            return (
              <button
                key={st.key}
                onClick={() => setSelectedStatus(st.key)}
                className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                    : 'bg-[#162031] text-[#F9F7F2]/70 hover:bg-[#162031]/80 hover:text-[#FFFFFF]'
                }`}
              >
                <span>{st.label.split(' ')[0]}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? 'bg-[#162031] text-[#E3C285]' : 'bg-[#F9F7F2]/10'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Leads Table (Desktop) / Cards (Mobile) */}
      <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 rounded-sm overflow-hidden shadow-lg">
        {filteredLeads.length === 0 ? (
          <div className="text-center py-16 px-4">
            <span className="material-symbols-outlined text-[#F9F7F2]/30 text-5xl mb-2">
              person_search
            </span>
            <p className="text-sm font-medium text-[#FFFFFF]">Không tìm thấy khách hàng nào</p>
            <p className="text-xs text-[#F9F7F2]/50 mt-1 max-w-sm mx-auto">
              Không có dữ liệu phù hợp với bộ lọc hiện tại. Hãy thử thay đổi từ khóa hoặc bộ lọc trạng thái.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus('ALL');
                setSelectedProject('ALL');
              }}
              className="mt-4 px-4 py-2 bg-[#162031] border border-[#E3C285] text-[#E3C285] text-xs font-label-caps uppercase rounded hover:bg-[#E3C285] hover:text-[#162031] transition-colors"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs text-[#F9F7F2]/80">
                <thead className="bg-[#162031] text-[#E3C285] font-label-caps uppercase text-[11px] tracking-wider border-b border-[#F9F7F2]/10">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Khách Hàng</th>
                    <th className="py-3.5 px-4 font-semibold">Liên Hệ</th>
                    <th className="py-3.5 px-4 font-semibold">Dự Án / Ngân Sách</th>
                    <th className="py-3.5 px-4 font-semibold">Nhu Cầu / Ghi Chú</th>
                    <th className="py-3.5 px-4 font-semibold">Trạng Thái</th>
                    <th className="py-3.5 px-4 font-semibold">Ngày Tạo</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F9F7F2]/10">
                  {filteredLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-[#162031]/60 transition-colors group cursor-pointer"
                      onClick={() => {
                        setSelectedLead(lead);
                        setEditingNotes(lead.notes || '');
                        setIsDetailModalOpen(true);
                      }}
                    >
                      {/* Name */}
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#FFFFFF] text-sm group-hover:text-[#E3C285] transition-colors">
                          {lead.fullName}
                        </div>
                        {lead.source && (
                          <div className="text-[10px] text-[#F9F7F2]/40 font-mono mt-0.5">
                            {lead.source}
                          </div>
                        )}
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4">
                        <a
                          href={`tel:${lead.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-mono text-[#E3C285] hover:underline block font-semibold"
                        >
                          {lead.phone}
                        </a>
                        {lead.email && (
                          <span className="text-[11px] text-[#F9F7F2]/60 truncate block max-w-[150px]">
                            {lead.email}
                          </span>
                        )}
                      </td>

                      {/* Project & Budget */}
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#FFFFFF] line-clamp-1">{lead.project}</div>
                        <div className="text-[11px] text-[#E3C285]/90 mt-0.5">{lead.budget}</div>
                      </td>

                      {/* Message preview */}
                      <td className="py-3.5 px-4 max-w-[240px]">
                        <div className="line-clamp-2 text-[#F9F7F2]/70 text-[11px]">
                          {lead.message || '—'}
                        </div>
                        {lead.notes && (
                          <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-300">
                            <span className="material-symbols-outlined text-xs">sticky_note_2</span>
                            <span className="truncate">{lead.notes}</span>
                          </div>
                        )}
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id!, e.target.value as LeadStatus)}
                          className={`px-2.5 py-1 text-[11px] font-label-caps uppercase rounded-sm border outline-none cursor-pointer bg-[#162031] font-semibold ${getStatusBadge(
                            lead.status
                          )}`}
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st.key} value={st.key} className="bg-[#162031] text-[#FFFFFF]">
                              {st.key} - {st.label.split(' ')[0]}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Created At */}
                      <td className="py-3.5 px-4 text-[#F9F7F2]/50 text-[11px] whitespace-nowrap">
                        {new Date(lead.createdAt).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedLead(lead);
                              setEditingNotes(lead.notes || '');
                              setIsDetailModalOpen(true);
                            }}
                            title="Xem chi tiết"
                            className="p-1.5 hover:bg-[#E3C285]/20 text-[#E3C285] rounded transition-colors"
                          >
                            <span className="material-symbols-outlined text-base">visibility</span>
                          </button>

                          <a
                            href={`tel:${lead.phone}`}
                            title="Gọi điện"
                            className="p-1.5 hover:bg-emerald-500/20 text-emerald-400 rounded transition-colors"
                          >
                            <span className="material-symbols-outlined text-base">call</span>
                          </a>

                          <button
                            onClick={() => handleDeleteLead(lead)}
                            title="Xóa khách"
                            className="p-1.5 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                          >
                            <span className="material-symbols-outlined text-base">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[#F9F7F2]/10">
              {filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-4 space-y-3 hover:bg-[#162031]/40 transition-colors"
                  onClick={() => {
                    setSelectedLead(lead);
                    setEditingNotes(lead.notes || '');
                    setIsDetailModalOpen(true);
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-[#FFFFFF]">{lead.fullName}</h4>
                      <a
                        href={`tel:${lead.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-mono text-[#E3C285] font-semibold block"
                      >
                        {lead.phone}
                      </a>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-label-caps uppercase rounded border ${getStatusBadge(
                        lead.status
                      )}`}
                    >
                      {lead.status}
                    </span>
                  </div>

                  <div className="text-xs text-[#F9F7F2]/70 space-y-1">
                    <p>
                      <strong className="text-[#F9F7F2]/90">Dự án:</strong> {lead.project}
                    </p>
                    <p>
                      <strong className="text-[#F9F7F2]/90">Ngân sách:</strong> {lead.budget}
                    </p>
                    {lead.message && (
                      <p className="line-clamp-2 text-[#F9F7F2]/60 italic">
                        "{lead.message}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F9F7F2]/10 text-[11px]">
                    <span className="text-[#F9F7F2]/40">
                      {new Date(lead.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={`tel:${lead.phone}`}
                        className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 rounded text-xs flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-xs">call</span>
                        <span>Gọi</span>
                      </a>
                      <button
                        onClick={() => {
                          setSelectedLead(lead);
                          setEditingNotes(lead.notes || '');
                          setIsDetailModalOpen(true);
                        }}
                        className="px-2.5 py-1 bg-[#E3C285]/20 text-[#E3C285] rounded text-xs"
                      >
                        Chi Tiết
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ================= MODAL: LEAD DETAIL & EDIT ================= */}
      {isDetailModalOpen && selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#1e2a3f] border border-[#E3C285]/40 rounded-sm shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="bg-[#162031] p-5 border-b border-[#F9F7F2]/10 flex items-center justify-between">
              <div>
                <span className="text-[#E3C285] font-label-caps text-[10px] uppercase tracking-widest block">
                  HỒ SƠ KHÁCH HÀNG CRM
                </span>
                <h3 className="font-serif text-xl text-[#FFFFFF]">{selectedLead.fullName}</h3>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-[#F9F7F2]/60 hover:text-[#FFFFFF] p-1.5"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              {/* Quick Contact Box */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-[#162031] border border-[#F9F7F2]/10 rounded">
                  <span className="text-[10px] font-label-caps uppercase text-[#F9F7F2]/50 block">Điện Thoại</span>
                  <a href={`tel:${selectedLead.phone}`} className="font-mono text-sm font-bold text-[#E3C285] hover:underline flex items-center gap-1 mt-0.5">
                    <span className="material-symbols-outlined text-sm">call</span>
                    {selectedLead.phone}
                  </a>
                </div>

                <div className="p-3 bg-[#162031] border border-[#F9F7F2]/10 rounded">
                  <span className="text-[10px] font-label-caps uppercase text-[#F9F7F2]/50 block">Email</span>
                  <a href={`mailto:${selectedLead.email}`} className="text-xs text-[#FFFFFF] hover:underline truncate block mt-0.5">
                    {selectedLead.email || 'Chưa cung cấp'}
                  </a>
                </div>

                <div className="p-3 bg-[#162031] border border-[#F9F7F2]/10 rounded">
                  <span className="text-[10px] font-label-caps uppercase text-[#F9F7F2]/50 block">Thời Gian Gửi</span>
                  <span className="text-xs text-[#F9F7F2]/80 block mt-0.5">
                    {new Date(selectedLead.createdAt).toLocaleString('vi-VN')}
                  </span>
                </div>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-2 tracking-wider">
                  Cập Nhật Trạng Thái Quy Trình (Pipeline Status)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ALL_STATUSES.map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => handleStatusChange(selectedLead.id!, st.key)}
                      className={`p-2 rounded text-xs font-label-caps uppercase border transition-all text-center cursor-pointer ${
                        selectedLead.status === st.key
                          ? 'bg-[#E3C285] text-[#162031] font-bold border-[#E3C285]'
                          : 'bg-[#162031] text-[#F9F7F2]/70 border-[#F9F7F2]/10 hover:border-[#E3C285]/40'
                      }`}
                    >
                      {st.key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lead Details */}
              <div className="space-y-3 bg-[#162031] p-4 rounded border border-[#F9F7F2]/10">
                <div>
                  <span className="text-[10px] font-label-caps uppercase text-[#F9F7F2]/50 block">Dự án quan tâm</span>
                  <p className="text-sm font-medium text-[#FFFFFF]">{selectedLead.project}</p>
                </div>

                <div>
                  <span className="text-[10px] font-label-caps uppercase text-[#F9F7F2]/50 block">Mức ngân sách dự kiến</span>
                  <p className="text-sm text-[#E3C285]">{selectedLead.budget}</p>
                </div>

                <div>
                  <span className="text-[10px] font-label-caps uppercase text-[#F9F7F2]/50 block">Nội dung yêu cầu / Lịch hẹn</span>
                  <p className="text-xs text-[#F9F7F2]/90 leading-relaxed bg-[#1e2a3f] p-3 rounded mt-1 whitespace-pre-wrap">
                    {selectedLead.message || 'Không có nội dung bổ sung.'}
                  </p>
                </div>
              </div>

              {/* Internal Staff Notes */}
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-2 tracking-wider">
                  Ghi Chú Nội Bộ (Chỉ Quản Trị Viên Nhìn Thấy)
                </label>
                <textarea
                  rows={3}
                  value={editingNotes}
                  onChange={(e) => setEditingNotes(e.target.value)}
                  placeholder="Nhập ghi chú chăm sóc khách hàng: đã gọi trao đổi căn 3PN tầng cao, hẹn xem nhà mẫu sáng thứ Bảy, chuẩn bị tài liệu phong thủy..."
                  className="w-full p-3 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none placeholder-[#F9F7F2]/30"
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleSaveNotes}
                    disabled={isSavingNote}
                    className="px-4 py-2 bg-[#E3C285] text-[#162031] text-xs font-label-caps uppercase font-bold rounded hover:bg-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    {isSavingNote ? 'Đang lưu...' : 'Lưu Ghi Chú'}
                  </button>
                </div>
              </div>

              {/* Delete Button */}
              <div className="pt-4 border-t border-[#F9F7F2]/10 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => handleDeleteLead(selectedLead)}
                  className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 font-label-caps uppercase"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                  <span>Xóa Khách Hàng Này</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="px-4 py-2 bg-[#162031] border border-[#F9F7F2]/20 text-[#FFFFFF] text-xs font-label-caps uppercase rounded hover:bg-[#F9F7F2]/10"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD NEW LEAD MANUAL ================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162031]/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#1e2a3f] border border-[#E3C285]/40 rounded-sm shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[#162031] p-5 border-b border-[#F9F7F2]/10 flex items-center justify-between">
              <div>
                <span className="text-[#E3C285] font-label-caps text-[10px] uppercase tracking-widest block">
                  CRM MANUAL ENTRY
                </span>
                <h3 className="font-serif text-xl text-[#FFFFFF]">Thêm Khách Hàng Tiềm Năng Mới</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#F9F7F2]/60 hover:text-[#FFFFFF] p-1.5"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Họ và tên khách hàng *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={newLeadData.fullName}
                  onChange={(e) => setNewLeadData({ ...newLeadData, fullName: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0912 xxx xxx"
                    value={newLeadData.phone}
                    onChange={(e) => setNewLeadData({ ...newLeadData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="client@example.com"
                    value={newLeadData.email}
                    onChange={(e) => setNewLeadData({ ...newLeadData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Dự án quan tâm
                  </label>
                  <select
                    value={newLeadData.project}
                    onChange={(e) => setNewLeadData({ ...newLeadData, project: e.target.value })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  >
                    <option value="Maison Privée Ciputra">Maison Privée Ciputra</option>
                    <option value="Heritage West Lake">Heritage West Lake</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                    Trạng thái khởi tạo
                  </label>
                  <select
                    value={newLeadData.status}
                    onChange={(e) => setNewLeadData({ ...newLeadData, status: e.target.value as LeadStatus })}
                    className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st.key} value={st.key}>
                        {st.key} ({st.label.split(' ')[0]})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Mức ngân sách
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: 18 - 25 Tỷ VNĐ hoặc Căn Duplex"
                  value={newLeadData.budget}
                  onChange={(e) => setNewLeadData({ ...newLeadData, budget: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-label-caps uppercase text-[#E3C285] mb-1">
                  Nội dung trao đổi ban đầu
                </label>
                <textarea
                  rows={2}
                  placeholder="Khách gọi hotline hỏi căn 3PN view sông Hồng..."
                  value={newLeadData.message}
                  onChange={(e) => setNewLeadData({ ...newLeadData, message: e.target.value })}
                  className="w-full px-3 py-2 bg-[#162031] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-xs text-[#FFFFFF] rounded outline-none"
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
                  disabled={isCreatingLead}
                  className="px-5 py-2 bg-[#E3C285] text-[#162031] text-xs font-label-caps uppercase font-bold rounded hover:bg-[#FFFFFF] transition-colors"
                >
                  {isCreatingLead ? 'Đang lưu...' : 'Lưu Vào Firestore'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Lead Confirmation Modal */}
      {deleteTargetLead && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#162031] border border-red-500/60 max-w-lg w-full rounded shadow-2xl overflow-hidden animate-scaleUp">
            <div className="p-5 bg-red-950/40 border-b border-red-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                  <span className="material-symbols-outlined text-xl">delete_forever</span>
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white font-bold">
                    Xác Nhận Xóa Khách Hàng
                  </h3>
                  <p className="text-xs text-red-300/80">
                    Xóa hồ sơ liên hệ khỏi CRM & Firestore
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isDeletingLead && setDeleteTargetLead(null)}
                disabled={isDeletingLead}
                className="text-[#F9F7F2]/60 hover:text-white cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="p-3.5 bg-[#0e1624] border border-[#E3C285]/20 rounded">
                <h4 className="text-sm font-bold text-white mb-0.5">{deleteTargetLead.fullName}</h4>
                <div className="text-xs text-[#E3C285] font-mono">{deleteTargetLead.phone}</div>
                {deleteTargetLead.email && (
                  <div className="text-xs text-[#F9F7F2]/60 mt-0.5">{deleteTargetLead.email}</div>
                )}
              </div>
              <p className="text-xs text-red-200/90 leading-relaxed">
                Bạn có chắc chắn muốn xóa khách hàng này? Thao tác này sẽ xóa vĩnh viễn thông tin liên hệ và ghi chú.
              </p>
            </div>

            <div className="p-4 bg-[#111824] border-t border-[#F9F7F2]/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTargetLead(null)}
                disabled={isDeletingLead}
                className="px-4 py-2 bg-[#1e2a3f] hover:bg-[#273854] text-[#F9F7F2]/80 hover:text-white text-xs font-label-caps uppercase rounded cursor-pointer disabled:opacity-50"
              >
                Hủy Bỏ
              </button>

              <button
                type="button"
                onClick={handleConfirmDeleteLead}
                disabled={isDeletingLead}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-label-caps uppercase font-bold rounded shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeletingLead ? (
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
