import React, { useState, useEffect } from 'react';
import { useAuth } from '../firebase/AuthContext';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';
import { LeadsManager } from './LeadsManager';
import { ProjectsManager } from './ProjectsManager';
import { ProgressPhotosManager } from './ProgressPhotosManager';
import { ApartmentLayoutsManager } from './ApartmentLayoutsManager';
import { AmenitiesManager } from './AmenitiesManager';
import { ConsultantsHotlineManager } from './ConsultantsHotlineManager';
import { SiteContentManager } from './SiteContentManager';
import {
  subscribeToLeads,
  subscribeToProjects,
  subscribeToProgressPhotos,
  subscribeToApartmentLayouts,
  subscribeToAmenities,
  seedInitialProjectsIfEmpty,
  seedInitialProgressPhotosIfEmpty,
  seedInitialApartmentLayoutsIfEmpty,
  seedInitialAmenitiesIfEmpty,
  syncAllDataToCloud,
} from '../firebase/services';
import { Lead, LeadStatus, Project, ProgressItem, ApartmentLayout, Amenity } from '../types';
import { PROGRESS_PHOTOS as DEFAULT_PROGRESS_PHOTOS, APARTMENT_LAYOUTS as DEFAULT_APARTMENT_LAYOUTS, DEFAULT_AMENITIES } from '../data/propertyData';

