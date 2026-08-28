/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider } from './firebase/AuthContext';
import { SiteContentProvider } from './context/SiteContentContext';
import { AdminLayout } from './admin/AdminLayout';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Introduction } from './components/Introduction';
import { Amenities } from './components/Amenities';
import { Apartments } from './components/Apartments';
import { ApartmentLayouts } from './components/ApartmentLayouts';
import { ConstructionProgress } from './components/ConstructionProgress';
import { PaymentPolicy } from './components/PaymentPolicy';
import { LocationSection } from './components/LocationSection';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { FloorPlanModal } from './components/FloorPlanModal';
import { LayoutLightboxModal } from './components/LayoutLightboxModal';
import { BookingModal } from './components/BookingModal';
import { FinancialCalculatorModal } from './components/FinancialCalculatorModal';
import { ImageLightboxModal, LightboxImageItem } from './components/ImageLightboxModal';
import { BrochureModal } from './components/BrochureModal';
import { FloatingActions } from './components/FloatingActions';
import { AiChatbotModal } from './components/AiChatbotModal';
import { ApartmentUnit, ApartmentLayout, ConsultationRequest } from './types';
import { subscribeToApartmentLayouts, seedInitialApartmentLayoutsIfEmpty } from './firebase/services';
import { APARTMENT_LAYOUTS as DEFAULT_APARTMENT_LAYOUTS } from './data/propertyData';

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [dynamicLayouts, setDynamicLayouts] = useState<ApartmentLayout[]>(DEFAULT_APARTMENT_LAYOUTS);

  // Subscribe to real-time apartment layouts from Firestore
  useEffect(() => {
    seedInitialApartmentLayoutsIfEmpty(DEFAULT_APARTMENT_LAYOUTS);
    const unsub = subscribeToApartmentLayouts(
      (loadedLayouts) => {
        if (loadedLayouts && loadedLayouts.length > 0) {
          setDynamicLayouts(loadedLayouts);
        }
      },
      (err) => {
        console.warn('Realtime layouts load fallback to local presets:', err);
      }
    );
    return () => unsub();
  }, []);

  // Navigation & Admin view state
  const [isAdminView, setIsAdminView] = useState(() => {
    const path = window.location.pathname;
    const hash = window.location.hash;
    return (
      path.startsWith('/admin') ||
      hash === '#admin' ||
      hash === '#admin/login' ||
      window.location.search.includes('admin=true')
    );
  });

  // Modal states
  const [selectedFloorPlanUnit, setSelectedFloorPlanUnit] = useState<ApartmentUnit | null>(null);
  const [selectedLayoutForModal, setSelectedLayoutForModal] = useState<ApartmentLayout | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingSelectedUnit, setBookingSelectedUnit] = useState<ApartmentUnit | null>(null);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [brochureOpen, setBrochureOpen] = useState(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [chatbotPrompt, setChatbotPrompt] = useState<string | undefined>(undefined);
  const [chatbotTargetTower, setChatbotTargetTower] = useState<'M' | 'P' | 'ALL'>('ALL');

  // Lightbox state with multi-image gallery support
  const [lightboxData, setLightboxData] = useState<{
    isOpen: boolean;
    url?: string;
    title?: string;
    items?: LightboxImageItem[];
    initialIndex?: number;
  }>({
    isOpen: false,
    url: '',
    title: '',
    items: [],
    initialIndex: 0,
  });

  // Global toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronize browser history and hash navigation
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      setCurrentPath(path);
      setIsAdminView(
        path.startsWith('/admin') ||
        hash === '#admin' ||
        hash === '#admin/login' ||
        window.location.search.includes('admin=true')
      );
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigateToAdmin = () => {
    setIsAdminView(true);
    setCurrentPath('/admin');
    window.history.pushState({}, '', '/admin');
  };

  const navigateToPublicSite = () => {
    setIsAdminView(false);
    setCurrentPath('/');
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminNavigate = (path: string) => {
    setCurrentPath(path);
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  const handleOpenBooking = (unit?: ApartmentUnit | null) => {
    setBookingSelectedUnit(unit || null);
    setBookingModalOpen(true);
  };

  const handleOpenChatbot = (prompt?: string, tower?: 'M' | 'P' | 'ALL') => {
    setChatbotPrompt(prompt);
    setChatbotTargetTower(tower || 'ALL');
    setChatbotOpen(true);
  };

  const handleOpenBookingForLayout = (layout: ApartmentLayout) => {
    const convertedUnit: ApartmentUnit = {
      id: layout.id,
      name: `${layout.name} - ${layout.tower} (${layout.unitNumbers})`,
      tower: layout.towerCode === 'P' ? 'Premium' : 'Standard',
      type: `${layout.bedrooms}PN + ${layout.bathrooms}WC (${layout.netArea})`,
      area: layout.netArea,
      bedrooms: layout.bedrooms,
      bathrooms: layout.bathrooms,
      direction: 'Tầm nhìn Panorama Sông Hồng & Hồ Tây',
      view: 'Sông Hồng & Sân Golf Ciputra',
      priceEstimated: 'Liên hệ báo giá chi tiết & ưu đãi',
      privateLift: layout.hasPrivateLift,
      highlight: layout.tagline,
      description: layout.description,
      features: layout.roomList,
      floorPlanUrl: layout.imageUrl,
    };
    setBookingSelectedUnit(convertedUnit);
    setBookingModalOpen(true);
  };

  const handleOpenLightbox = (
    url: string,
    title: string,
    items?: LightboxImageItem[],
    initialIndex?: number
  ) => {
    setLightboxData({
      isOpen: true,
      url,
      title,
      items: items && items.length > 0 ? items : (url ? [{ imageUrl: url, title }] : []),
      initialIndex: initialIndex || 0,
    });
  };

  const handleConsultationSuccess = (data: ConsultationRequest) => {
    showToast(`Đã nhận đăng ký từ Quý khách ${data.fullName}. Thông tin đã được lưu vào Firestore!`);
  };

  const handleScrollToContact = () => {
    const contactElem = document.getElementById('lien-he');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <AuthProvider>
      <SiteContentProvider>
        {isAdminView ? (
          <AdminLayout
            onBackToPublicSite={navigateToPublicSite}
            currentPath={currentPath}
            onNavigate={handleAdminNavigate}
          />
        ) : (
        <div className="min-h-screen bg-[#fbf9f4] text-[#1b1c19] selection:bg-[#E3C285] selection:text-[#162031] relative">
          {/* Top Navigation Bar */}
          <Navbar onOpenBooking={() => handleOpenBooking(null)} />

          {/* Main Content Sections */}
          <main className="pt-20">
            {/* 1. Hero Section */}
            <Hero
              onExplore={() => {
                const introElem = document.getElementById('gioi-thieu');
                if (introElem) introElem.scrollIntoView({ behavior: 'smooth' });
              }}
              onOpenBrochure={() => setBrochureOpen(true)}
            />

            {/* 2. Giới thiệu Section */}
            <Introduction onOpenImageModal={handleOpenLightbox} />

            {/* 3. Tiện ích Section */}
            <Amenities onOpenImageModal={handleOpenLightbox} />

            {/* 4. Bộ Sưu Tập Căn Hộ Section */}
            <Apartments
              layouts={dynamicLayouts}
              onSelectUnit={(unit) => setSelectedFloorPlanUnit(unit)}
              onContactUnit={(unit) => handleOpenBooking(unit)}
            />

            {/* 4.1. Layout Căn Hộ Chi Tiết Section */}
            <ApartmentLayouts
              layouts={dynamicLayouts}
              onOpenLayoutModal={(layout) => setSelectedLayoutForModal(layout)}
              onBookViewingForLayout={(layout) => handleOpenBookingForLayout(layout)}
            />

            {/* 5. Thực Tế Tiến Độ Thi Công Section */}
            <ConstructionProgress onOpenImageModal={handleOpenLightbox} />

            {/* 6. Chính Sách Thanh Toán Linh Hoạt Section */}
            <PaymentPolicy
              onOpenCalculator={() => setCalculatorOpen(true)}
              onOpenContact={handleScrollToContact}
            />

            {/* 7. Vị Trí Tâm Điểm Section */}
            <LocationSection />

            {/* 8. Đăng Ký Tư Vấn Chi Tiết Section */}
            <ContactForm onSuccessSubmit={handleConsultationSuccess} />
          </main>

          {/* Footer */}
          <Footer onOpenAdmin={navigateToAdmin} />

          {/* Floating Action Buttons */}
          <FloatingActions
            onOpenBooking={() => handleOpenBooking(null)}
            onOpenBrochure={() => setBrochureOpen(true)}
            onOpenChatbot={() => handleOpenChatbot()}
          />

          {/* AI Concierge Chatbot Modal */}
          <AiChatbotModal
            isOpen={chatbotOpen}
            onClose={() => setChatbotOpen(false)}
            initialPrompt={chatbotPrompt}
            targetTower={chatbotTargetTower}
          />

          {/* Interactive Modals */}
          {selectedFloorPlanUnit && (
            <FloorPlanModal
              unit={selectedFloorPlanUnit}
              onClose={() => setSelectedFloorPlanUnit(null)}
              onBookViewing={(unit) => handleOpenBooking(unit)}
            />
          )}

          {selectedLayoutForModal && (
            <LayoutLightboxModal
              layout={selectedLayoutForModal}
              allLayouts={dynamicLayouts}
              onClose={() => setSelectedLayoutForModal(null)}
              onBookViewing={(layout) => handleOpenBookingForLayout(layout)}
              onSelectLayout={(layout) => setSelectedLayoutForModal(layout)}
            />
          )}

          {bookingModalOpen && (
            <BookingModal
              isOpen={bookingModalOpen}
              selectedUnit={bookingSelectedUnit}
              onClose={() => setBookingModalOpen(false)}
              onSubmit={handleConsultationSuccess}
            />
          )}

          {calculatorOpen && (
            <FinancialCalculatorModal
              isOpen={calculatorOpen}
              onClose={() => setCalculatorOpen(false)}
              onConsultationRequest={() => {
                setCalculatorOpen(false);
                handleScrollToContact();
              }}
            />
          )}

          {brochureOpen && (
            <BrochureModal
              isOpen={brochureOpen}
              onClose={() => setBrochureOpen(false)}
            />
          )}

          {lightboxData.isOpen && (
            <ImageLightboxModal
              isOpen={lightboxData.isOpen}
              imageUrl={lightboxData.url}
              title={lightboxData.title}
              items={lightboxData.items}
              initialIndex={lightboxData.initialIndex}
              onClose={() => setLightboxData((prev) => ({ ...prev, isOpen: false }))}
            />
          )}

          {/* Global Toast Notification */}
          {toastMessage && (
            <div className="fixed top-24 right-6 z-50 bg-[#162031] text-[#FFFFFF] border border-[#E3C285] px-6 py-4 shadow-2xl flex items-center gap-3 animate-slideIn">
              <span className="material-symbols-outlined text-[#E3C285]">check_circle</span>
              <span className="text-sm font-body-md">{toastMessage}</span>
              <button
                onClick={() => setToastMessage(null)}
                className="text-[#F9F7F2]/60 hover:text-[#FFFFFF] ml-2"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>
          )}
        </div>
      )}
      </SiteContentProvider>
    </AuthProvider>
  );
}
