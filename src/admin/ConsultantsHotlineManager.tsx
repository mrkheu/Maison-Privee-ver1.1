import React, { useState } from 'react';
import { ConsultantHotline } from '../types';
import { getActiveConsultants, saveActiveConsultants, routeConsultantByDemand } from '../utils/contactRouter';

export const ConsultantsHotlineManager: React.FC = () => {
  const [consultants, setConsultants] = useState<ConsultantHotline[]>(() => getActiveConsultants());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ConsultantHotline>>({});
  const [testResult, setTestResult] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleStartEdit = (c: ConsultantHotline) => {
    setEditingId(c.id);
    setEditForm({ ...c });
  };

  const handleSaveEdit = () => {
    if (!editingId) return;

    const updated = consultants.map((c) => {
      if (c.id === editingId) {
        return {
          ...c,
          ...editForm,
          phoneRaw: (editForm.phone || c.phone).replace(/\s+/g, ''),
          zaloPhone: (editForm.zaloPhone || editForm.phone || c.phone).replace(/\s+/g, ''),
          zaloUrl: `https://zalo.me/${(editForm.zaloPhone || editForm.phone || c.phone).replace(/\s+/g, '')}`,
        } as ConsultantHotline;
      }
      return c;
    });

    setConsultants(updated);
    saveActiveConsultants(updated);
    setEditingId(null);
    showNotice('Đã cập nhật thông tin Chuyên viên & Số Hotline thành công!');
  };

  const showNotice = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleTestRouting = (query: string) => {
    const res = routeConsultantByDemand({
      messageText: query,
      forceRotate: true,
    });
    setTestResult(
      `🔍 Kết quả điều phối: Đã kết nối tới "${res.consultant.name}" (${res.consultant.phone}) - Lý do: ${res.reason}`
    );
  };

  const handleResetMetrics = () => {
    const updated = consultants.map((c) => ({ ...c, totalCallsRouted: 0 }));
    setConsultants(updated);
    saveActiveConsultants(updated);
    showNotice('Đã đặt lại bộ đếm phân tải cuộc gọi về 0!');
  };

  const totalCalls = consultants.reduce((acc, c) => acc + (c.totalCallsRouted || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#162031] text-white p-6 rounded-lg border border-[#E3C285]/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#E3C285] text-2xl">smart_toy</span>
            <h2 className="text-xl font-serif font-bold text-white">
              Cấu Hình 3 Hotline & Chatbot AI Tự Động Phân Tải
            </h2>
          </div>
          <p className="text-xs text-gray-300 mt-1 max-w-2xl">
            Hệ thống AI Chatbot và nút liên hệ trên website tự động cân bằng tải giữa 3 số điện thoại / Zalo, đảm bảo không bị tắc nghẽn khi nhiều khách hàng liên hệ cùng lúc.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#0e1622] px-4 py-2 rounded-md border border-[#E3C285]/20 text-center">
            <div className="text-[10px] text-gray-400 uppercase font-semibold">Tổng Cuộc Phân Tải</div>
            <div className="text-xl font-bold text-[#E3C285]">{totalCalls}</div>
          </div>
          <button
            onClick={handleResetMetrics}
            className="px-3 py-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-md transition cursor-pointer"
            title="Đặt lại thống kê"
          >
            Reset Thống Kê
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-900/60 border border-emerald-500 text-emerald-200 rounded-md text-xs flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* 3 Hotlines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {consultants.map((c, idx) => {
          const isEditing = editingId === c.id;

          return (
            <div
              key={c.id}
              className={`bg-white rounded-lg p-5 border shadow-md flex flex-col justify-between transition ${
                isEditing ? 'border-[#E3C285] ring-2 ring-[#E3C285]/20' : 'border-gray-200'
              }`}
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between gap-2 mb-3 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#162031] text-[#E3C285] text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-gray-700">Hotline Số {idx + 1}</span>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      c.status === 'online'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    🟢 {c.status === 'online' ? 'Trực Tuyến' : 'Ngoại Tuyến'}
                  </span>
                </div>

                {isEditing ? (
                  /* Edit Form */
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">Tên Chuyên Viên:</label>
                      <input
                        type="text"
                        value={editForm.name || ''}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded border-gray-300 focus:outline-hidden focus:border-[#E3C285]"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">Chức Danh / Vị Trí:</label>
                      <input
                        type="text"
                        value={editForm.title || ''}
                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded border-gray-300 focus:outline-hidden focus:border-[#E3C285]"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">Số Điện Thoại / Hotline:</label>
                      <input
                        type="text"
                        value={editForm.phone || ''}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded border-gray-300 focus:outline-hidden focus:border-[#E3C285] font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">Số Zalo:</label>
                      <input
                        type="text"
                        value={editForm.zaloPhone || ''}
                        onChange={(e) => setEditForm({ ...editForm, zaloPhone: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded border-gray-300 focus:outline-hidden focus:border-[#E3C285] font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">Chuyên Trách / Lĩnh Vực:</label>
                      <textarea
                        rows={2}
                        value={editForm.specialty || ''}
                        onChange={(e) => setEditForm({ ...editForm, specialty: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded border-gray-300 focus:outline-hidden focus:border-[#E3C285]"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={handleSaveEdit}
                        className="flex-1 py-1.5 bg-[#162031] text-[#E3C285] hover:bg-[#735b28] hover:text-white font-bold rounded transition cursor-pointer"
                      >
                        Lưu Thay Đổi
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 bg-gray-200 text-gray-700 hover:bg-gray-300 rounded transition cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Display Card */
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <img
                        src={c.avatar}
                        alt={c.name}
                        className="w-12 h-12 rounded-full object-cover border border-[#E3C285]"
                      />
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{c.name}</h4>
                        <div className="text-[11px] text-[#735b28] font-semibold">{c.title}</div>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-3 rounded border border-gray-100 space-y-1.5 text-xs mb-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Hotline:</span>
                        <span className="font-mono font-bold text-gray-900 text-sm">{c.phone}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Zalo:</span>
                        <a
                          href={c.zaloUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-blue-600 hover:underline"
                        >
                          {c.zaloPhone} ↗
                        </a>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Tốc độ phản hồi:</span>
                        <span className="text-emerald-700 font-semibold">{c.responseSpeed}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                        <span className="text-gray-500">Cuộc đã phân tải:</span>
                        <span className="font-bold text-[#735b28]">{c.totalCallsRouted || 0} lượt</span>
                      </div>
                    </div>

                    <p className="text-xs text-gray-600 italic line-clamp-2 mb-4">
                      "{c.specialty}"
                    </p>

                    <button
                      onClick={() => handleStartEdit(c)}
                      className="w-full py-1.5 border border-gray-300 hover:border-[#162031] text-gray-700 hover:text-[#162031] font-semibold text-xs rounded transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                      <span>Chỉnh Sửa Thông Tin & Số Điện Thoại</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Routing Test Suite */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#735b28]">tune</span>
          <h3 className="text-base font-bold text-gray-900">
            Thử Nghiệm Bộ Định Tuyến AI & Phân Tải Thông Minh
          </h3>
        </div>
        <p className="text-xs text-gray-600">
          Nhấp vào các tình huống bên dưới để kiểm tra thuật toán tự động phân chia hotline/Zalo cho khách hàng:
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleTestRouting('Khách hỏi căn 4PN ban công 12m Tòa P')}
            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-xs text-gray-800 rounded font-medium transition cursor-pointer"
          >
            🏢 Hỏi Tòa P (Privée / 4PN / VIP)
          </button>
          <button
            onClick={() => handleTestRouting('Khách hỏi căn 2PN+1 và 3PN Tòa M')}
            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-xs text-gray-800 rounded font-medium transition cursor-pointer"
          >
            🛋️ Hỏi Tòa M (Maison / 2PN+1 / 3PN)
          </button>
          <button
            onClick={() => handleTestRouting('Khách hỏi bảng giá gốc đợt 1 và chiết khấu')}
            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-xs text-gray-800 rounded font-medium transition cursor-pointer"
          >
            📑 Hỏi Bảng Giá & Chính Sách
          </button>
          <button
            onClick={() => handleTestRouting('Nhiều khách hàng liên hệ chung cùng một lúc')}
            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-xs text-blue-800 rounded font-medium transition cursor-pointer"
          >
            🔄 Phân Tải Cân Bằng Đồng Thời (Round-Robin)
          </button>
        </div>

        {testResult && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-md text-xs font-medium">
            {testResult}
          </div>
        )}
      </div>
    </div>
  );
};