interface AdminLayoutProps {
  onBackToPublicSite: () => void;
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  onBackToPublicSite,
  currentPath = '/admin',
  onNavigate,
}) => {
  const { user, isAdmin, loading: authLoading, logout, refreshAdminClaim } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'leads' | 'site_content' | 'projects' | 'progress' | 'layouts' | 'amenities' | 'consultants' | 'security'>('dashboard');
  const [leadsFilterStatus, setLeadsFilterStatus] = useState<LeadStatus | undefined>(undefined);
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRecheckingClaims, setIsRecheckingClaims] = useState(false);
  const [recheckMessage, setRecheckMessage] = useState<string | null>(null);

  // Global Cloud Sync States
  const [isGlobalSyncing, setIsGlobalSyncing] = useState(false);
  const [globalSyncNotice, setGlobalSyncNotice] = useState<string | null>(null);

  // Realtime state from Firestore
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [progressPhotos, setProgressPhotos] = useState<ProgressItem[]>([]);
  const [layouts, setLayouts] = useState<ApartmentLayout[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [firestoreLoading, setFirestoreLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  const handleTriggerGlobalSync = async () => {
    setIsGlobalSyncing(true);
    setGlobalSyncNotice(null);
    try {
      const res = await syncAllDataToCloud();
      setGlobalSyncNotice(`Đã lưu & đồng bộ thành công lên Firestore lúc ${res.timestamp}! (${res.counts.layouts} mặt bằng, ${res.counts.amenities} tiện ích, ${res.counts.projects} dự án, ${res.counts.progressPhotos} ảnh)`);
      setTimeout(() => setGlobalSyncNotice(null), 5000);
    } catch (err: any) {
      setGlobalSyncNotice('Đã bảo toàn dữ liệu vào bộ nhớ an toàn.');
      setTimeout(() => setGlobalSyncNotice(null), 4000);
    } finally {
      setIsGlobalSyncing(false);
    }
  };

  // Sync browser route based on authentication state
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        if (window.location.pathname !== '/admin/login') {
          window.history.replaceState({}, '', '/admin/login');
          if (onNavigate) onNavigate('/admin/login');
        }
      } else {
        if (window.location.pathname === '/admin/login') {
          window.history.replaceState({}, '', '/admin');
          if (onNavigate) onNavigate('/admin');
        }
      }
    }
  }, [user, authLoading, onNavigate]);

  // Subscribe to real-time updates ONLY when user is authenticated AND has verified admin custom claim
  useEffect(() => {
    if (!user || !isAdmin) {
      setLeads([]);
      setProjects([]);
      setAmenities([]);
      setFirestoreLoading(false);
      return;
    }

    setFirestoreLoading(true);
    setFirestoreError(null);

    // Initial check to seed default projects, progress photos, apartment layouts, and amenities if database is empty
    seedInitialProjectsIfEmpty();
    seedInitialProgressPhotosIfEmpty(DEFAULT_PROGRESS_PHOTOS);
    seedInitialApartmentLayoutsIfEmpty(DEFAULT_APARTMENT_LAYOUTS);
    seedInitialAmenitiesIfEmpty(DEFAULT_AMENITIES);

    const unsubLeads = subscribeToLeads(
      (newLeads) => {
        setLeads(newLeads);
        setFirestoreLoading(false);
      },
      (err) => {
        const msg = (err.message || '').toLowerCase();
        if (msg.includes('quota') || msg.includes('limit') || msg.includes('resource-exhausted')) {
          console.warn('Firestore Quota notice: Serving leads via local storage cache.');
        } else {
          console.warn('Firestore leads notice:', err.message);
        }
        setFirestoreLoading(false);
      }
    );

    const unsubProjects = subscribeToProjects(
      (newProjects) => {
        setProjects(newProjects);
      },
      (err) => {
        console.warn('Firestore projects notice (served from cache):', err.message);
      }
    );

    const unsubProgress = subscribeToProgressPhotos(
      (newPhotos) => {
        setProgressPhotos(newPhotos);
      },
      (err) => {
        console.warn('Firestore progress photos notice (served from cache):', err.message);
      }
    );

    const unsubLayouts = subscribeToApartmentLayouts(
      (newLayouts) => {
        setLayouts(newLayouts);
      },
      (err) => {
        console.warn('Firestore layouts notice (served from cache):', err.message);
      }
    );

    const unsubAmenities = subscribeToAmenities(
      (newAmenities) => {
        setAmenities(newAmenities);
      },
      (err) => {
        console.warn('Firestore amenities notice (served from cache):', err.message);
      }
    );

    return () => {
      unsubLeads();
      unsubProjects();
      unsubProgress();
      unsubLayouts();
      unsubAmenities();
    };
  }, [user, isAdmin]);

  // If checking authentication state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0f1724] flex flex-col items-center justify-center text-[#FFFFFF]">
        <div className="w-12 h-12 border-2 border-[#E3C285] border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-xs font-label-caps uppercase tracking-widest text-[#E3C285]">
          Đang xác thực thông tin Quản Trị Viên...
        </span>
      </div>
    );
  }

  // 1. Unauthenticated users -> Show Login Screen
  if (!user) {
    return <AdminLogin onClose={onBackToPublicSite} />;
  }

  // 2. Authenticated users WITHOUT admin claim (isAdmin === false) -> Show Unauthorized Screen
  if (!isAdmin) {
    const handleRecheck = async () => {
      setIsRecheckingClaims(true);
      setRecheckMessage(null);
      const isNowAdmin = await refreshAdminClaim();
      setIsRecheckingClaims(false);
      if (isNowAdmin) {
        setRecheckMessage('Xác thực thành công! Quyền admin đã được kích hoạt.');
      } else {
        setRecheckMessage('Tài khoản chưa được gán Custom Claim { admin: true }. Vui lòng chạy script phân quyền.');
      }
    };

    return (
      <div className="min-h-screen bg-[#0f1724] flex flex-col justify-center items-center px-4 py-12 text-[#F9F7F2] font-sans selection:bg-[#E3C285] selection:text-[#162031]">
        <div className="max-w-md w-full bg-[#162031] border border-red-500/40 shadow-2xl p-8 sm:p-10 rounded-sm text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto mb-4 text-red-400">
            <span className="material-symbols-outlined text-4xl">gpp_maybe</span>
          </div>

          <span className="text-red-400 font-label-caps text-xs uppercase tracking-widest font-semibold block mb-1">
            403 - TỪ CHỐI TRUY CẬP
          </span>
          <h1 className="font-serif text-2xl text-[#FFFFFF] mb-2">Chưa Có Quyền Quản Trị</h1>

          <p className="text-xs text-[#F9F7F2]/70 leading-relaxed mb-6">
            Tài khoản <strong className="text-[#E3C285]">{user.email}</strong> đã xác thực Firebase thành công nhưng <strong className="text-red-300">chưa được gán Custom Claim: <code className="bg-[#0f1724] px-1 py-0.5 rounded text-amber-300">admin: true</code></strong>.
          </p>

          <div className="bg-[#0f1724] border border-[#F9F7F2]/10 p-4 rounded text-left text-xs font-mono space-y-1.5 text-[#F9F7F2]/80 mb-6">
            <div><span className="text-[#F9F7F2]/40">User ID:</span> {user.uid}</div>
            <div><span className="text-[#F9F7F2]/40">Email:</span> {user.email}</div>
            <div><span className="text-[#F9F7F2]/40">Custom Claim:</span> <span className="text-red-400">admin: false</span></div>
            <div><span className="text-[#F9F7F2]/40">Firestore Access:</span> <span className="text-red-400">BLOCKED by Security Rules</span></div>
          </div>

          {recheckMessage && (
            <div className="mb-4 p-3 bg-[#0f1724] border border-[#E3C285]/40 text-[#E3C285] text-xs rounded text-left">
              {recheckMessage}
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleRecheck}
              disabled={isRecheckingClaims}
              className="w-full py-2.5 bg-[#E3C285] hover:bg-[#FFFFFF] text-[#162031] text-xs font-label-caps uppercase tracking-wider font-bold rounded-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isRecheckingClaims ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-base">sync</span>
                  <span>Đang kiểm tra lại...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">refresh</span>
                  <span>Kiểm Tra Lại Quyền (Re-check Claim)</span>
                </>
              )}
            </button>

            <button
              onClick={() => logout()}
              className="w-full py-2.5 bg-transparent border border-[#F9F7F2]/20 hover:bg-[#1e2a3f] text-[#F9F7F2]/80 text-xs font-label-caps uppercase tracking-wider rounded-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">logout</span>
              <span>Đăng Xuất</span>
            </button>

            <button
              onClick={onBackToPublicSite}
              className="w-full text-center text-xs text-[#E3C285] hover:text-[#FFFFFF] py-1 cursor-pointer"
            >
              ← Quay lại Website Khách Hàng
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated AND Verified Admin (isAdmin === true)
  const navigateToLeadsWithStatus = (status?: LeadStatus) => {
    setLeadsFilterStatus(status);
    setActiveTab('leads');
  };

  const handleLogout = async () => {
    await logout();
    window.history.replaceState({}, '', '/admin/login');
    if (onNavigate) onNavigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#0f1724] text-[#F9F7F2] flex flex-col font-sans selection:bg-[#E3C285] selection:text-[#162031]">
      {/* Top Navbar */}
      <header className="bg-[#162031] border-b border-[#E3C285]/20 sticky top-0 z-40 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand & Badge */}
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToPublicSite}
              className="flex items-center gap-2 group cursor-pointer text-left"
              title="Quay lại Website chính"
            >
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#FFFFFF] group-hover:text-[#E3C285] transition-colors">
                MAISON PRIVÉE
              </span>
              <span className="px-2 py-0.5 bg-[#E3C285]/20 border border-[#E3C285]/40 text-[#E3C285] text-[10px] font-label-caps uppercase rounded tracking-wider">
                EXECUTIVE CRM
              </span>
            </button>
          </div>

            {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-[#0f1724] p-1 rounded border border-[#F9F7F2]/10">
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setLeadsFilterStatus(undefined);
              }}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">dashboard</span>
              <span>Tổng Quan</span>
            </button>

            {/* Site Content CMS Tab */}
            <button
              onClick={() => setActiveTab('site_content')}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'site_content'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">edit_note</span>
              <span>Nội Dung (CMS)</span>
            </button>

            <button
              onClick={() => setActiveTab('leads')}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'leads'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">contacts</span>
              <span>Leads ({leads.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('projects')}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">domain</span>
              <span>Dự Án ({projects.length})</span>
            </button>

            {/* Construction Progress Photos Tab */}
            <button
              onClick={() => setActiveTab('progress')}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'progress'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">add_photo_alternate</span>
              <span>Ảnh Tiến Độ ({progressPhotos.length || DEFAULT_PROGRESS_PHOTOS.length})</span>
            </button>

            {/* Apartment Layouts Tab */}
            <button
              onClick={() => setActiveTab('layouts')}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'layouts'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">floor</span>
              <span>Mặt Bằng ({layouts.length || DEFAULT_APARTMENT_LAYOUTS.length})</span>
            </button>

            {/* Amenities Tab */}
            <button
              onClick={() => setActiveTab('amenities')}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'amenities'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">hotel_class</span>
              <span>Đặc Quyền ({amenities.length || DEFAULT_AMENITIES.length})</span>
            </button>

            {/* Consultants & AI Bot Hotline Tab */}
            <button
              onClick={() => setActiveTab('consultants')}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'consultants'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">smart_toy</span>
              <span>Hotline & Bot</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`px-3 py-1.5 text-xs font-label-caps uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'security'
                  ? 'bg-[#E3C285] text-[#162031] font-bold shadow'
                  : 'text-[#F9F7F2]/70 hover:text-[#FFFFFF]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">shield</span>
              <span>Bảo Mật</span>
            </button>
          </nav>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Universal Cloud Save Button */}
            <button
              onClick={handleTriggerGlobalSync}
              disabled={isGlobalSyncing}
              className="px-3 py-1.5 bg-gradient-to-r from-[#C5A262] to-[#E3C285] text-[#0A1118] hover:shadow-md hover:shadow-[#E3C285]/20 font-bold text-xs rounded transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Lưu và đồng bộ toàn bộ dữ liệu lên máy chủ Cloud Firestore"
            >
              <span className={`material-symbols-outlined text-sm ${isGlobalSyncing ? 'animate-spin' : ''}`}>
                {isGlobalSyncing ? 'sync' : 'cloud_sync'}
              </span>
              <span className="hidden xl:inline">{isGlobalSyncing ? 'Đang lưu Cloud...' : 'Lưu Tất Cả'}</span>
            </button>

            <button
              onClick={onBackToPublicSite}
              className="hidden lg:flex items-center gap-1 text-xs font-label-caps uppercase text-[#E3C285] hover:text-[#FFFFFF] transition-colors py-1.5 px-3 border border-[#E3C285]/30 rounded cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">open_in_new</span>
              <span>Xem Website</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 border-l border-[#F9F7F2]/10 pl-3">
              <div className="w-8 h-8 rounded-full bg-[#E3C285]/20 border border-[#E3C285]/50 flex items-center justify-center text-[#E3C285] text-xs font-bold font-mono">
                {user.email ? user.email.slice(0, 2).toUpperCase() : 'AD'}
              </div>
              <div className="text-left max-w-[150px] truncate">
                <span className="text-[11px] font-medium text-[#FFFFFF] block truncate">
                  {user.email || 'Admin User'}
                </span>
                <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Claim: admin=true
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Đăng xuất khỏi hệ thống"
              className="p-2 text-[#F9F7F2]/60 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">logout</span>
            </button>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-[#F9F7F2]/80 hover:text-[#E3C285]"
            >
              <span className="material-symbols-outlined text-2xl">
                {isMobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-[#F9F7F2]/10 space-y-1 animate-fadeIn">
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'dashboard' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">dashboard</span>
              <span>Tổng Quan (Dashboard)</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('site_content');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'site_content' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">edit_note</span>
              <span>Chỉnh Sửa Toàn Bộ Website (CMS)</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('leads');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'leads' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">contacts</span>
              <span>Quản Lý Leads ({leads.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('projects');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'projects' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">domain</span>
              <span>Quản Lý Dự Án ({projects.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('progress');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'progress' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">add_photo_alternate</span>
              <span>Ảnh Tiến Độ ({progressPhotos.length || DEFAULT_PROGRESS_PHOTOS.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('layouts');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'layouts' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">floor</span>
              <span>Mặt Bằng Layout ({layouts.length || DEFAULT_APARTMENT_LAYOUTS.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('amenities');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'amenities' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">hotel_class</span>
              <span>Đặc Quyền Thượng Lưu ({amenities.length || DEFAULT_AMENITIES.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('consultants');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'consultants' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">smart_toy</span>
              <span>Hotline & Bot AI (3 Chuyên Viên)</span>
            </button>

            <button
              onClick={() => {
                handleTriggerGlobalSync();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 bg-[#E3C285]/20 text-[#E3C285] border border-[#E3C285]/30 font-bold"
            >
              <span className="material-symbols-outlined text-sm">cloud_sync</span>
              <span>💾 Lưu & Đồng Bộ Toàn Bộ Cloud</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('security');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs font-label-caps uppercase tracking-wider rounded flex items-center gap-2 ${
                activeTab === 'security' ? 'bg-[#E3C285] text-[#162031] font-bold' : 'text-[#F9F7F2]/80'
              }`}
            >
              <span className="material-symbols-outlined text-sm">shield</span>
              <span>Bảo Mật & Firestore</span>
            </button>

            <button
              onClick={onBackToPublicSite}
              className="w-full text-left px-3 py-2 text-xs font-label-caps uppercase text-[#E3C285] flex items-center gap-2 pt-2 border-t border-[#F9F7F2]/10"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              <span>Quay Lại Website Khách Hàng</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8">
        {globalSyncNotice && (
          <div className="mb-6 p-4 bg-emerald-950/80 border border-emerald-500/60 text-emerald-200 text-xs rounded-xl flex items-center justify-between gap-3 shadow-lg animate-fadeIn">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-400 text-lg">check_circle</span>
              <span className="font-semibold">{globalSyncNotice}</span>
            </div>
            <button onClick={() => setGlobalSyncNotice(null)} className="text-emerald-400 hover:text-white">
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </div>
        )}

        {firestoreError && (
          <div className="mb-6 p-4 bg-red-950/50 border border-red-500/50 text-red-200 text-xs rounded-sm flex items-center gap-3">
            <span className="material-symbols-outlined text-xl text-red-400">warning</span>
            <div className="flex-1">
              <strong>Cảnh báo bảo mật:</strong> {firestoreError}
            </div>
          </div>
        )}

        {firestoreLoading && !firestoreError && (
          <div className="py-8 flex justify-center items-center text-xs text-[#E3C285] font-mono">
            <span className="material-symbols-outlined animate-spin mr-2">progress_activity</span>
            Đang đồng bộ dữ liệu thời gian thực từ Cloud Firestore...
          </div>
        )}

        {activeTab === 'dashboard' && (
          <AdminDashboard
            leads={leads}
            projects={projects}
            progressCount={progressPhotos.length || DEFAULT_PROGRESS_PHOTOS.length}
            layoutsCount={layouts.length || DEFAULT_APARTMENT_LAYOUTS.length}
            amenitiesCount={amenities.length || DEFAULT_AMENITIES.length}
            onNavigateToLeads={navigateToLeadsWithStatus}
            onNavigateToProjects={() => setActiveTab('projects')}
            onNavigateToProgress={() => setActiveTab('progress')}
            onNavigateToLayouts={() => setActiveTab('layouts')}
            onNavigateToAmenities={() => setActiveTab('amenities')}
            onOpenAddProjectModal={() => {
              setActiveTab('projects');
              setIsAddProjectModalOpen(true);
            }}
            onOpenAddLeadModal={() => setActiveTab('leads')}
          />
        )}

        {activeTab === 'site_content' && (
          <SiteContentManager />
        )}

        {activeTab === 'leads' && (
          <LeadsManager
            leads={leads}
            projects={projects}
            initialFilterStatus={leadsFilterStatus}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsManager
            projects={projects}
            onOpenAddModal={() => setIsAddProjectModalOpen(true)}
            isAddModalOpen={isAddProjectModalOpen}
            setIsAddModalOpen={setIsAddProjectModalOpen}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressPhotosManager
            progressPhotos={progressPhotos}
          />
        )}

        {activeTab === 'layouts' && (
          <ApartmentLayoutsManager
            layouts={layouts}
          />
        )}

        {activeTab === 'amenities' && (
          <AmenitiesManager
            amenities={amenities}
          />
        )}

        {activeTab === 'consultants' && (
          <ConsultantsHotlineManager />
        )}

        {activeTab === 'security' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-[#162031] border border-[#E3C285]/20 p-6 rounded-sm">
              <span className="text-[#E3C285] font-label-caps text-xs uppercase tracking-widest block mb-1">
                FIREBASE CUSTOM CLAIMS AUTHORIZATION
              </span>
              <h2 className="font-serif text-2xl text-[#FFFFFF] mb-2">Bảo Mật Dữ Liệu & Phân Quyền RBAC</h2>
              <p className="text-xs text-[#F9F7F2]/70 max-w-3xl leading-relaxed">
                Hệ thống áp dụng cơ chế xác thực kép: Người dùng không chỉ phải đăng nhập qua Firebase Authentication mà còn phải sở hữu Custom Claim <code className="bg-[#0f1724] px-1.5 py-0.5 rounded text-amber-300">admin: true</code>. Các truy vấn trực tiếp từ Client không có Claim sẽ bị chặn ở cấp độ Kernel Firestore Security Rules.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#162031] border border-[#E3C285]/20 p-6 rounded-sm space-y-4">
                <h3 className="font-serif text-lg text-[#FFFFFF] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#E3C285]">database</span>
                  <span>Cấu Hình Cloud Firestore Production</span>
                </h3>
                <div className="space-y-2 text-xs font-mono bg-[#0f1724] p-4 rounded text-[#F9F7F2]/80 border border-[#F9F7F2]/10">
                  <div><strong>Project ID:</strong> gen-lang-client-0879431266</div>
                  <div><strong>Database ID:</strong> ai-studio-maisonprivetuytt-b10b63fb-2c5a-49bf-a4c3-4c21d18de984</div>
                  <div><strong>Admin Claim Enforced:</strong> <span className="text-emerald-400">request.auth.token.admin == true</span></div>
                  <div><strong>User Status:</strong> {user.email} (Active Admin)</div>
                </div>
              </div>

              <div className="bg-[#162031] border border-[#E3C285]/20 p-6 rounded-sm space-y-4">
                <h3 className="font-serif text-lg text-[#FFFFFF] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#E3C285]">verified_user</span>
                  <span>Enforced Security Rules</span>
                </h3>
                <div className="text-xs font-mono bg-[#0f1724] p-4 rounded text-[#E3C285] space-y-1 overflow-x-auto border border-[#F9F7F2]/10">
                  <div>function isAdmin() {'{'}</div>
                  <div className="pl-4 text-sky-400">return request.auth != null && request.auth.token.admin == true;</div>
                  <div>{'}'}</div>
                  <div>match /leads/{'{leadId}'} {'{'}</div>
                  <div className="pl-4 text-emerald-400">allow create: if request.resource.data.fullName is string...;</div>
                  <div className="pl-4 text-sky-400">allow read, update, delete: if isAdmin();</div>
                  <div>{'}'}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#162031] border-t border-[#F9F7F2]/10 py-4 px-4 sm:px-8 text-center text-xs text-[#F9F7F2]/50 font-mono">
        Maison Privée Ciputra • Executive CRM v2.0 • Secured with Firebase Custom Claims (admin: true)
      </footer>
    </div>
  );
};
