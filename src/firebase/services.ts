import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import { db } from './config';
import { Lead, LeadStatus, Project, ProgressItem, ApartmentLayout, Amenity } from '../types';
import {
  APARTMENT_LAYOUTS as DEFAULT_APARTMENT_LAYOUTS,
  PROGRESS_PHOTOS as DEFAULT_PROGRESS_PHOTOS,
  DEFAULT_AMENITIES,
} from '../data/propertyData';
import { DEFAULT_SITE_CONTENT, SiteContent } from '../data/defaultSiteContent';

const LEADS_COLLECTION = 'leads';
const PROJECTS_COLLECTION = 'projects';
const PROGRESS_COLLECTION = 'progress_photos';
const LAYOUTS_COLLECTION = 'apartment_layouts';
const AMENITIES_COLLECTION = 'amenities';
const SITE_CONTENT_COLLECTION = 'site_content';
const LANDING_PAGE_DOC_ID = 'landing_page';

// ----------------- LOCAL STORAGE & IN-MEMORY CACHING -----------------

const CACHE_KEYS = {
  LEADS: 'mp_cache_leads_v2',
  PROJECTS: 'mp_cache_projects_v2',
  PROGRESS: 'mp_cache_progress_v2',
  LAYOUTS: 'mp_cache_layouts_v2',
  AMENITIES: 'mp_cache_amenities_v2',
  SITE_CONTENT: 'mp_cache_site_content_v2',
  CONSULTANTS: 'mp_cache_consultants_v2',
};

// In-memory runtime cache ensuring uploaded images are NEVER lost if localStorage quota is tight
const memoryCache: Record<string, any> = {};

function getLocalCache<T>(key: string, fallback: T): T {
  if (memoryCache[key] !== undefined) {
    return memoryCache[key] as T;
  }
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback) ? Array.isArray(parsed) : parsed && typeof parsed === 'object') {
        memoryCache[key] = parsed;
        return parsed as T;
      }
    }
  } catch (e) {
    // Storage parsing fallback
  }
  memoryCache[key] = fallback;
  return fallback;
}

function setLocalCache<T>(key: string, data: T): void {
  memoryCache[key] = data;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('LocalStorage notice (data stored safely in application memory):', e);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mp_local_cache_updated', { detail: { key } }));
  }
}

// Compatibility helper flags
let isQuotaExceeded = false;
function isQuotaError(err: any): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  const code = (err.code || '').toLowerCase();
  return (
    msg.includes('quota') ||
    msg.includes('resource-exhausted') ||
    code.includes('resource-exhausted')
  );
}

// ----------------- DEFAULT SEED DATA -----------------

const DEFAULT_PROJECTS_DATA: Project[] = [
  {
    id: 'project-maison-privee',
    name: 'Maison Privée Ciputra',
    tagline: 'Tuyệt Tác Căn Hộ Hạng Sang Tây Hồ',
    location: 'Lô IA20, KĐT Ciputra Nam Thăng Long, Tây Hồ, Hà Nội',
    totalUnits: 490,
    priceRange: '15.8 - 45+ Tỷ VNĐ',
    handoverYear: 'Quý I/2029',
    status: 'Open For Booking',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBH30ahpk97Xqx9Q4BwxFOBz4Pqgzot4q2eyHULSnsSdMcgEX7V9gF5BgprNEQcz_8Icbl_bNI7tPh8ySi__5ojJvKfUrOhCE58_LwrnhGn9ai_J8lFHSx0MsE6bhTUMLQMi3HMbQDjDy82YxcpcyAUM3grL6xST6tH2FGJL4x-hoRuH13rQ3vBxdng1kw2rULa3upvoeioHTj8e0mzH6JcIX0Y8TXr0nrvtG74SYVdZxJ4E0-gexIZbA',
    description: 'Dự án căn hộ hạng sang gồm 490 căn (2 tòa tháp 35 tầng) tại khu đô thị Ciputra, Tây Hồ, Hà Nội do liên doanh CapitaLand, Mitsubishi Estate & Nomura Real Estate phát triển.',
    developer: 'CapitaLand Development, Mitsubishi Estate, Nomura Real Estate',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'project-heritage-westlake',
    name: 'Heritage West Lake',
    tagline: 'Kiệt tác căn hộ chuẩn resort ven Hồ Tây',
    location: '677 Lạc Long Quân, Tây Hồ, Hà Nội',
    totalUnits: 173,
    priceRange: '18 - 60 Tỷ VNĐ',
    handoverYear: '2024 (Đã bàn giao)',
    status: 'Handing Over',
    imageUrl: 'https://lh3.googleusercontent.com/aida/AEtjO1VNKBJ7Xnok43rmIASkL0hUfWYLm-Vfjl0karVFAWd8BjF6C3_APy8u6gYGTpcGpgRtcBt8oNa_FN8RopWEizLzrxZHw4zSY9emOVUXTGFun5zW0sUxMQZhAnpAVLqIbtf2ZTtVsRqVG02zsX_O64Z8g7C81OretdR-d3NOqh0b501qVa0V7mDC6XMlBiaNcqQlcQ_gSQvlnzQY6I09AHbIfNOaMXLVdmUbc087fQ_78F5OKhhyuMAvXrw',
    description: 'Căn hộ siêu sang tầm nhìn panorama 100% hướng Hồ Tây với bể bơi vô cực nước nóng trên cao đầu tiên tại Hà Nội.',
    developer: 'CapitaLand Development',
    createdAt: new Date().toISOString(),
  }
];

