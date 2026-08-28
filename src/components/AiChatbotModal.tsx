import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, ConsultantHotline } from '../types';
import { routeConsultantByDemand, getActiveConsultants } from '../utils/contactRouter';
import { createLead } from '../firebase/services';

interface AiChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  targetTower?: 'M' | 'P' | 'ALL';
  onOpenBooking?: () => void;
}

export const AiChatbotModal: React.FC<AiChatbotModalProps> = ({
  isOpen,
  onClose,
  initialPrompt,
  targetTower,
  onOpenBooking,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentConsultant, setCurrentConsultant] = useState<ConsultantHotline>(() => {
    return routeConsultantByDemand({ tower: targetTower }).consultant;
  });
  const [routingReason, setRoutingReason] = useState<string>('Tự động kết nối chuyên viên sẵn sàng hỗ trợ nhanh nhất');
  const [showConsultantPicker, setShowConsultantPicker] = useState(false);
  const [showLeadDrawer, setShowLeadDrawer] = useState(false);
  const [leadPhone, setLeadPhone] = useState('');
  const [leadName, setLeadName] = useState('');
  const [leadNote, setLeadNote] = useState('');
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
          text: `Dạ kính chào Quý khách! Em là **Maison Privée AI Concierge** - Trợ lý ảo tư vấn 24/7 của dự án **Maison Privée Ciputra Tây Hồ**.
          
Em sẵn sàng giải đáp chi tiết toàn bộ thông tin về:
🏢 **Tòa M (Maison)**: Căn 2PN+1 (98m²), Căn 3PN (123.4m²) & Căn góc 3PN sảnh thang riêng (132.5m²).
💎 **Tòa P (Privée)**: 100% sảnh thang máy riêng biệt, Căn 3PN VIP (158.9m²) & Căn 4PN Grand Luxury ban công 12m (198m²).
💰 **Bảng Giá Gốc & Chính Sách**: Đơn giá từ 198 Tr/m², hỗ trợ lãi suất 0% & ân hạn gốc đến khi nhận nhà (2029).

Hệ thống đã tự động phân bổ chuyên viên trực: **${routeResult.consultant.name} (${routeResult.consultant.title} - ${routeResult.consultant.phone})** để hỗ trợ Quý khách!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          consultantId: routeResult.consultant.id,
          quickActions: [
            { label: '🏢 Căn 3PN Thang Riêng Tòa M', action: 'prompt', payload: 'Tư vấn căn 3PN sảnh thang riêng Tòa M' },
            { label: '💎 Căn 4PN Ban Công 12m Tòa P', action: 'prompt', payload: 'Cho tôi thông tin căn 4PN ban công 12m Tòa P' },
            { label: '📑 Bảng Giá Gốc & Chiết Khấu', action: 'prompt', payload: 'Bảng giá gốc đợt 1 và chính sách chiết khấu CĐT?' },
            { label: '💬 Chat Zalo Trực Tiếp', action: 'zalo' },
          ],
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

  // Extract phone number from text
  const extractPhoneNumber = (text: string): string | null => {
    const match = text.match(/(0[3|5|7|8|9][0-9]{8}|84[3|5|7|8|9][0-9]{8}|\+84[3|5|7|8|9][0-9]{8})/);
    return match ? match[0] : null;
  };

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

    // Auto-detect phone number in user query & automatically save lead to Firestore
    const detectedPhone = extractPhoneNumber(text);
    if (detectedPhone) {
      try {
        await createLead({
          fullName: 'Khách hàng qua AI Chatbot',
          phone: detectedPhone,
          email: '',
          project: targetTower ? `Maison Privée - Tòa ${targetTower}` : 'Maison Privée Ciputra',
          budget: 'Tư vấn chi tiết theo câu hỏi chat',
          message: `Nội dung khách nhắn qua AI Chatbot: "${text}". Phụ trách tiếp nhận: ${dynamicRoute.consultant.name} (${dynamicRoute.consultant.phone})`,
          status: 'New',
          createdAt: new Date().toISOString(),
          source: 'AI Chatbot Auto-Capture',
          notes: `Đã tự động lưu từ đoạn hội thoại AI. Chuyên viên phụ trách: ${dynamicRoute.consultant.name}`,
        });
        setLeadSubmitted(true);
      } catch (e) {
        console.warn('Lead auto-capture notice:', e);
      }
    }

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
        botResponseText = generateSmartFallbackResponse(text, dynamicRoute.consultant, detectedPhone);
      } else if (detectedPhone) {
        botResponseText += `\n\n✅ **Đã ghi nhận số điện thoại ${detectedPhone} của Quý khách!** Chuyên viên **${dynamicRoute.consultant.name}** sẽ gọi điện/nhắn Zalo hỗ trợ chi tiết ngay ạ.`;
      }

      const botMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        consultantId: dynamicRoute.consultant.id,
        quickActions: getQuickActionsForIntent(text, dynamicRoute.consultant),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.warn('Using client-side smart knowledge engine:', err);
      const botResponseText = generateSmartFallbackResponse(text, dynamicRoute.consultant, detectedPhone);
      const botMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        consultantId: dynamicRoute.consultant.id,
        quickActions: getQuickActionsForIntent(text, dynamicRoute.consultant),
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const getQuickActionsForIntent = (query: string, consultant: ConsultantHotline) => {
    return [
      { label: `💬 Nhắn Zalo ${consultant.name}`, action: 'zalo' as const },
      { label: `📞 Gọi ${consultant.phone}`, action: 'call' as const },
      { label: '📋 Gửi Yêu Cầu Tư Vấn', action: 'book' as const },
    ];
  };

  const generateSmartFallbackResponse = (query: string, consultant: ConsultantHotline, detectedPhone: string | null): string => {
    const q = query.toLowerCase().trim();

    if (detectedPhone) {
      return `Dạ, em đã **ghi nhận số điện thoại ${detectedPhone}** và toàn bộ câu hỏi của Quý khách vào hệ thống tiếp nhận khách hàng VIP!
      
Chuyên viên **${consultant.name} (${consultant.title} - ${consultant.phone})** đã nhận thông báo và sẽ liên hệ qua điện thoại / Zalo để gửi trọn bộ file mặt bằng, bảng giá và tư vấn phương án căn tầng đẹp nhất cho Quý khách trong vòng 3 phút tới ạ.`;
    }

    // 1. Inquiries about AI capabilities / Greetings / "Bạn có trả lời thông tin được không?"
    if (
      q.includes('trả lời') ||
      q.includes('thông tin được không') ||
      q.includes('bạn là ai') ||
      q.includes('bạn có thể') ||
      q.includes('chào') ||
      q.includes('alo') ||
      q.includes('hello') ||
      q.includes('hi') ||
      q.includes('tư vấn giúp') ||
      q.includes('dự án này')
    ) {
      return `Dạ vâng, em là **Maison Privée AI Concierge** - Trợ lý Trí tuệ Nhân tạo túc trực 24/7 của dự án! Em nắm rõ toàn bộ dữ liệu chính thức từ CĐT CapitaLand & Mitsubishi Estate.
      
Em có thể giải đáp ngay lập tức cho Quý khách về:
1. 🏢 **Mặt bằng & Thiết kế**: Tòa M (2PN+1 98m², 3PN 123.4m², Căn góc sảnh thang riêng 132.5m²) và Tòa P (100% sảnh thang riêng, 3PN 158.9m², 4PN 198m² ban công 12m).
2. 💰 **Bảng Giá Gốc & Chiết Khấu**: Đơn giá thông thủy từ 198 Triệu/m², tổng giá từ 19.4 Tỷ/căn.
3. 📑 **Chính Sách Bán Hàng**: Hỗ trợ lãi suất 0% & ân hạn nợ gốc đến khi nhận nhà (Q1/2029).
4. ✨ **Đặc Quyền Tiện Ích**: Hồ bơi điện phân muối Sole & Luna, Onsen khoáng nóng, Golf 3D, Wine & Cigar Lounge...
5. 📅 **Đặt Lịch Tham Quan**: Trải nghiệm sa bàn thực tế và căn hộ mẫu tại Sales Gallery Ciputra.

Quý khách đang quan tâm đến loại căn hộ mấy phòng ngủ hoặc muốn nhận bảng giá Tòa M hay Tòa P ạ?`;
    }

    // 2. Tower P / Private Lift / 4PN / Duplex / Penthouse
    if (q.includes('tòa p') || q.includes('privee') || q.includes('privée') || q.includes('4pn') || q.includes('thang riêng') || q.includes('duplex') || q.includes('penthouse')) {
      return `Dạ, **Tòa P (Privée)** là biểu tượng thượng lưu độc bản với đặc quyền **100% căn hộ sở hữu sảnh thang máy riêng biệt (Private Lift)**:
- **Căn 3PN+PB**: 158.9m² thông thủy (100 căn), Master Suite Walk-in Closet, bồn tắm kính view panorama Hồ Tây, bếp khô & bếp ướt riêng, giá từ 32.5 - 37.5 Tỷ.
- **Căn 4PN Grand Luxury**: 198m² thông thủy (66 căn), 2 Master Suite độc lập, ban công đại tiệc dài 12m view trọn 180° sân golf Ciputra & hồ Tây, giá từ 39.8 - 48 Tỷ.
- **Duplex & Penthouse**: 280m² - 460m², trần cao 6.8m, hồ bơi & sân vườn chân mây riêng.

Chuyên viên **${consultant.name} (${consultant.phone})** là Trưởng ban tư vấn Tòa P sẵn sàng hỗ trợ gửi PDF mặt bằng chi tiết từng tầng cho Quý khách!`;
    }

    // 3. Tower M / 2PN+1 / 3PN
    if (q.includes('tòa m') || q.includes('maison') || q.includes('2pn') || q.includes('3pn')) {
      return `Dạ, **Tòa M (Maison)** là tháp căn hộ cao cấp với các diện tích tối ưu không gian sống:
- **Căn 2PN+1 Đa Năng**: 98m² thông thủy (183 căn), tối ưu làm việc/phòng ngủ nhỏ, đơn giá từ 198 Tr/m², tổng giá từ 19.4 - 21 Tỷ.
- **Căn 3PN Tiêu Chuẩn (Mã 04, 05)**: 123.4m², ban công tràn viền, đảo bếp phong cách mở, giá từ 24.5 - 26.8 Tỷ.
- **Căn 3PN Căn Góc Sảnh Thang Riêng (Mã 09, 10)**: 132.5m², 100% thang máy riêng, 2 mặt thoáng view sông Hồng & Hồ Tây, giá từ 26.8 - 30.5 Tỷ.

Chuyên viên **${consultant.name} (${consultant.phone})** đang trực sẵn sàng gửi trọn bộ file mặt bằng và bảng giá cho Quý khách!`;
    }

    // 4. Price / Pricing / Payment / Bank loans
    if (q.includes('giá') || q.includes('bảng giá') || q.includes('bao nhiêu') || q.includes('tiền') || q.includes('chính sách') || q.includes('vay') || q.includes('chiết khấu') || q.includes('tiến độ')) {
      return `Dạ, hiện tại dự án **Maison Privée Ciputra Tây Hồ** đang áp dụng **Bảng giá gốc & Chính sách Đợt 1 từ CĐT**:
- **Đơn giá gốc**: Từ **198 Triệu/m²** diện tích thông thủy.
- **Chính sách thanh toán**: Hỗ trợ lãi suất 0% và ân hạn nợ gốc đến khi nhận nhà (Quý I/2029).
- **Chiết khấu thanh toán sớm**: Đặc quyền dành cho khách hàng đặt chỗ đợt đầu.
- **Tiêu chuẩn bàn giao**: Full nội thất hàng hiệu nhập khẩu Châu Âu, kính Low-E 3 lớp, tiêu chuẩn xanh WELL & EDGE.

Quý khách có thể để lại số điện thoại hoặc bấm nút "Chat Zalo" bên dưới để nhận Bảng tính dòng tiền chi tiết từng tháng!`;
    }

    // 5. Location / Address
    if (q.includes('vị trí') || q.includes('ở đâu') || q.includes('địa chỉ') || q.includes('ciputra') || q.includes('tây hồ')) {
      return `Dạ, dự án **Maison Privée** tọa lạc tại **vị trí kim cương trong KĐT Quốc tế Ciputra Nam Thăng Long, Tây Hồ, Hà Nội**:
- Tầm nhìn Panorama triệu đô vĩnh cửu ôm trọn Sông Hồng, Hồ Tây và Sân Golf Ciputra.
- Kết nối trực tiếp đường Võ Chí Công, cầu Nhật Tân, đường Nguyễn Văn Huyên kéo dài và đường Vành đai 2.5 - 3.
- Chỉ 15 phút tới Sân bay Quốc tế Nội Bài, 10 phút tới Trung tâm Ba Đình và Hồ Hoàn Kiếm.`;
    }

    // 6. Developer / Legal status
    if (q.includes('chủ đầu tư') || q.includes('pháp lý') || q.includes('capitaland') || q.includes('mitsubishi') || q.includes('nomura') || q.includes('sổ')) {
      return `Dạ, dự án được phát triển bởi liên minh quốc tế uy tín hàng đầu:
- **Chủ đầu tư**: CapitaLand Development (Singapore) - Tập đoàn BĐS đa quốc gia danh tiếng.
- **Đối tác phát triển**: Mitsubishi Estate & Nomura Real Estate (Nhật Bản).
- **Pháp lý**: Sở hữu lâu dài (Sổ hồng), đầy đủ phê duyệt 1/500 và giấy phép xây dựng theo quy định pháp luật.
- **Thời gian bàn giao dự kiến**: Quý I/2029.`;
    }

    // 7. Amenities / Wellness
    if (q.includes('tiện ích') || q.includes('bể bơi') || q.includes('hồ bơi') || q.includes('onsen') || q.includes('golf') || q.includes('gym')) {
      return `Dạ, **Maison Privée** sở hữu hệ sinh thái hơn 45+ tiện ích đặc quyền riêng tư:
- **Sole & Luna Pool**: Bể bơi điện phân muối 4 mùa phong cách nghỉ dưỡng 5 sao.
- **Onsen Spa**: Khoáng nóng Onsen phong cách Nhật Bản kết hợp đá muối Himalaya.
- **Golf 3D Simulator**: Phòng tập Golf mô phỏng các sân golf vô địch thế giới.
- **Sky Walkway**: Đường dạo bộ chân mây kết nối 2 tòa tháp.
- **Wine & Cigar Lounge, Gara siêu xe tích hợp trạm sạc nhanh**.`;
    }

    // 8. Site visit / Showroom
    if (q.includes('nhà mẫu') || q.includes('sa bàn') || q.includes('xem nhà') || q.includes('tham quan') || q.includes('đặt lịch')) {
      return `Dạ, **Sales Gallery & Căn Hộ Mẫu Maison Privée** đã sẵn sàng đón tiếp Quý khách trải nghiệm:
- **Địa điểm**: Sales Gallery Ciputra, Tây Hồ, Hà Nội.
- **Thời gian mở cửa**: 08:30 - 18:30 hàng ngày (kể cả Thứ 7 & Chủ Nhật).
- **Đặc quyền**: Được chuyên viên cấp cao đón tiếp riêng và xe đưa đón VIP nội khu.

Quý khách vui lòng để lại số điện thoại hoặc chọn "Gửi Yêu Cầu Tư Vấn" để chuyên viên đăng ký thẻ khách VIP đón tiếp ạ!`;
    }

    // Default polite response
    return `Dạ, em đã ghi nhận thông tin quan tâm của Quý khách về dự án **Maison Privée Ciputra Tây Hồ**.
    
Để nhận bảng giá gốc đợt 1, trọn bộ file mặt bằng CAD/PDF và chính sách chiết khấu tốt nhất, Quý khách có thể:
1. Nhắn tin Zalo trực tiếp với chuyên viên **${consultant.name} (${consultant.phone})**
2. Hoặc nhập số điện thoại bên dưới, chuyên viên sẽ liên hệ gửi tài liệu qua Zalo trong 3 phút ạ!`;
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
      quickActions: [
        { label: `💬 Nhắn Zalo ${consultant.name}`, action: 'zalo' },
        { label: `📞 Gọi Hotline ${consultant.phone}`, action: 'call' },
        { label: '📋 Gửi Yêu Cầu Tư Vấn', action: 'book' },
      ],
    };
    setMessages((prev) => [...prev, switchNotice]);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadPhone.trim()) return;

    setLeadSubmitting(true);
    try {
      const recentChatContext = messages.slice(-3).map((m) => `${m.sender === 'user' ? 'Khách' : 'AI'}: ${m.text}`).join('\n');

      await createLead({
        fullName: leadName.trim() || 'Khách hàng quan tâm qua AI Chatbot',
        phone: leadPhone.trim(),
        email: '',
        project: targetTower ? `Maison Privée - Tòa ${targetTower}` : 'Maison Privée Ciputra',
        budget: 'Tư vấn chi tiết bảng giá',
        message: `Yêu cầu từ khách: "${leadNote.trim() || 'Cần tư vấn bảng giá & mặt bằng chi tiết'}".\nLịch sử chat gần nhất:\n${recentChatContext}`,
        status: 'New',
        createdAt: new Date().toISOString(),
        source: 'AI Chatbot Concierge Form',
        notes: `Chuyên viên phụ trách: ${currentConsultant.name} (${currentConsultant.phone})`,
      });

      setLeadSubmitted(true);
      setShowLeadDrawer(false);

      const confirmMsg: ChatMessage = {
        id: `lead-confirm-${Date.now()}`,
        sender: 'assistant',
        text: `✅ **Cảm ơn Quý khách ${leadName ? leadName : ''}!**
        
Em đã chuyển thông tin số điện thoại **${leadPhone}** cùng toàn bộ yêu cầu tới chuyên viên **${currentConsultant.name} (${currentConsultant.title})**.
Chuyên viên sẽ liên hệ trực tiếp qua điện thoại / Zalo trong vòng **3 phút** để gửi tài liệu chính thức tới Quý khách!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickActions: [
          { label: `💬 Mở Zalo ${currentConsultant.name}`, action: 'zalo' },
          { label: `📞 Gọi ${currentConsultant.phone}`, action: 'call' },
        ],
      };
      setMessages((prev) => [...prev, confirmMsg]);
      setLeadPhone('');
      setLeadName('');
      setLeadNote('');
    } catch (err) {
      console.error('Error submitting lead:', err);
    } finally {
      setLeadSubmitting(false);
    }
  };

  const handleQuickAction = (action: { label: string; action: string; payload?: string }) => {
    if (action.action === 'zalo') {
      window.open(`https://zalo.me/${currentConsultant.zaloPhone.replace(/\s+/g, '')}`, '_blank');
    } else if (action.action === 'call') {
      window.location.href = `tel:${currentConsultant.phoneRaw}`;
    } else if (action.action === 'book') {
      setShowLeadDrawer(true);
    } else if (action.action === 'prompt' && action.payload) {
      handleSendMessage(action.payload);
    }
  };

  const consultantsPool = getActiveConsultants();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:p-6 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div className="bg-[#162031] text-[#F9F7F2] w-full sm:max-w-[490px] h-[92vh] sm:h-[690px] sm:max-h-[85vh] rounded-t-2xl sm:rounded-xl shadow-2xl border border-[#E3C285]/40 flex flex-col overflow-hidden relative">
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
              <p className="text-[11px] text-[#E3C285]/90 flex items-center gap-1">
                <span>🟢 Phản hồi tức thì • Đồng bộ dữ liệu Firestore</span>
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
              <div className="text-[10px] text-emerald-300 truncate font-sans">🟢 {currentConsultant.phone} • {routingReason}</div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={`https://zalo.me/${currentConsultant.zaloPhone.replace(/\s+/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 bg-[#0068FF] hover:bg-blue-500 text-white text-[11px] font-bold rounded-xs flex items-center gap-1 shadow transition"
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

        {/* Lead Capture Drawer */}
        {showLeadDrawer && (
          <div className="bg-[#111c2b] p-3.5 border-b border-[#E3C285]/40 space-y-2.5 shrink-0 animate-in slide-in-from-top duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E3C285] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">support_agent</span>
                Ghi Nhận Nhu Cầu & Nhận Bảng Giá Chi Tiết
              </span>
              <button onClick={() => setShowLeadDrawer(false)} className="text-xs text-gray-400 hover:text-white">
                Đóng
              </button>
            </div>
            <form onSubmit={handleLeadSubmit} className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Họ và tên của Quý khách..."
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="bg-[#182638] text-xs text-white placeholder-gray-400 px-2.5 py-1.5 rounded-sm border border-white/20 focus:border-[#E3C285] focus:outline-hidden"
                />
                <input
                  type="tel"
                  required
                  placeholder="Số điện thoại / Zalo (*)"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  className="bg-[#182638] text-xs text-white placeholder-gray-400 px-2.5 py-1.5 rounded-sm border border-[#E3C285]/50 focus:border-[#E3C285] focus:outline-hidden"
                />
              </div>
              <input
                type="text"
                placeholder="Nhu cầu (VD: Nhận bảng giá căn 3PN Tòa M, xem nhà mẫu...)"
                value={leadNote}
                onChange={(e) => setLeadNote(e.target.value)}
                className="w-full bg-[#182638] text-xs text-white placeholder-gray-400 px-2.5 py-1.5 rounded-sm border border-white/20 focus:border-[#E3C285] focus:outline-hidden"
              />
              <button
                type="submit"
                disabled={leadSubmitting || !leadPhone.trim()}
                className="w-full py-2 bg-[#E3C285] hover:bg-white text-[#162031] font-bold text-xs rounded-sm transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer shadow"
              >
                <span className="material-symbols-outlined text-sm">send</span>
                <span>{leadSubmitting ? 'Đang lưu yêu cầu...' : 'Gửi Yêu Cầu - Chuyên Viên Gọi Trong 3 Phút'}</span>
              </button>
            </form>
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
                  className={`max-w-[88%] rounded-lg p-3.5 space-y-2.5 leading-relaxed ${
                    isBot
                      ? 'bg-[#1b273a] text-gray-100 border border-[#E3C285]/20 shadow-md'
                      : 'bg-[#E3C285] text-[#162031] font-medium ml-auto shadow-md'
                  }`}
                >
                  <div className="whitespace-pre-line text-xs sm:text-sm">
                    {msg.text}
                  </div>

                  {/* Interactive Quick Action Buttons under Bot Response */}
                  {isBot && msg.quickActions && msg.quickActions.length > 0 && (
                    <div className="pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                      {msg.quickActions.map((qa, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleQuickAction(qa)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-[#131d2b] hover:bg-[#E3C285] text-[#E3C285] hover:text-[#162031] rounded-full border border-[#E3C285]/40 transition cursor-pointer flex items-center gap-1 shadow-xs"
                        >
                          {qa.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[10px] pt-1 opacity-70 border-t border-inherit/15">
                    <span>{msg.timestamp}</span>
                    {isBot && (
                      <span className="text-[#E3C285] font-medium flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">verified</span>
                        Maison Privée AI Concierge
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-2.5 items-center text-xs text-gray-300 bg-[#1b273a] p-3 rounded-lg w-fit border border-[#E3C285]/30">
              <span className="material-symbols-outlined text-sm animate-spin text-[#E3C285]">
                progress_activity
              </span>
              <span>AI đang tra cứu dữ liệu dự án & kết nối chuyên viên...</span>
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
            onClick={() => setShowLeadDrawer(true)}
            className="px-2.5 py-1 text-[11px] bg-[#E3C285] hover:bg-white text-[#162031] font-bold rounded-full whitespace-nowrap transition cursor-pointer shrink-0"
          >
            📋 Gửi SĐT Tư Vấn
          </button>
        </div>

        {/* Lead Quick Bar */}
        {!leadSubmitted && !showLeadDrawer && (
          <form
            onSubmit={handleLeadSubmit}
            className="px-3 py-2 bg-[#172232] border-t border-[#E3C285]/20 flex items-center gap-2 shrink-0"
          >
            <span className="material-symbols-outlined text-[#E3C285] text-base shrink-0">
              support_agent
            </span>
            <input
              type="tel"
              placeholder="Nhập SĐT để Chuyên viên gọi lại trong 3 phút..."
              value={leadPhone}
              onChange={(e) => setLeadPhone(e.target.value)}
              className="flex-1 bg-[#0f1722] text-xs text-white placeholder-gray-400 px-2.5 py-1.5 rounded-sm border border-white/15 focus:outline-hidden focus:border-[#E3C285]"
            />
            <button
              type="submit"
              disabled={leadSubmitting || !leadPhone.trim()}
              className="px-3 py-1.5 bg-[#E3C285] text-[#162031] text-xs font-bold rounded-sm hover:bg-white transition disabled:opacity-50 cursor-pointer shrink-0 shadow"
            >
              {leadSubmitting ? '...' : 'Gửi SĐT'}
            </button>
          </form>
        )}

        {/* Input Bar */}
        <div className="p-3 bg-[#0d141f] border-t border-[#E3C285]/30 flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="text"
            placeholder="Hỏi AI về Tòa M, Tòa P, giá bán hoặc nhập SĐT..."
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

