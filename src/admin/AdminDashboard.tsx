import React from 'react';
import { Lead, LeadStatus, Project } from '../types';

interface AdminDashboardProps {
  leads: Lead[];
  projects: Project[];
  progressCount?: number;
  layoutsCount?: number;
  amenitiesCount?: number;
  onNavigateToLeads: (filterStatus?: LeadStatus) => void;
  onNavigateToProjects: () => void;
  onNavigateToProgress?: () => void;
  onNavigateToLayouts?: () => void;
  onNavigateToAmenities?: () => void;
  onOpenAddProjectModal: () => void;
  onOpenAddLeadModal: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  leads,
  projects,
  progressCount = 3,
  layoutsCount = 7,
  amenitiesCount = 8,
  onNavigateToLeads,
  onNavigateToProjects,
  onNavigateToProgress,
  onNavigateToLayouts,
  onNavigateToAmenities,
  onOpenAddProjectModal,
  onOpenAddLeadModal,
}) => {
  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === 'New').length;
  const activeLeads = leads.filter(
    (l) => ['Contacted', 'Consulting', 'Appointment', 'Site Visit', 'Negotiating'].includes(l.status)
  ).length;
  const wonLeads = leads.filter((l) => l.status === 'Won').length;
  const lostLeads = leads.filter((l) => l.status === 'Lost').length;
  const appointmentLeads = leads.filter((l) => l.status === 'Appointment' || l.status === 'Site Visit');

  const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;

  // Status mapping
  const statusStats: { status: LeadStatus; label: string; count: number; color: string; bg: string }[] = [
    { status: 'New', label: 'Mới nhận', count: newLeads, color: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/30' },
    { status: 'Contacted', label: 'Đã liên hệ', count: leads.filter((l) => l.status === 'Contacted').length, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
    { status: 'Consulting', label: 'Đang tư vấn', count: leads.filter((l) => l.status === 'Consulting').length, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/30' },
    { status: 'Appointment', label: 'Hẹn tư vấn', count: leads.filter((l) => l.status === 'Appointment').length, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30' },
    { status: 'Site Visit', label: 'Xem nhà mẫu', count: leads.filter((l) => l.status === 'Site Visit').length, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/30' },
    { status: 'Negotiating', label: 'Đàm phán/Cọc', count: leads.filter((l) => l.status === 'Negotiating').length, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30' },
    { status: 'Won', label: 'Thành công (Won)', count: wonLeads, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
    { status: 'Lost', label: 'Đã hủy (Lost)', count: lostLeads, color: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/30' },
  ];

  // Recent leads (top 5)
  const recentLeads = [...leads].slice(0, 6);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner with Quick Actions */}
      <div className="bg-gradient-to-r from-[#162031] via-[#1e2a3f] to-[#162031] p-6 sm:p-8 border border-[#E3C285]/30 shadow-xl rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-[#E3C285] font-label-caps text-xs uppercase tracking-widest block mb-1">
            EXECUTIVE DASHBOARD • FIRESTORE REALTIME
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#FFFFFF]">
            Tổng Quan Hoạt Động Bất Động Sản
          </h2>
          <p className="text-sm text-[#F9F7F2]/70 mt-1 max-w-2xl">
            Theo dõi dòng khách hàng VIP, tỷ lệ chuyển đổi chốt căn và quản lý các dự án đang phát triển trực tiếp trên Cloud Firestore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onNavigateToAmenities && (
            <button
              onClick={onNavigateToAmenities}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-700 hover:to-teal-700 text-white font-label-caps text-xs uppercase tracking-wider font-semibold transition-all rounded-sm flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-emerald-500/20"
            >
              <span className="material-symbols-outlined text-base">hotel_class</span>
              <span>Đặc Quyền Thượng Lưu ({amenitiesCount})</span>
            </button>
          )}

          {onNavigateToLayouts && (
            <button
              onClick={onNavigateToLayouts}
              className="px-4 py-2.5 bg-gradient-to-r from-blue-700/90 to-indigo-800 hover:from-blue-600 hover:to-indigo-700 text-white font-label-caps text-xs uppercase tracking-wider font-semibold transition-all rounded-sm flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-500/20"
            >
              <span className="material-symbols-outlined text-base">floor</span>
              <span>Quản Lý Layout & Thay Ảnh ({layoutsCount})</span>
            </button>
          )}

          {onNavigateToProgress && (
            <button
              onClick={onNavigateToProgress}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-600/90 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-label-caps text-xs uppercase tracking-wider font-semibold transition-all rounded-sm flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-amber-500/20"
            >
              <span className="material-symbols-outlined text-base">add_photo_alternate</span>
              <span>Ảnh Tiến Độ ({progressCount})</span>
            </button>
          )}

          <button
            onClick={onOpenAddLeadModal}
            className="px-4 py-2.5 bg-[#E3C285] text-[#162031] font-label-caps text-xs uppercase tracking-wider font-semibold hover:bg-[#FFFFFF] transition-colors rounded-sm flex items-center gap-2 cursor-pointer shadow-md"
          >
            <span className="material-symbols-outlined text-base">person_add</span>
            <span>Thêm Khách Hàng</span>
          </button>

          <button
            onClick={onOpenAddProjectModal}
            className="px-4 py-2.5 bg-[#162031] border border-[#E3C285]/50 text-[#E3C285] font-label-caps text-xs uppercase tracking-wider hover:bg-[#E3C285]/10 transition-colors rounded-sm flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">domain_add</span>
            <span>Thêm Dự Án</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Leads */}
        <div
          onClick={() => onNavigateToLeads()}
          className="bg-[#1e2a3f] border border-[#F9F7F2]/10 hover:border-[#E3C285]/60 p-5 rounded-sm shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-label-caps uppercase text-[#F9F7F2]/60 tracking-wider">
              Tổng Khách Tiềm Năng
            </span>
            <div className="w-9 h-9 rounded-full bg-[#E3C285]/10 border border-[#E3C285]/30 flex items-center justify-center text-[#E3C285] group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-xl">group</span>
            </div>
          </div>
          <div className="text-3xl font-serif text-[#FFFFFF] font-bold">
            {totalLeads}
          </div>
          <div className="flex items-center justify-between text-xs text-[#F9F7F2]/60 mt-3 pt-3 border-t border-[#F9F7F2]/10">
            <span>Tất cả nguồn</span>
            <span className="text-[#E3C285] group-hover:underline flex items-center gap-0.5">
              Xem danh sách <span className="material-symbols-outlined text-xs">arrow_forward</span>
            </span>
          </div>
        </div>

        {/* New Unhandled Leads */}
        <div
          onClick={() => onNavigateToLeads('New')}
          className="bg-[#1e2a3f] border border-[#F9F7F2]/10 hover:border-sky-400/60 p-5 rounded-sm shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-label-caps uppercase text-[#F9F7F2]/60 tracking-wider">
              Leads Mới Cần Liên Hệ
            </span>
            <div className="w-9 h-9 rounded-full bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-xl">mark_email_unread</span>
            </div>
          </div>
          <div className="text-3xl font-serif text-sky-400 font-bold">
            {newLeads}
          </div>
          <div className="flex items-center justify-between text-xs text-[#F9F7F2]/60 mt-3 pt-3 border-t border-[#F9F7F2]/10">
            <span>Chưa xử lý</span>
            <span className="text-sky-400 group-hover:underline flex items-center gap-0.5">
              Ưu tiên xử lý <span className="material-symbols-outlined text-xs">arrow_forward</span>
            </span>
          </div>
        </div>

        {/* In Progress */}
        <div
          onClick={() => onNavigateToLeads('Appointment')}
          className="bg-[#1e2a3f] border border-[#F9F7F2]/10 hover:border-indigo-400/60 p-5 rounded-sm shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-label-caps uppercase text-[#F9F7F2]/60 tracking-wider">
              Đang Chăm Sóc / Đặt Lịch
            </span>
            <div className="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-xl">event_available</span>
            </div>
          </div>
          <div className="text-3xl font-serif text-indigo-400 font-bold">
            {activeLeads}
          </div>
          <div className="flex items-center justify-between text-xs text-[#F9F7F2]/60 mt-3 pt-3 border-t border-[#F9F7F2]/10">
            <span>{appointmentLeads.length} lịch xem nhà mẫu</span>
            <span className="text-indigo-400 group-hover:underline flex items-center gap-0.5">
              Chi tiết <span className="material-symbols-outlined text-xs">arrow_forward</span>
            </span>
          </div>
        </div>

        {/* Won / Closed */}
        <div
          onClick={() => onNavigateToLeads('Won')}
          className="bg-[#1e2a3f] border border-[#F9F7F2]/10 hover:border-emerald-400/60 p-5 rounded-sm shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-label-caps uppercase text-[#F9F7F2]/60 tracking-wider">
              Chốt Thành Công (Won)
            </span>
            <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-xl">verified</span>
            </div>
          </div>
          <div className="text-3xl font-serif text-emerald-400 font-bold flex items-baseline gap-2">
            <span>{wonLeads}</span>
            <span className="text-sm font-sans font-normal text-[#F9F7F2]/70">({conversionRate}% Tỷ lệ)</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#F9F7F2]/60 mt-3 pt-3 border-t border-[#F9F7F2]/10">
            <span>Hợp đồng giao dịch</span>
            <span className="text-emerald-400 group-hover:underline flex items-center gap-0.5">
              Xem khách <span className="material-symbols-outlined text-xs">arrow_forward</span>
            </span>
          </div>
        </div>
      </div>

      {/* Pipeline Status Breakdown */}
      <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 p-6 sm:p-8 rounded-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-serif text-lg sm:text-xl text-[#FFFFFF]">
              Phân Bổ Phễu Khách Hàng (Pipeline Status)
            </h3>
            <p className="text-xs text-[#F9F7F2]/60">Nhấp vào từng trạng thái để lọc nhanh danh sách</p>
          </div>
          <span className="text-xs text-[#E3C285] font-mono">8 Trạng Thái Chuẩn</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {statusStats.map((st) => (
            <button
              key={st.status}
              onClick={() => onNavigateToLeads(st.status)}
              className={`p-3.5 border rounded-sm text-left transition-all hover:scale-105 cursor-pointer ${st.bg}`}
            >
              <div className="text-[11px] font-label-caps uppercase text-[#F9F7F2]/70 truncate mb-1">
                {st.label}
              </div>
              <div className={`text-xl font-bold font-serif ${st.color}`}>
                {st.count}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Dual Column: Recent Leads Feed & Managed Projects Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Inquiries (2 cols) */}
        <div className="lg:col-span-2 bg-[#1e2a3f] border border-[#F9F7F2]/10 p-6 rounded-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-serif text-lg text-[#FFFFFF] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E3C285]">schedule</span>
              <span>Yêu Cầu Mới Nhất</span>
            </h3>
            <button
              onClick={() => onNavigateToLeads()}
              className="text-xs text-[#E3C285] hover:underline font-label-caps uppercase"
            >
              Xem tất cả ({totalLeads})
            </button>
          </div>

          {recentLeads.length === 0 ? (
            <div className="text-center py-10 text-[#F9F7F2]/50 text-sm">
              Chưa có khách hàng nào gửi thông tin. Các yêu cầu từ trang chủ sẽ xuất hiện tại đây ngay lập tức.
            </div>
          ) : (
            <div className="divide-y divide-[#F9F7F2]/10">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => onNavigateToLeads()}
                  className="py-3.5 px-2 hover:bg-[#162031]/50 rounded transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-[#FFFFFF] group-hover:text-[#E3C285] transition-colors">
                        {lead.fullName}
                      </span>
                      <span className="text-xs font-mono text-[#F9F7F2]/60">
                        {lead.phone}
                      </span>
                    </div>
                    <p className="text-xs text-[#F9F7F2]/60 line-clamp-1">
                      {lead.project} • {lead.budget || 'Thỏa thuận'} • {lead.message || 'Yêu cầu tư vấn'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-label-caps uppercase rounded-sm border ${
                        lead.status === 'New'
                          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                          : lead.status === 'Appointment' || lead.status === 'Site Visit'
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                          : lead.status === 'Won'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : lead.status === 'Lost'
                          ? 'bg-slate-500/20 text-slate-300 border-slate-500/40'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {lead.status}
                    </span>
                    <span className="text-[11px] text-[#F9F7F2]/40 whitespace-nowrap">
                      {new Date(lead.createdAt).toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Managed Projects Widget (1 col) */}
        <div className="bg-[#1e2a3f] border border-[#F9F7F2]/10 p-6 rounded-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif text-lg text-[#FFFFFF] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#E3C285]">apartment</span>
                <span>Dự Án Bất Động Sản</span>
              </h3>
              <button
                onClick={onNavigateToProjects}
                className="text-xs text-[#E3C285] hover:underline font-label-caps uppercase"
              >
                Quản lý ({projects.length})
              </button>
            </div>

            <div className="space-y-3">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={onNavigateToProjects}
                  className="p-3 bg-[#162031] border border-[#F9F7F2]/10 hover:border-[#E3C285]/40 rounded transition-all cursor-pointer"
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-sm text-[#FFFFFF]">{proj.name}</h4>
                    <span className="text-[10px] font-label-caps uppercase px-2 py-0.5 bg-[#E3C285]/20 text-[#E3C285] rounded">
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#F9F7F2]/60 mt-1 line-clamp-1">{proj.location}</p>
                  <div className="flex items-center justify-between text-[11px] text-[#F9F7F2]/50 mt-2 pt-2 border-t border-[#F9F7F2]/5">
                    <span>{proj.totalUnits} Căn hộ</span>
                    <span className="text-[#E3C285]">{proj.priceRange}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={onOpenAddProjectModal}
            className="w-full mt-6 py-2.5 bg-[#162031] border border-[#E3C285]/40 text-[#E3C285] hover:bg-[#E3C285] hover:text-[#162031] transition-colors text-xs font-label-caps uppercase tracking-wider rounded flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">add_circle</span>
            <span>Thêm Dự Án Mới Vào Firestore</span>
          </button>
        </div>
      </div>
    </div>
  );
};