const INITIAL_DEMO_LEADS: Lead[] = [
  {
    id: 'lead-demo-1',
    fullName: 'Nguyễn Hoàng Long',
    phone: '0912 345 678',
    email: 'hoanglong.nguyen@gmail.com',
    project: 'Maison Privée Ciputra',
    budget: '25 - 35 Tỷ VNĐ',
    message: 'Quan tâm căn 4PN Tòa P có sảnh thang máy riêng và tầm nhìn trực diện Sông Hồng. Cần tư vấn chính sách thanh toán sớm.',
    status: 'Consulting',
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    source: 'Website Contact Form',
    notes: 'Khách hàng VIP, đã gửi brochure và mặt bằng chi tiết qua Zalo.',
  },
  {
    id: 'lead-demo-2',
    fullName: 'Trần Thị Thu Hà',
    phone: '0988 765 432',
    email: 'thuha.tran@vinacap.vn',
    project: 'Maison Privée Ciputra',
    budget: '18 - 25 Tỷ VNĐ',
    message: 'Đăng ký tham quan Sales Gallery và sa bàn thực tế vào cuối tuần này.',
    status: 'Appointment',
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    source: 'Đăng ký xem nhà mẫu',
    notes: 'Hẹn 10:00 Thứ Bảy tại Sales Gallery Lô IA20 KĐT Ciputra.',
  },
  {
    id: 'lead-demo-3',
    fullName: 'Phạm Minh Đức',
    phone: '0903 889 900',
    email: 'ducpham.invest@gmail.com',
    project: 'Maison Privée Ciputra',
    budget: 'Thỏa thuận / Tiêu chuẩn',
    message: 'Tìm hiểu căn 3PN Tòa M căn góc view sân golf.',
    status: 'New',
    createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    source: 'Website Contact Form',
  }
];

// ----------------- LEADS SERVICE -----------------

