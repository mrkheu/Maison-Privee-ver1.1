import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, ConsultantHotline } from '../types';
import { routeConsultantByDemand, getActiveConsultants } from '../utils/contactRouter';
import { createLead } from '../firebase/services';

interface AiChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  targetTower?: 'M' | 'P' | 'ALL';
}

export const AiChatbotModal: React.FC<AiChatbotModalProps> = ({
  isOpen,
  onClose,
  initialPrompt,
  targetTower,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentConsultant, setCurrentConsultant] = useState<ConsultantHotline>(() => {
    return routeConsultantByDemand({ tower: targetTower }).consultant;
  });
  const [routingReason, setRoutingReason] = useState<string>('Tự động kết nối chuyên viên sẵn sàng hỗ trợ nhanh nhất');
  const [showConsultantPicker, setShowConsultantPicker] = useState(false);
  const [leadPhone, setLeadPhone] = useState('');
  const [leadName, setLeadName] = useState('');
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize initial greeting and route consultant
  useEffect(() => {
    if (isOpen) {
      const routeResult = routeConsultantByDemand({
        tower: targetTower,
        messageText: initialPrompt,
      });
      setCurrentConsultant(routeResult.consultant);
      setRoutingReason(routeResult.reason);

      if (messages.length === 0) {
        const welcomeMessage: ChatMessage = {
          id: 'welcome-1',
          sender: 'assistant',
          text: `Kính chào Quý khách! Em là **Trợ lý AI Maison Privée**. 

Em sẵn sàng giải đáp chi tiết thông tin về **Tòa M (Maison)**, **Tòa P (Privée - 100% sảnh thang riêng)**, chính sách bán hàng và sơ đồ mặt bằng kiến trúc.

Hệ thống đã tự động kết nối Quý khách tới **${routeResult.consultant.title}: ${routeResult.consultant.name}** (Hotline/Zalo: **${routeResult.consultant.phone}**). Quý khách có thể đặt câu hỏi bên dưới hoặc bấm gọi/Zalo ngay.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          consultantId: routeResult.consultant.id,
        };

        if (initialPrompt) {
          setMessages([welcomeMessage]);
          handleSendMessage(initialPrompt, routeResult.consultant);
        } else {
          setMessages([welcomeMessage]);
        }
      } else if (initialPrompt) {
        handleSendMessage(initialPrompt, routeResult.consultant);
      }

      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    }
  }, [isOpen, targetTower]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string, consultantOverride?: ConsultantHotline) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    if (!textToSend) {
      setInputText('');
    }

    const activeConsultant = consultantOverride || currentConsultant;

    // Check if new query should dynamically route to another specialized consultant
    const dynamicRoute = routeConsultantByDemand({
      messageText: text,
      forceRotate: false,
    });
    if (dynamicRoute.isSpecificTower && dynamicRoute.consultant.id !== activeConsultant.id) {
      setCurrentConsultant(dynamicRoute.consultant);
      setRoutingReason(dynamicRoute.reason);
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Build history payload for Gemini
      const historyPayload = messages.map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        parts: [{ text: m.text }],
      }));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
        }),
      });

      const data = await res.json();

      let botResponseText = data.text;
      if (!data.success || !botResponseText) {
        botResponseText = generateFallbackResponse(text, dynamicRoute.consultant);
      }

      const botMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        consultantId: dynamicRoute.consultant.id,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.warn('Using client-side fallback knowledge engine:', err);
      const botResponseText = generateFallbackResponse(text, dynamicRoute.consultant);
      const botMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        consultantId: dynamicRoute.consultant.id,
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateFallbackResponse = (query: string, consultant: ConsultantHotline): string => {
    const q = query.toLowerCase();
    if (q.includes('tòa p') || q.includes('privee') || q.includes('4pn') || q.includes('100%')) {
      return `Dạ, **Tòa P (Privée)** là biểu tượng thượng lưu với đặc quyền **100% căn hộ sở hữu sảnh thang máy riêng biệt (Private Lift)**. 
- **Căn 3PN+PB**: 158.9m² thông thủy, Master Suite Walk-in Closet, bồn tắm view panorama Hồ Tây, giá từ 32.5 Tỷ.
- **Căn 4PN Grand Luxury**: 198m² thông thủy, 2 Master Suite, ban công đại tiệc dài 12m view trọn sân golf & hồ Tây, giá từ 39.8 Tỷ.

Quý khách có thể kết nối ngay với **${consultant.name} (${consultant.phone})** để nhận mặt bằng nét cao và chính sách VIP!`;
    }

    if (q.includes('tòa m') || q.includes('maison') || q.includes('2pn') || q.includes('3pn')) {
      return `Dạ, **Tòa M (Maison)** gồm các loại layout tối ưu với đơn giá từ 198 triệu/m²:
- **2PN+1 Đa Năng**: 98m² thông thủy (183 căn), tối ưu làm việc/phòng ngủ nhỏ, giá từ 19.4 Tỷ (tính từ 198 Tr/m²).
- **3PN Tiêu Chuẩn (Mã 04, 05)**: 123.4m², ban công tràn viền, đảo bếp phong cách mở, giá từ 24.5 Tỷ.
- **3PN Căn Góc Sảnh Thang Riêng (Mã 09, 10)**: 132.5m², 100% thang riêng cho căn góc, giá từ 26.8 Tỷ.

Chuyên viên **${consultant.name} (${consultant.phone})** đang trực sẵn sàng gửi trọn bộ file PDF cho Quý khách!`;
    }

    if (q.includes('giá') || q.includes('bảng giá') || q.includes('chính sách') || q.includes('tiến độ')) {
      return `Dạ, hiện tại dự án đang áp dụng **Chính sách Đợt 1 từ CapitaLand & Đối tác Nhật Bản**:
- Hỗ trợ lãi suất 0% và ân hạn nợ gốc đến khi nhận nhà (Quý I/2029).
- Chiết khấu thanh toán sớm đặc quyền cho khách hàng đặt chỗ ưu tiên.
- Bàn giao full nội thất cao cấp chuẩn WELL & EDGE.

Quý khách vui lòng bấm nút "Nhắn Zalo" bên dưới để nhận Bảng Giá chi tiết từng tầng!`;
    }

    return `Dạ, em đã ghi nhận câu hỏi của Quý khách. Dự án **Maison Privée Ciputra Tây Hồ** hiện đang mở đăng ký tư vấn ưu tiên cho Tòa M và Tòa P.

Để nhận thông tin và tư vấn trực tiếp, Quý khách có thể chat Zalo ngay hoặc để lại số điện thoại để chuyên viên **${consultant.name} (${consultant.phone})** liên hệ hỗ trợ trong 3 phút ạ!`;
  };

  const handleManualSwitchConsultant = (consultant: ConsultantHotline) => {
    setCurrentConsultant(consultant);
    setRoutingReason(`Quý khách đã chọn trực tiếp: ${consultant.title}`);
    setShowConsultantPicker(false);

    const switchNotice: ChatMessage = {
      id: `switch-${Date.now()}`,
      sender: 'assistant',
      text: `Quý khách đã chuyển sang kết nối trực tiếp với **${consultant.title}: ${consultant.name}** (Hotline/Zalo: **${consultant.phone}**). Chuyên viên luôn sẵn sàng phục vụ!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      consultantId: consultant.id,
    };
    setMessages((prev) => [...prev, switchNotice]);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadPhone.trim()) return;

    setLeadSubmitting(true);
    try {
      await createLead({
        fullName: leadName.trim() || 'Khách hàng quan tâm qua AI Chatbot',
        phone: leadPhone.trim(),
        email: '',
        project: targetTower ? `Maison Privée - Tòa ${targetTower}` : 'Maison Privée Ciputra',
        budget: 'Tư vấn chi tiết',
        message: `Đăng ký tư vấn qua AI Chatbot. Chuyên viên tiếp nhận: ${currentConsultant.name} (${currentConsultant.phone})`,
        status: 'New',
        createdAt: new Date().toISOString(),
        source: 'AI Chatbot Smart Routing',
        notes: `Tư vấn ${targetTower ? `Tòa ${targetTower}` : 'Tòa M & P'} - Hotline phụ trách: ${currentConsultant.phone}`,
      });

      setLeadSubmitted(true);
      const confirmMsg: ChatMessage = {
        id: `lead-confirm-${Date.now()}`,
        sender: 'assistant',
        text: `✅ **Cảm ơn Quý khách ${leadName ? leadName : ''}!** Em đã chuyển thông tin số điện thoại **${leadPhone}** tới chuyên viên **${currentConsultant.name}**. Chuyên viên sẽ gọi điện / nhắn tin Zalo hỗ trợ Quý khách trong ít phút tới.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, confirmMsg]);
      setLeadPhone('');
      setLeadName('');
    } catch (err) {
      console.error('Error submitting lead:', err);
    } finally {
      setLeadSubmitting(false);
    }
  };

  const consultantsPool = getActiveConsultants();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:p-6 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div className="bg-[#162031] text-[#F9F7F2] w-full sm:max-w-[480px] h-[92vh] sm:h-[680px] sm:max-h-[85vh] rounded-t-2xl sm:rounded-xl shadow-2xl border border-[#E3C285]/40 flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="bg-[#0e1622] p-4 border-b border-[#E3C285]/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#735b28] to-[#E3C285] p-0.5 shadow-md flex items-center justify-center">
                <span className="material-symbols-outlined text-[#162031] text-xl font-bold">smart_toy</span>
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#0e1622] rounded-full" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-sm sm:text-base font-bold text-white tracking-wide">
                  Maison Privée AI Concierge
                </h3>
                <span className="text-[9px] font-label-caps uppercase bg-[#E3C285] text-[#162031] px-1.5 py-0.5 rounded-xs font-bold">
                  24/7
                </span>
              </div>
              <p className="text-[11px] text-[#E3C285]/80 flex items-center gap-1">
                <span>🟢 3 Chuyên viên trực • Tự động phân tải Zalo/Hotline</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowConsultantPicker(!showConsultantPicker)}
              title="Danh sách chuyên viên trực"
              className="p-1.5 text-[#E3C285] hover:bg-white/10 rounded-md transition cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">supervisor_account</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        </div>

        {/* Assigned Consultant Load-Balancing Banner */}
        <div className="bg-[#1a2538] px-4 py-2.5 border-b border-[#E3C285]/20 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img
              src={currentConsultant.avatar}
              alt={currentConsultant.name}
              className="w-8 h-8 rounded-full object-cover border border-[#E3C285] shrink-0"
            />
            <div className="truncate">
              <div className="text-xs font-semibold text-[#FFFFFF] flex items-center gap-1.5">
                <span>{currentConsultant.name}</span>
                <span className="text-[10px] text-[#E3C285] font-normal truncate">({currentConsultant.title})</span>
              </div>
              <div className="text-[10px] text-gray-300 truncate">{routingReason}</div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={`https://zalo.me/${currentConsultant.zaloPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold rounded-xs flex items-center gap-1 shadow transition"
            >
              <span>Zalo</span>
            </a>
            <a
              href={`tel:${currentConsultant.phoneRaw}`}
              className="px-2.5 py-1 bg-[#E3C285] hover:bg-[#d6b372] text-[#162031] text-[11px] font-bold rounded-xs flex items-center gap-1 shadow transition"
            >
              <span className="material-symbols-outlined text-xs">call</span>
              <span>Gọi</span>
            </a>
          </div>
        </div>

        {/* Consultant Picker Dropdown Drawer */}
        {showConsultantPicker && (
          <div className="bg-[#111c2b] p-3 border-b border-[#E3C285]/30 space-y-2 shrink-0 animate-in slide-in-from-top duration-200">
            <div className="text-[11px] uppercase font-label-caps tracking-wider text-[#E3C285] font-semibold flex items-center justify-between">
              <span>Đội Ngũ 3 Chuyên Viên Trực Tuyến</span>
              <button
                onClick={() => setShowConsultantPicker(false)}
                className="text-xs text-gray-400 hover:text-white"
              >
                Đóng
              </button>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {consultantsPool.map((consultant) => (
                <div
                  key={consultant.id}
                  onClick={() => handleManualSwitchConsultant(consultant)}
                  className={`p-2 rounded-sm border flex items-center justify-between gap-2 cursor-pointer transition ${
                    currentConsultant.id === consultant.id
                      ? 'bg-[#1e2d42] border-[#E3C285] text-white'
                      : 'bg-[#152233] border-white/10 hover:border-[#E3C285]/50 text-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <img
                      src={consultant.avatar}
                      alt={consultant.name}
                      className="w-7 h-7 rounded-full object-cover shrink-0"
                    />
                    <div className="truncate">
                      <div className="text-xs font-bold flex items-center gap-1">
                        <span>{consultant.name}</span>
                        {currentConsultant.id === consultant.id && (
                          <span className="text-[9px] bg-[#E3C285] text-[#162031] px-1 rounded-xs">Đang kết nối</span>
                        )}
                      </div>
                      <div className="text-[10px] text-gray-400 truncate">{consultant.specialty}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs text-[#E3C285] font-semibold">{consultant.phone}</div>
                    <div className="text-[9px] text-emerald-400">🟢 {consultant.responseSpeed}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm scroll-smooth">
          {messages.map((msg) => {
            const isBot = msg.sender === 'assistant';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isBot ? 'justify-start' : 'justify-end'}`}
              >
                {isBot && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#735b28] to-[#E3C285] p-0.5 shrink-0 flex items-center justify-center text-[#162031] font-bold text-xs">
                    <span className="material-symbols-outlined text-sm">smart_toy</span>
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-lg p-3.5 space-y-2 leading-relaxed ${
                    isBot
                      ? 'bg-[#1b273a] text-gray-100 border border-[#E3C285]/20 shadow-md'
                      : 'bg-[#E3C285] text-[#162031] font-medium ml-auto shadow-md'
                  }`}
                >
                  <div className="whitespace-pre-line text-xs sm:text-sm">
                    {msg.text}
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 opacity-70 border-t border-inherit/15">
                    <span>{msg.timestamp}</span>
                    {isBot && (
                      <span className="text-[#E3C285] font-medium">Maison Privée AI</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-2.5 items-center text-xs text-gray-400 bg-[#1b273a] p-3 rounded-lg w-fit border border-[#E3C285]/20">
              <span className="material-symbols-outlined text-sm animate-spin text-[#E3C285]">
                progress_activity
              </span>
              <span>AI đang tra cứu thông tin dự án & phân tích...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 py-2 bg-[#101824] border-t border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[10px] text-gray-400 uppercase font-label-caps shrink-0">Gợi ý:</span>
          <button
            onClick={() => handleSendMessage('Tư vấn căn 3PN sảnh thang riêng Tòa M')}
            className="px-2.5 py-1 text-[11px] bg-[#1e2d42] hover:bg-[#735b28] text-gray-200 hover:text-white rounded-full whitespace-nowrap border border-white/10 transition cursor-pointer shrink-0"
          >
            🏢 3PN Thang Riêng Tòa M
          </button>
          <button
            onClick={() => handleSendMessage('Cho tôi thông tin căn 4PN ban công 12m Tòa P')}
            className="px-2.5 py-1 text-[11px] bg-[#1e2d42] hover:bg-[#735b28] text-gray-200 hover:text-white rounded-full whitespace-nowrap border border-white/10 transition cursor-pointer shrink-0"
          >
            💎 4PN Ban Công 12m Tòa P
          </button>
          <button
            onClick={() => handleSendMessage('Bảng giá gốc đợt 1 và chính sách chiết khấu CĐT?')}
            className="px-2.5 py-1 text-[11px] bg-[#1e2d42] hover:bg-[#735b28] text-gray-200 hover:text-white rounded-full whitespace-nowrap border border-white/10 transition cursor-pointer shrink-0"
          >
            📑 Bảng Giá & Chiết Khấu
          </button>
          <button
            onClick={() => handleSendMessage('Kết nối trực tiếp Zalo với Chuyên viên tư vấn')}
            className="px-2.5 py-1 text-[11px] bg-blue-900/60 hover:bg-blue-600 text-blue-200 hover:text-white rounded-full whitespace-nowrap border border-blue-500/30 transition cursor-pointer shrink-0"
          >
            💬 Kết Nối Zalo Chuyên Viên
          </button>
        </div>

        {/* Lead Capture Quick Bar */}
        {!leadSubmitted && (
          <form
            onSubmit={handleLeadSubmit}
            className="px-3 py-2 bg-[#172232] border-t border-[#E3C285]/20 flex items-center gap-2 shrink-0"
          >
            <span className="material-symbols-outlined text-[#E3C285] text-base shrink-0">
              support_agent
            </span>
            <input
              type="tel"
              placeholder="Nhập SĐT để Chuyên viên gọi lại ngay..."
              value={leadPhone}
              onChange={(e) => setLeadPhone(e.target.value)}
              className="flex-1 bg-[#0f1722] text-xs text-white placeholder-gray-400 px-2.5 py-1.5 rounded-sm border border-white/15 focus:outline-hidden focus:border-[#E3C285]"
            />
            <button
              type="submit"
              disabled={leadSubmitting || !leadPhone.trim()}
              className="px-3 py-1.5 bg-[#E3C285] text-[#162031] text-xs font-bold rounded-sm hover:bg-white transition disabled:opacity-50 cursor-pointer shrink-0"
            >
              {leadSubmitting ? '...' : 'Nhận Tư Vấn'}
            </button>
          </form>
        )}

        {/* Input Bar */}
        <div className="p-3 bg-[#0d141f] border-t border-[#E3C285]/30 flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="text"
            placeholder="Hỏi AI về Tòa M, Tòa P, giá bán hoặc chính sách..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="flex-1 bg-[#192434] text-sm text-white placeholder-gray-400 px-3.5 py-2.5 rounded-md border border-white/15 focus:outline-hidden focus:border-[#E3C285]"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={isLoading || !inputText.trim()}
            className="p-2.5 bg-[#E3C285] text-[#162031] hover:bg-white rounded-md transition disabled:opacity-40 cursor-pointer shrink-0 flex items-center justify-center shadow"
          >
            <span className="material-symbols-outlined text-lg">send</span>
          </button>
        </div>
      </div>
    </div>
  );
};
