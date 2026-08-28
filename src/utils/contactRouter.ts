import { ConsultantHotline } from '../types';
import { DEFAULT_CONSULTANTS } from '../data/propertyData';

const CONSULTANTS_STORAGE_KEY = 'maison_privee_consultants_config_v1';
const ROUTING_INDEX_KEY = 'maison_privee_routing_rr_index_v1';
const SESSION_ASSIGNED_KEY = 'maison_privee_session_assigned_consultant_v1';

/**
 * Get the current list of consultants (from localStorage cache or default presets)
 */
export function getActiveConsultants(): ConsultantHotline[] {
  try {
    const saved = localStorage.getItem(CONSULTANTS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error reading consultants from localStorage', e);
  }
  return DEFAULT_CONSULTANTS;
}

/**
 * Save updated consultants configuration (from Admin panel)
 */
export function saveActiveConsultants(consultants: ConsultantHotline[]): void {
  try {
    localStorage.setItem(CONSULTANTS_STORAGE_KEY, JSON.stringify(consultants));
  } catch (e) {
    console.error('Error saving consultants to localStorage', e);
  }
}

/**
 * Smart Load Balancing Router:
 * - Directs specific inquiries to domain specialists (Tòa P/VIP vs Tòa M vs Bảng Giá)
 * - Uses Round-Robin / Load Balancing when multiple visitors request general assistance or when traffic is high
 * - Persists the assigned consultant for the visitor's browsing session for continuity
 */
export function routeConsultantByDemand(options?: {
  tower?: 'M' | 'P' | 'ALL';
  messageText?: string;
  forceRotate?: boolean;
}): {
  consultant: ConsultantHotline;
  reason: string;
  isSpecificTower: boolean;
} {
  const consultants = getActiveConsultants().filter((c) => c.status !== 'offline');
  const activePool = consultants.length > 0 ? consultants : DEFAULT_CONSULTANTS;

  // Check if session already has an assigned consultant (unless forced rotation is requested)
  if (!options?.forceRotate) {
    const cachedId = sessionStorage.getItem(SESSION_ASSIGNED_KEY);
    if (cachedId) {
      const found = activePool.find((c) => c.id === cachedId);
      if (found) {
        return {
          consultant: found,
          reason: 'Chuyên viên đã được kết nối và đồng hành cùng quý khách',
          isSpecificTower: false,
        };
      }
    }
  }

  const text = (options?.messageText || '').toLowerCase();
  const tower = options?.tower;

  // 1. Specific Intent for Tower P / Duplex / Penthouse / 4PN / VIP
  if (
    tower === 'P' ||
    text.includes('tòa p') ||
    text.includes('tháp p') ||
    text.includes('privee') ||
    text.includes('privée') ||
    text.includes('4pn') ||
    text.includes('duplex') ||
    text.includes('penthouse') ||
    text.includes('sky mansion')
  ) {
    const specialistP = activePool.find((c) => c.assignedTowers.includes('P') && c.id === 'consultant-1') || activePool[0];
    recordRoutedCall(specialistP.id);
    sessionStorage.setItem(SESSION_ASSIGNED_KEY, specialistP.id);
    return {
      consultant: specialistP,
      reason: 'Chuyên trách Tòa P (Privée), Dinh thự 4PN & Duplex Penthouse',
      isSpecificTower: true,
    };
  }

  // 2. Specific Intent for Tower M / 2PN+1 / 3PN Standard / 3PN Thang Riêng
  if (
    tower === 'M' ||
    text.includes('tòa m') ||
    text.includes('tháp m') ||
    text.includes('maison') ||
    text.includes('2pn') ||
    text.includes('2 phòng ngủ') ||
    text.includes('3pn+pa') ||
    text.includes('3pn tòa m')
  ) {
    const specialistM = activePool.find((c) => c.assignedTowers.includes('M') && c.id === 'consultant-2') || activePool[1] || activePool[0];
    recordRoutedCall(specialistM.id);
    sessionStorage.setItem(SESSION_ASSIGNED_KEY, specialistM.id);
    return {
      consultant: specialistM,
      reason: 'Chuyên trách Tòa M (Maison), Căn 2PN+1, 3PN & Căn Góc Thang Riêng',
      isSpecificTower: true,
    };
  }

  // 3. Specific Intent for Pricing / Policies / Payment / Discounts
  if (
    text.includes('giá') ||
    text.includes('bảng giá') ||
    text.includes('chính sách') ||
    text.includes('chiết khấu') ||
    text.includes('tiến độ') ||
    text.includes('vay') ||
    text.includes('ngân hàng') ||
    text.includes('đặt cọc')
  ) {
    const specialistPricing = activePool.find((c) => c.id === 'consultant-3') || activePool[2] || activePool[0];
    recordRoutedCall(specialistPricing.id);
    sessionStorage.setItem(SESSION_ASSIGNED_KEY, specialistPricing.id);
    return {
      consultant: specialistPricing,
      reason: 'Chuyên trách Bảng Giá Gốc Đợt 1 & Chính Sách Chiết Khấu Độc Quyền',
      isSpecificTower: false,
    };
  }

  // 4. General Traffic Load Balancing (Round-Robin Distribution)
  let currentIndex = 0;
  try {
    const savedIdx = localStorage.getItem(ROUTING_INDEX_KEY);
    if (savedIdx !== null) {
      currentIndex = (parseInt(savedIdx, 10) + 1) % activePool.length;
    }
  } catch (e) {
    currentIndex = Math.floor(Math.random() * activePool.length);
  }

  localStorage.setItem(ROUTING_INDEX_KEY, currentIndex.toString());
  const selectedConsultant = activePool[currentIndex] || activePool[0];
  recordRoutedCall(selectedConsultant.id);
  sessionStorage.setItem(SESSION_ASSIGNED_KEY, selectedConsultant.id);

  return {
    consultant: selectedConsultant,
    reason: 'Hệ thống tự động phân tải chuyên viên sẵn sàng phản hồi nhanh nhất',
    isSpecificTower: false,
  };
}

/**
 * Increment total calls / contacts routed to track traffic metrics
 */
function recordRoutedCall(consultantId: string) {
  try {
    const list = getActiveConsultants();
    const updated = list.map((c) => {
      if (c.id === consultantId) {
        return {
          ...c,
          totalCallsRouted: (c.totalCallsRouted || 0) + 1,
        };
      }
      return c;
    });
    saveActiveConsultants(updated);
  } catch (e) {
    // Ignore metric tracking errors
  }
}