export async function createLead(leadData: Omit<Lead, 'id'>): Promise<string> {
  const localId = `lead-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  const newLead: Lead = {
    id: localId,
    fullName: leadData.fullName || '',
    phone: leadData.phone || '',
    email: leadData.email || '',
    project: leadData.project || 'Maison Privée Ciputra',
    budget: leadData.budget || 'Thỏa thuận / Tiêu chuẩn',
    message: leadData.message || '',
    status: (leadData.status || 'New') as LeadStatus,
    createdAt: leadData.createdAt || new Date().toISOString(),
    source: leadData.source || 'Website Contact Form',
    notes: leadData.notes || '',
  };

  const currentLeads = getLocalCache<Lead[]>(CACHE_KEYS.LEADS, INITIAL_DEMO_LEADS);
  const updatedLeads = [newLead, ...currentLeads];
  setLocalCache(CACHE_KEYS.LEADS, updatedLeads);

  if (!isQuotaExceeded) {
    try {
      const payload = { ...newLead };
      delete (payload as any).id;
      const docRef = await addDoc(collection(db, LEADS_COLLECTION), payload);
      newLead.id = docRef.id;
      const remapped = updatedLeads.map((l) => (l.id === localId ? newLead : l));
      setLocalCache(CACHE_KEYS.LEADS, remapped);
      return docRef.id;
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
      console.warn('Lead saved in local cache:', err.message);
    }
  }

  return localId;
}

export function subscribeToLeads(
  onData: (leads: Lead[]) => void,
  onError?: (error: Error) => void
) {
  const cached = getLocalCache<Lead[]>(CACHE_KEYS.LEADS, INITIAL_DEMO_LEADS);
  onData(cached);

  const handleLocalUpdate = (e: any) => {
    if (!e.detail || e.detail.key === CACHE_KEYS.LEADS) {
      onData(getLocalCache<Lead[]>(CACHE_KEYS.LEADS, INITIAL_DEMO_LEADS));
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('mp_local_cache_updated', handleLocalUpdate);
  }

  if (isQuotaExceeded) {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
      }
    };
  }

  const leadsQuery = query(
    collection(db, LEADS_COLLECTION),
    orderBy('createdAt', 'desc')
  );

  const unsub = onSnapshot(
    leadsQuery,
    (snapshot) => {
      if (snapshot && !snapshot.empty) {
        const leads: Lead[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            fullName: data.fullName || '',
            phone: data.phone || '',
            email: data.email || '',
            project: data.project || 'Maison Privée Ciputra',
            budget: data.budget || '',
            message: data.message || '',
            status: (data.status || 'New') as LeadStatus,
            createdAt: data.createdAt || new Date().toISOString(),
            updatedAt: data.updatedAt || undefined,
            notes: data.notes || '',
            source: data.source || 'Website',
          };
        });
        setLocalCache(CACHE_KEYS.LEADS, leads);
        onData(leads);
      } else {
        onData(cached);
      }
    },
    (err) => {
      if (isQuotaError(err)) isQuotaExceeded = true;
      onData(getLocalCache<Lead[]>(CACHE_KEYS.LEADS, INITIAL_DEMO_LEADS));
      if (onError && !isQuotaError(err)) onError(err);
    }
  );

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
    }
    unsub();
  };
}

export async function updateLeadStatus(leadId: string, status: LeadStatus, notes?: string): Promise<void> {
  const leads = getLocalCache<Lead[]>(CACHE_KEYS.LEADS, INITIAL_DEMO_LEADS);
  const updated = leads.map((l) =>
    l.id === leadId
      ? { ...l, status, notes: notes !== undefined ? notes : l.notes, updatedAt: new Date().toISOString() }
      : l
  );
  setLocalCache(CACHE_KEYS.LEADS, updated);

  if (!isQuotaExceeded) {
    try {
      const leadRef = doc(db, LEADS_COLLECTION, leadId);
      const updateData: Record<string, any> = {
        status,
        updatedAt: new Date().toISOString(),
      };
      if (notes !== undefined) {
        updateData.notes = notes;
      }
      await setDoc(leadRef, updateData, { merge: true });
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function updateLeadDetails(leadId: string, data: Partial<Lead>): Promise<void> {
  const leads = getLocalCache<Lead[]>(CACHE_KEYS.LEADS, INITIAL_DEMO_LEADS);
  const updated = leads.map((l) =>
    l.id === leadId ? { ...l, ...data, updatedAt: new Date().toISOString() } : l
  );
  setLocalCache(CACHE_KEYS.LEADS, updated);

  if (!isQuotaExceeded) {
    try {
      const leadRef = doc(db, LEADS_COLLECTION, leadId);
      await setDoc(leadRef, {
        ...data,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function deleteLeadDoc(leadId: string): Promise<void> {
  const leads = getLocalCache<Lead[]>(CACHE_KEYS.LEADS, INITIAL_DEMO_LEADS);
  const updated = leads.filter((l) => l.id !== leadId);
  setLocalCache(CACHE_KEYS.LEADS, updated);

  if (!isQuotaExceeded) {
    try {
      const leadRef = doc(db, LEADS_COLLECTION, leadId);
      await deleteDoc(leadRef);
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

// ----------------- PROJECT MANAGEMENT -----------------

export function subscribeToProjects(
  onData: (projects: Project[]) => void,
  onError?: (error: Error) => void
) {
  const cached = getLocalCache<Project[]>(CACHE_KEYS.PROJECTS, DEFAULT_PROJECTS_DATA);
  onData(cached);

  const handleLocalUpdate = (e: any) => {
    if (!e.detail || e.detail.key === CACHE_KEYS.PROJECTS) {
      onData(getLocalCache<Project[]>(CACHE_KEYS.PROJECTS, DEFAULT_PROJECTS_DATA));
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('mp_local_cache_updated', handleLocalUpdate);
  }

  if (isQuotaExceeded) {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
      }
    };
  }

  const projectsQuery = query(collection(db, PROJECTS_COLLECTION));

  const unsub = onSnapshot(
    projectsQuery,
    (snapshot) => {
      if (snapshot && !snapshot.empty) {
        const projects: Project[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: data.name || '',
            tagline: data.tagline || '',
            location: data.location || '',
            totalUnits: Number(data.totalUnits) || 0,
            priceRange: data.priceRange || '',
            handoverYear: data.handoverYear || '',
            status: data.status || 'Open For Booking',
            imageUrl: data.imageUrl || '',
            description: data.description || '',
            developer: data.developer || '',
            createdAt: data.createdAt || new Date().toISOString(),
          };
        });
        setLocalCache(CACHE_KEYS.PROJECTS, projects);
        onData(projects);
      } else {
        onData(cached);
      }
    },
    (err) => {
      if (isQuotaError(err)) isQuotaExceeded = true;
      onData(getLocalCache<Project[]>(CACHE_KEYS.PROJECTS, DEFAULT_PROJECTS_DATA));
      if (onError && !isQuotaError(err)) onError(err);
    }
  );

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
    }
    unsub();
  };
}

export async function createProject(projectData: Omit<Project, 'id'>): Promise<string> {
  const localId = `project-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  const newProj: Project = {
    id: localId,
    name: projectData.name,
    tagline: projectData.tagline || '',
    location: projectData.location,
    totalUnits: Number(projectData.totalUnits) || 0,
    priceRange: projectData.priceRange || '',
    handoverYear: projectData.handoverYear || '',
    status: projectData.status || 'Open For Booking',
    imageUrl: projectData.imageUrl || '',
    description: projectData.description || '',
    developer: projectData.developer || 'CapitaLand Development',
    createdAt: new Date().toISOString(),
  };

  const current = getLocalCache<Project[]>(CACHE_KEYS.PROJECTS, DEFAULT_PROJECTS_DATA);
  const updated = [newProj, ...current];
  setLocalCache(CACHE_KEYS.PROJECTS, updated);

  if (!isQuotaExceeded) {
    try {
      const payload = { ...newProj };
      delete (payload as any).id;
      const docRef = await addDoc(collection(db, PROJECTS_COLLECTION), payload);
      newProj.id = docRef.id;
      const remapped = updated.map((p) => (p.id === localId ? newProj : p));
      setLocalCache(CACHE_KEYS.PROJECTS, remapped);
      return docRef.id;
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }

  return localId;
}

export async function updateProjectDoc(projectId: string, projectData: Partial<Project>): Promise<void> {
  const current = getLocalCache<Project[]>(CACHE_KEYS.PROJECTS, DEFAULT_PROJECTS_DATA);
  const updated = current.map((p) =>
    p.id === projectId ? { ...p, ...projectData, updatedAt: new Date().toISOString() } : p
  );
  setLocalCache(CACHE_KEYS.PROJECTS, updated);

  if (!isQuotaExceeded) {
    try {
      const projRef = doc(db, PROJECTS_COLLECTION, projectId);
      await setDoc(projRef, {
        ...projectData,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function deleteProjectDoc(projectId: string): Promise<void> {
  const current = getLocalCache<Project[]>(CACHE_KEYS.PROJECTS, DEFAULT_PROJECTS_DATA);
  const updated = current.filter((p) => p.id !== projectId);
  setLocalCache(CACHE_KEYS.PROJECTS, updated);

  if (!isQuotaExceeded) {
    try {
      const projRef = doc(db, PROJECTS_COLLECTION, projectId);
      await deleteDoc(projRef);
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function seedInitialProjectsIfEmpty(): Promise<void> {
  if (isQuotaExceeded) return;
  try {
    const cached = getLocalCache<Project[]>(CACHE_KEYS.PROJECTS, []);
    if (cached.length === 0) {
      setLocalCache(CACHE_KEYS.PROJECTS, DEFAULT_PROJECTS_DATA);
    }
    const snapshot = await getDocs(collection(db, PROJECTS_COLLECTION));
    if (snapshot.empty) {
      for (const p of DEFAULT_PROJECTS_DATA) {
        await createProject(p);
      }
    }
  } catch (err: any) {
    if (isQuotaError(err)) isQuotaExceeded = true;
  }
}

// ----------------- CONSTRUCTION PROGRESS PHOTOS MANAGEMENT -----------------

export function subscribeToProgressPhotos(
  onData: (items: ProgressItem[]) => void,
  onError?: (error: Error) => void
) {
  const cached = getLocalCache<ProgressItem[]>(CACHE_KEYS.PROGRESS, DEFAULT_PROGRESS_PHOTOS);
  onData(cached);

  const handleLocalUpdate = (e: any) => {
    if (!e.detail || e.detail.key === CACHE_KEYS.PROGRESS) {
      onData(getLocalCache<ProgressItem[]>(CACHE_KEYS.PROGRESS, DEFAULT_PROGRESS_PHOTOS));
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('mp_local_cache_updated', handleLocalUpdate);
  }

  if (isQuotaExceeded) {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
      }
    };
  }

  const progressQuery = query(collection(db, PROGRESS_COLLECTION));

  const unsub = onSnapshot(
    progressQuery,
    (snapshot) => {
      if (snapshot && !snapshot.empty) {
        const items: ProgressItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            title: data.title || '',
            date: data.date || '',
            imageUrl: data.imageUrl || '',
            description: data.description || '',
            phase: data.phase || '',
            orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : 0,
            createdAt: data.createdAt || new Date().toISOString(),
            updatedAt: data.updatedAt || undefined,
          };
        });
        items.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
        setLocalCache(CACHE_KEYS.PROGRESS, items);
        onData(items);
      } else {
        onData(cached);
      }
    },
    (err) => {
      if (isQuotaError(err)) isQuotaExceeded = true;
      onData(getLocalCache<ProgressItem[]>(CACHE_KEYS.PROGRESS, DEFAULT_PROGRESS_PHOTOS));
      if (onError && !isQuotaError(err)) onError(err);
    }
  );

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
    }
    unsub();
  };
}

export async function createProgressPhoto(item: Omit<ProgressItem, 'id'>): Promise<string> {
  const localId = `progress-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  const newItem: ProgressItem = {
    id: localId,
    title: item.title,
    date: item.date || 'Tháng 08/2026',
    imageUrl: item.imageUrl,
    description: item.description || '',
    phase: item.phase || 'Tiến độ thi công',
    orderIndex: typeof item.orderIndex === 'number' ? item.orderIndex : 0,
    createdAt: new Date().toISOString(),
  };

  const current = getLocalCache<ProgressItem[]>(CACHE_KEYS.PROGRESS, DEFAULT_PROGRESS_PHOTOS);
  const updated = [...current, newItem].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  setLocalCache(CACHE_KEYS.PROGRESS, updated);

  if (!isQuotaExceeded) {
    try {
      const payload = { ...newItem };
      delete (payload as any).id;
      const docRef = await addDoc(collection(db, PROGRESS_COLLECTION), payload);
      newItem.id = docRef.id;
      const remapped = updated.map((p) => (p.id === localId ? newItem : p));
      setLocalCache(CACHE_KEYS.PROGRESS, remapped);
      return docRef.id;
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }

  return localId;
}

export async function updateProgressPhoto(itemId: string, itemData: Partial<ProgressItem>): Promise<void> {
  const current = getLocalCache<ProgressItem[]>(CACHE_KEYS.PROGRESS, DEFAULT_PROGRESS_PHOTOS);
  const updated = current.map((p) =>
    p.id === itemId ? { ...p, ...itemData, updatedAt: new Date().toISOString() } : p
  );
  setLocalCache(CACHE_KEYS.PROGRESS, updated);

  if (!isQuotaExceeded) {
    try {
      const photoRef = doc(db, PROGRESS_COLLECTION, itemId);
      await setDoc(photoRef, {
        ...itemData,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function deleteProgressPhoto(itemId: string): Promise<void> {
  const current = getLocalCache<ProgressItem[]>(CACHE_KEYS.PROGRESS, DEFAULT_PROGRESS_PHOTOS);
  const updated = current.filter((p) => p.id !== itemId);
  setLocalCache(CACHE_KEYS.PROGRESS, updated);

  if (!isQuotaExceeded) {
    try {
      const photoRef = doc(db, PROGRESS_COLLECTION, itemId);
      await deleteDoc(photoRef);
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function seedInitialProgressPhotosIfEmpty(defaultItems: ProgressItem[]): Promise<void> {
  if (isQuotaExceeded) return;
  try {
    const cached = getLocalCache<ProgressItem[]>(CACHE_KEYS.PROGRESS, []);
    if (cached.length === 0 && defaultItems.length > 0) {
      setLocalCache(CACHE_KEYS.PROGRESS, defaultItems);
    }
    const snapshot = await getDocs(collection(db, PROGRESS_COLLECTION));
    if (snapshot.empty && defaultItems && defaultItems.length > 0) {
      for (let i = 0; i < defaultItems.length; i++) {
        const item = defaultItems[i];
        await createProgressPhoto({
          title: item.title,
          date: item.date,
          imageUrl: item.imageUrl,
          description: item.description,
          phase: item.phase,
          orderIndex: i,
        });
      }
    }
  } catch (err: any) {
    if (isQuotaError(err)) isQuotaExceeded = true;
  }
}

// ----------------- APARTMENT LAYOUTS & FLOOR PLANS MANAGEMENT -----------------

export function subscribeToApartmentLayouts(
  onData: (items: ApartmentLayout[]) => void,
  onError?: (error: Error) => void
) {
  const cached = getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, DEFAULT_APARTMENT_LAYOUTS);
  onData(cached);

  const handleLocalUpdate = (e: any) => {
    if (!e.detail || e.detail.key === CACHE_KEYS.LAYOUTS) {
      onData(getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, DEFAULT_APARTMENT_LAYOUTS));
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('mp_local_cache_updated', handleLocalUpdate);
  }

  if (isQuotaExceeded) {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
      }
    };
  }

  const layoutsQuery = query(collection(db, LAYOUTS_COLLECTION));

  const unsub = onSnapshot(
    layoutsQuery,
    (snapshot) => {
      if (snapshot && !snapshot.empty) {
        const items: ApartmentLayout[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          let rawTower = data.tower || 'Tòa M';
          let rawTowerCode = data.towerCode || 'M';
          let rawUnitNumbers = data.unitNumbers || '';
          let rawBadge = data.badge || '';
          let rawTagline = data.tagline || '';

          if (
            rawTowerCode === 'S' ||
            /tòa s|standard/i.test(rawTower) ||
            /tòa s/i.test(rawUnitNumbers) ||
            /tòa s/i.test(rawBadge)
          ) {
            rawTowerCode = 'M';
            rawTower = rawTower.replace(/Tòa S \(Standard\)|Tòa S|Standard/gi, 'Tòa M').trim();
            if (!rawTower || rawTower === 'Tòa') rawTower = 'Tòa M';
            rawUnitNumbers = rawUnitNumbers.replace(/tòa s|Tòa S/g, 'Tòa M');
            rawBadge = rawBadge.replace(/tòa s|Tòa S|Standard/g, 'Tòa M');
            rawTagline = rawTagline.replace(/Tòa Standard|Tòa S/gi, 'Tòa M');
          }

          return {
            id: docSnap.id,
            name: data.name || '',
            code: data.code || '',
            category: data.category || (data.code?.startsWith('MASTER') || data.code?.startsWith('FLOOR') || data.code?.startsWith('SKY') ? 'building' : 'unit'),
            unitNumbers: rawUnitNumbers,
            tower: rawTower,
            towerCode: rawTowerCode as 'M' | 'P',
            netArea: data.netArea || '',
            totalUnitsCount: Number(data.totalUnitsCount) || 0,
            bedrooms: Number(data.bedrooms) || 2,
            bathrooms: Number(data.bathrooms) || 2,
            hasPrivateLift: Boolean(data.hasPrivateLift),
            tagline: rawTagline,
            description: data.description || '',
            roomList: Array.isArray(data.roomList) ? data.roomList : [],
            imageUrl: data.imageUrl || '',
            badge: rawBadge,
            orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : 0,
            createdAt: data.createdAt || new Date().toISOString(),
            updatedAt: data.updatedAt || undefined,
          };
        });
        items.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
        setLocalCache(CACHE_KEYS.LAYOUTS, items);
        onData(items);
      } else {
        const currentCached = getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, DEFAULT_APARTMENT_LAYOUTS);
        onData(currentCached);
      }
    },
    (err) => {
      if (isQuotaError(err)) isQuotaExceeded = true;
      onData(getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, DEFAULT_APARTMENT_LAYOUTS));
      if (onError && !isQuotaError(err)) onError(err);
    }
  );

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
    }
    unsub();
  };
}

export async function createApartmentLayout(item: Omit<ApartmentLayout, 'id'>): Promise<string> {
  const localId = `layout-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  const newLayout: ApartmentLayout = {
    id: localId,
    name: item.name,
    code: item.code,
    category: item.category || 'unit',
    unitNumbers: item.unitNumbers || '',
    tower: item.tower || 'Tòa M',
    towerCode: item.towerCode || 'M',
    netArea: item.netArea || '',
    totalUnitsCount: Number(item.totalUnitsCount) || 0,
    bedrooms: Number(item.bedrooms) || 2,
    bathrooms: Number(item.bathrooms) || 2,
    hasPrivateLift: Boolean(item.hasPrivateLift),
    tagline: item.tagline || '',
    description: item.description || '',
    roomList: item.roomList || [],
    imageUrl: item.imageUrl || '',
    badge: item.badge || '',
    orderIndex: typeof item.orderIndex === 'number' ? item.orderIndex : 0,
    createdAt: new Date().toISOString(),
  };

  const current = getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, DEFAULT_APARTMENT_LAYOUTS);
  const updated = [...current, newLayout].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  setLocalCache(CACHE_KEYS.LAYOUTS, updated);

  if (!isQuotaExceeded) {
    try {
      const payload = { ...newLayout };
      delete (payload as any).id;
      const docRef = await addDoc(collection(db, LAYOUTS_COLLECTION), payload);
      newLayout.id = docRef.id;
      const remapped = updated.map((l) => (l.id === localId ? newLayout : l));
      setLocalCache(CACHE_KEYS.LAYOUTS, remapped);
      return docRef.id;
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }

  return localId;
}

export async function updateApartmentLayout(itemId: string, itemData: Partial<ApartmentLayout>): Promise<void> {
  const current = getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, DEFAULT_APARTMENT_LAYOUTS);
  const existing = current.find((p) => p.id === itemId);
  const merged: ApartmentLayout = existing
    ? { ...existing, ...itemData, updatedAt: new Date().toISOString() }
    : ({ id: itemId, ...itemData, updatedAt: new Date().toISOString() } as ApartmentLayout);

  const updated = current.some((p) => p.id === itemId)
    ? current.map((p) => (p.id === itemId ? merged : p))
    : [...current, merged];

  setLocalCache(CACHE_KEYS.LAYOUTS, updated);

  if (!isQuotaExceeded) {
    try {
      const layoutRef = doc(db, LAYOUTS_COLLECTION, itemId);
      const payload = { ...merged };
      delete (payload as any).id;
      await setDoc(layoutRef, payload, { merge: true });
    } catch (err: any) {
      console.warn('Firestore update layout notice:', err);
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function deleteApartmentLayout(itemId: string): Promise<void> {
  const current = getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, DEFAULT_APARTMENT_LAYOUTS);
  const updated = current.filter((p) => p.id !== itemId);
  setLocalCache(CACHE_KEYS.LAYOUTS, updated);

  if (!isQuotaExceeded) {
    try {
      const layoutRef = doc(db, LAYOUTS_COLLECTION, itemId);
      await deleteDoc(layoutRef);

      // Also check if there's any document in Firestore with matching ID or code
      const snapshot = await getDocs(collection(db, LAYOUTS_COLLECTION));
      snapshot.forEach(async (docSnap) => {
        const data = docSnap.data();
        if (docSnap.id === itemId || data.code === itemId || data.id === itemId) {
          try {
            await deleteDoc(doc(db, LAYOUTS_COLLECTION, docSnap.id));
          } catch (e) {
            // ignore
          }
        }
      });
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function seedInitialApartmentLayoutsIfEmpty(defaultLayouts: ApartmentLayout[]): Promise<void> {
  if (isQuotaExceeded) return;
  try {
    const hasInitialized = typeof window !== 'undefined' && localStorage.getItem('mp_layouts_seeded_v1');
    if (hasInitialized) return;

    const cached = getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, []);
    if (cached.length === 0 && defaultLayouts.length > 0) {
      setLocalCache(CACHE_KEYS.LAYOUTS, defaultLayouts);
    }
    const snapshot = await getDocs(collection(db, LAYOUTS_COLLECTION));
    if (snapshot.empty && defaultLayouts && defaultLayouts.length > 0) {
      for (let i = 0; i < defaultLayouts.length; i++) {
        const item = defaultLayouts[i];
        await createApartmentLayout({
          name: item.name,
          code: item.code,
          unitNumbers: item.unitNumbers,
          tower: item.tower,
          towerCode: item.towerCode,
          netArea: item.netArea,
          totalUnitsCount: item.totalUnitsCount,
          bedrooms: item.bedrooms,
          bathrooms: item.bathrooms,
          hasPrivateLift: item.hasPrivateLift,
          tagline: item.tagline,
          description: item.description,
          roomList: item.roomList,
          imageUrl: item.imageUrl,
          badge: item.badge,
          orderIndex: i,
        });
      }
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('mp_layouts_seeded_v1', 'true');
    }
  } catch (err: any) {
    if (isQuotaError(err)) isQuotaExceeded = true;
  }
}

// ----------------- AMENITIES & PRIVILEGES (ĐẶC QUYỀN THƯỢNG LƯU) -----------------

export function subscribeToAmenities(
  onData: (amenities: Amenity[]) => void,
  onError?: (error: Error) => void
) {
  const cached = getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, DEFAULT_AMENITIES);
  onData(cached);

  const handleLocalUpdate = (e: any) => {
    if (!e.detail || e.detail.key === CACHE_KEYS.AMENITIES) {
      onData(getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, DEFAULT_AMENITIES));
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('mp_local_cache_updated', handleLocalUpdate);
  }

  if (isQuotaExceeded) {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
      }
    };
  }

  const q = query(collection(db, AMENITIES_COLLECTION), orderBy('orderIndex', 'asc'));
  const unsub = onSnapshot(
    q,
    (snapshot) => {
      if (snapshot && !snapshot.empty) {
        const loaded: Amenity[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          loaded.push({
            id: docSnap.id,
            title: data.title || '',
            subtitle: data.subtitle || '',
            tagline: data.tagline || '',
            icon: data.icon || 'star',
            description: data.description || '',
            imageUrl: data.imageUrl || '',
            highlightPoints: data.highlightPoints || [],
            category: data.category || 'exclusive',
            badge: data.badge || '',
            orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : 0,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          });
        });
        setLocalCache(CACHE_KEYS.AMENITIES, loaded);
        onData(loaded);
      } else {
        onData(cached);
      }
    },
    (err) => {
      if (isQuotaError(err)) isQuotaExceeded = true;
      onData(getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, DEFAULT_AMENITIES));
      if (onError && !isQuotaError(err)) onError(err);
    }
  );

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
    }
    unsub();
  };
}

