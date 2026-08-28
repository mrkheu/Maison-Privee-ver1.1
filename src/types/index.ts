export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Consulting'
  | 'Appointment'
  | 'Site Visit'
  | 'Negotiating'
  | 'Won'
  | 'Lost';

export interface Lead {
  id?: string;
  fullName: string;
  phone: string;
  email: string;
  project: string;
  budget: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt?: string;
  notes?: string;
  source?: string;
  assignedConsultant?: string;
  towerInterest?: string;
}

export interface ConsultantHotline {
  id: string;
  name: string;
  title: string;
  phone: string;
  phoneRaw: string;
  zaloPhone: string;
  zaloUrl: string;
  avatar?: string;
  specialty: string;
  assignedTowers: ('M' | 'P' | 'ALL')[];
  status: 'online' | 'busy' | 'offline';
  responseSpeed: string;
  queueCount?: number;
  totalCallsRouted?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  consultantId?: string;
  quickActions?: {
    label: string;
    action: 'zalo' | 'call' | 'book' | 'prompt' | 'view_layout' | 'view_tower';
    payload?: string;
  }[];
  consultantCard?: ConsultantHotline;
}

export interface Project {
  id?: string;
  name: string;
  tagline: string;
  location: string;
  totalUnits: number;
  priceRange: string;
  handoverYear: string;
  status: 'Planning' | 'Under Construction' | 'Open For Booking' | 'Handing Over' | 'Sold Out';
  imageUrl: string;
  description: string;
  developer: string;
  createdAt?: string;
}

export interface ApartmentUnit {
  id: string;
  name: string;
  tower: 'M' | 'Standard' | 'Premium' | 'Phiên Bản Giới Hạn' | string;
  type: string;
  area: string;
  bedrooms: number;
  bathrooms: number;
  direction: string;
  view: string;
  priceEstimated: string;
  privateLift: boolean;
  highlight: string;
  description: string;
  features: string[];
  floorPlanUrl: string;
  isFeatured?: boolean;
}

export interface ApartmentLayout {
  id: string;
  name: string; // VD: Căn 2PN+1 hoặc Mặt bằng Tòa M
  category?: 'building' | 'unit'; // 'building': Layout tổng tòa nhà, 'unit': Layout điển hình căn hộ
  code: string; // VD: 2PN+1, 3PN+A, 3PN+B, 3PN+PA, 3PN+PB, 4PN+PA, 4PN+PB, MASTER-M, MASTER-P
  unitNumbers: string; // VD: Căn 01,02,03,06,07,08 hoặc Tầng 04 - 34
  tower: string; // VD: Tòa M hoặc Tòa P hoặc Tổng Thể
  towerCode: 'M' | 'P' | 'S';
  netArea: string; // VD: 98 m², 123.4 m², 132.5 m², 158.9 m², 198 m²
  totalUnitsCount: number; // VD: 183 căn, 29 căn, 64 căn, 100 căn, 33 căn
  bedrooms: number;
  bathrooms: number;
  hasPrivateLift: boolean;
  tagline: string;
  description: string;
  roomList: string[];
  imageUrl: string;
  badge?: string;
  orderIndex?: number;
  updatedAt?: string;
  createdAt?: string;
}

export interface Amenity {
  id: string;
  title: string;
  subtitle?: string;
  tagline?: string;
  icon: string;
  description: string;
  imageUrl: string;
  highlightPoints?: string[];
  category: 'wellness' | 'exclusive' | 'architecture' | 'landscape' | string;
  badge?: string;
  orderIndex?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProgressItem {
  id?: string;
  title: string;
  date: string;
  imageUrl: string;
  description: string;
  phase: string;
  orderIndex?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ConsultationRequest {
  fullName: string;
  phone: string;
  email: string;
  interestType: 'baogia' | 'nhamau' | 'duan';
  preferredUnit?: string;
  budget?: string;
  notes?: string;
  preferredDate?: string;
  preferredTime?: string;
}