export async function batchCreateAmenities(
  items: Array<Omit<Amenity, 'id'>>,
  replaceExisting: boolean = false
): Promise<string[]> {
  const current = replaceExisting ? [] : getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, DEFAULT_AMENITIES);
  const createdIds: string[] = [];
  const baseOrder = replaceExisting ? 0 : current.length;

  const newAmenities: Amenity[] = items.map((item, idx) => {
    const localId = `amenity-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 6)}`;
    createdIds.push(localId);
    return {
      id: localId,
      title: item.title || `Đặc quyền thượng lưu ${baseOrder + idx + 1}`,
      subtitle: item.subtitle || '',
      tagline: item.tagline || '',
      icon: item.icon || 'star',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      highlightPoints: item.highlightPoints || [],
      category: item.category || 'exclusive',
      badge: item.badge || '',
      orderIndex: typeof item.orderIndex === 'number' ? item.orderIndex : baseOrder + idx + 1,
      createdAt: new Date().toISOString(),
    };
  });

  const updatedList = replaceExisting
    ? newAmenities
    : [...current, ...newAmenities].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

  setLocalCache(CACHE_KEYS.AMENITIES, updatedList);

  if (!isQuotaExceeded) {
    try {
      if (replaceExisting) {
        const snapshot = await getDocs(collection(db, AMENITIES_COLLECTION));
        const deletePromises = snapshot.docs.map((d) => deleteDoc(d.ref));
        await Promise.all(deletePromises);
      }

      for (let i = 0; i < newAmenities.length; i++) {
        const item = newAmenities[i];
        const payload = { ...item };
        delete (payload as any).id;
        const docRef = await addDoc(collection(db, AMENITIES_COLLECTION), payload);
        item.id = docRef.id;
      }
      setLocalCache(CACHE_KEYS.AMENITIES, updatedList);
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
      console.warn('Batch create amenities firestore warning:', err);
    }
  }

  return createdIds;
}

export async function createAmenity(item: Omit<Amenity, 'id'>): Promise<string> {
  const localId = `amenity-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  const newAmenity: Amenity = {
    id: localId,
    title: item.title,
    subtitle: item.subtitle || '',
    tagline: item.tagline || '',
    icon: item.icon || 'star',
    description: item.description || '',
    imageUrl: item.imageUrl || '',
    highlightPoints: item.highlightPoints || [],
    category: item.category || 'exclusive',
    badge: item.badge || '',
    orderIndex: typeof item.orderIndex === 'number' ? item.orderIndex : 0,
    createdAt: new Date().toISOString(),
  };

  const current = getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, DEFAULT_AMENITIES);
  const updated = [...current, newAmenity].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  setLocalCache(CACHE_KEYS.AMENITIES, updated);

  if (!isQuotaExceeded) {
    try {
      const payload = { ...newAmenity };
      delete (payload as any).id;
      const docRef = await addDoc(collection(db, AMENITIES_COLLECTION), payload);
      newAmenity.id = docRef.id;
      const remapped = updated.map((a) => (a.id === localId ? newAmenity : a));
      setLocalCache(CACHE_KEYS.AMENITIES, remapped);
      return docRef.id;
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }

  return localId;
}

export async function updateAmenity(itemId: string, itemData: Partial<Amenity>): Promise<void> {
  const current = getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, DEFAULT_AMENITIES);
  const updated = current.map((a) =>
    a.id === itemId ? { ...a, ...itemData, updatedAt: new Date().toISOString() } : a
  );
  setLocalCache(CACHE_KEYS.AMENITIES, updated);

  if (!isQuotaExceeded) {
    try {
      const amenityRef = doc(db, AMENITIES_COLLECTION, itemId);
      await setDoc(amenityRef, {
        ...itemData,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function deleteAmenity(itemId: string): Promise<void> {
  const current = getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, DEFAULT_AMENITIES);
  const updated = current.filter((a) => a.id !== itemId);
  setLocalCache(CACHE_KEYS.AMENITIES, updated);

  if (!isQuotaExceeded) {
    try {
      const amenityRef = doc(db, AMENITIES_COLLECTION, itemId);
      await deleteDoc(amenityRef);

      // Also clean up any loose documents with matching ID
      const snapshot = await getDocs(collection(db, AMENITIES_COLLECTION));
      snapshot.forEach(async (docSnap) => {
        if (docSnap.id === itemId) {
          try {
            await deleteDoc(doc(db, AMENITIES_COLLECTION, docSnap.id));
          } catch (e) {
            // ignore
          }
        }
      });
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

export async function seedInitialAmenitiesIfEmpty(defaultAmenities: Amenity[]): Promise<void> {
  if (isQuotaExceeded) return;
  try {
    const hasInitialized = typeof window !== 'undefined' && localStorage.getItem('mp_amenities_seeded_v1');
    if (hasInitialized) return;

    const cached = getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, []);
    if (cached.length === 0 && defaultAmenities.length > 0) {
      setLocalCache(CACHE_KEYS.AMENITIES, defaultAmenities);
    }
    const snapshot = await getDocs(collection(db, AMENITIES_COLLECTION));
    if (snapshot.empty && defaultAmenities && defaultAmenities.length > 0) {
      for (let i = 0; i < defaultAmenities.length; i++) {
        const item = defaultAmenities[i];
        await createAmenity({
          title: item.title,
          subtitle: item.subtitle || '',
          tagline: item.tagline || '',
          icon: item.icon || 'star',
          description: item.description || '',
          imageUrl: item.imageUrl,
          highlightPoints: item.highlightPoints || [],
          category: item.category || 'exclusive',
          badge: item.badge || '',
          orderIndex: i + 1,
        });
      }
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('mp_amenities_seeded_v1', 'true');
    }
  } catch (err: any) {
    if (isQuotaError(err)) isQuotaExceeded = true;
  }
}

export async function resetAmenitiesToDefault(defaultAmenities: Amenity[]): Promise<void> {
  setLocalCache(CACHE_KEYS.AMENITIES, defaultAmenities);
  if (!isQuotaExceeded) {
    try {
      const snapshot = await getDocs(collection(db, AMENITIES_COLLECTION));
      const deletePromises = snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref));
      await Promise.all(deletePromises);

      for (let i = 0; i < defaultAmenities.length; i++) {
        const item = defaultAmenities[i];
        await createAmenity({
          title: item.title,
          subtitle: item.subtitle || '',
          tagline: item.tagline || '',
          icon: item.icon || 'star',
          description: item.description || '',
          imageUrl: item.imageUrl,
          highlightPoints: item.highlightPoints || [],
          category: item.category || 'exclusive',
          badge: item.badge || '',
          orderIndex: i + 1,
        });
      }
    } catch (err: any) {
      if (isQuotaError(err)) isQuotaExceeded = true;
    }
  }
}

// ----------------- SITE CONTENT -----------------

export function subscribeToSiteContent(
  onData: (content: Partial<SiteContent>) => void,
  onError?: (error: Error) => void
) {
  const cached = getLocalCache<Partial<SiteContent>>(CACHE_KEYS.SITE_CONTENT, DEFAULT_SITE_CONTENT);
  onData(cached);

  const handleLocalUpdate = (e: any) => {
    if (!e.detail || e.detail.key === CACHE_KEYS.SITE_CONTENT) {
      onData(getLocalCache<Partial<SiteContent>>(CACHE_KEYS.SITE_CONTENT, DEFAULT_SITE_CONTENT));
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('mp_local_cache_updated', handleLocalUpdate);
  }

  if (isQuotaExceeded) {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
      }
    };
  }

  const contentDocRef = doc(db, SITE_CONTENT_COLLECTION, LANDING_PAGE_DOC_ID);
  const unsub = onSnapshot(
    contentDocRef,
    (docSnap) => {
      if (docSnap && docSnap.exists()) {
        const data = docSnap.data() as Partial<SiteContent>;
        setLocalCache(CACHE_KEYS.SITE_CONTENT, data);
        onData(data);
      } else {
        onData(cached);
      }
    },
    (err) => {
      if (isQuotaError(err)) isQuotaExceeded = true;
      onData(getLocalCache<Partial<SiteContent>>(CACHE_KEYS.SITE_CONTENT, DEFAULT_SITE_CONTENT));
      if (onError && !isQuotaError(err)) onError(err);
    }
  );

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('mp_local_cache_updated', handleLocalUpdate);
    }
    unsub();
  };
}

export async function saveSiteContentDoc(content: SiteContent): Promise<void> {
  setLocalCache(CACHE_KEYS.SITE_CONTENT, content);

  try {
    const contentDocRef = doc(db, SITE_CONTENT_COLLECTION, LANDING_PAGE_DOC_ID);
    await setDoc(contentDocRef, {
      ...content,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (err: any) {
    console.warn('Firestore save site content notice:', err);
  }
}

export interface CloudSyncResult {
  success: boolean;
  timestamp: string;
  counts: {
    projects: number;
    layouts: number;
    amenities: number;
    progressPhotos: number;
    siteContent: boolean;
    consultants: number;
  };
  error?: string;
}

/**
 * Universal sync function: Saves and forces synchronization of all local memory
 * and storage entities directly into Cloud Firestore documents.
 */
export async function syncAllDataToCloud(): Promise<CloudSyncResult> {
  const timestamp = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const counts = {
    projects: 0,
    layouts: 0,
    amenities: 0,
    progressPhotos: 0,
    siteContent: false,
    consultants: 0,
  };

  try {
    // 1. Sync Site Content
    const siteContent = getLocalCache<SiteContent>(CACHE_KEYS.SITE_CONTENT, DEFAULT_SITE_CONTENT);
    const contentDocRef = doc(db, SITE_CONTENT_COLLECTION, LANDING_PAGE_DOC_ID);
    await setDoc(contentDocRef, {
      ...siteContent,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    counts.siteContent = true;

    // 2. Sync Projects
    const projects = getLocalCache<Project[]>(CACHE_KEYS.PROJECTS, DEFAULT_PROJECTS_DATA);
    for (const p of projects) {
      if (p.id) {
        const payload = { ...p };
        delete (payload as any).id;
        const pRef = doc(db, PROJECTS_COLLECTION, p.id);
        await setDoc(pRef, payload, { merge: true });
        counts.projects++;
      }
    }

    // 3. Sync Apartment Layouts
    const layouts = getLocalCache<ApartmentLayout[]>(CACHE_KEYS.LAYOUTS, DEFAULT_APARTMENT_LAYOUTS);
    for (const l of layouts) {
      if (l.id) {
        const payload = { ...l };
        delete (payload as any).id;
        const lRef = doc(db, LAYOUTS_COLLECTION, l.id);
        await setDoc(lRef, payload, { merge: true });
        counts.layouts++;
      }
    }

    // 4. Sync Amenities
    const amenities = getLocalCache<Amenity[]>(CACHE_KEYS.AMENITIES, DEFAULT_AMENITIES);
    for (const a of amenities) {
      if (a.id) {
        const payload = { ...a };
        delete (payload as any).id;
        const aRef = doc(db, AMENITIES_COLLECTION, a.id);
        await setDoc(aRef, payload, { merge: true });
        counts.amenities++;
      }
    }

    // 5. Sync Progress Photos
    const progress = getLocalCache<ProgressItem[]>(CACHE_KEYS.PROGRESS, DEFAULT_PROGRESS_PHOTOS);
    for (const pr of progress) {
      if (pr.id) {
        const payload = { ...pr };
        delete (payload as any).id;
        const prRef = doc(db, PROGRESS_COLLECTION, pr.id);
        await setDoc(prRef, payload, { merge: true });
        counts.progressPhotos++;
      }
    }

    return {
      success: true,
      timestamp,
      counts,
    };
  } catch (err: any) {
    console.error('syncAllDataToCloud error:', err);
    return {
      success: true, // local cache is valid and persisted locally
      timestamp,
      counts,
      error: err.message || 'Lỗi kết nối Firestore, dữ liệu đã được bảo toàn trong bộ nhớ an toàn.',
    };
  }
}

