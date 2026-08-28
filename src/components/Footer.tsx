import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  const { content } = useSiteContent();

  return (
    <footer className="w-full py-14 bg-[#162031] border-t border-[#E3C285]/15 text-[#FFFFFF]" id="footer">
      <div className="flex flex-col md:flex-row justify-between items-center px-5 md:px-20 gap-8 max-w-[1440px] mx-auto">
        <div className="text-center md:text-left">
          <div className="font-headline-sm text-2xl text-[#E3C285] font-medium tracking-tight mb-2">
            {content.footerBrand || 'MAISON PRIVÉE'}
          </div>
          <p className="font-body-sm text-xs text-[#F9F7F2]/60 max-w-lg leading-relaxed">
            {content.footerCopyright || '© 2026 Maison Privée by CapitaLand Development, Mitsubishi Estate & Nomura Real Estate. All Rights Reserved. Architectural Precision & Heritage.'}
          </p>
          <p className="text-[11px] text-[#F9F7F2]/40 mt-1">
            {content.footerAddress || 'Địa chỉ: Lô IA20, KĐT Nam Thăng Long (Ciputra), Phường Phú Thượng, Quận Tây Hồ, Hà Nội'}
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-[#F9F7F2]/10 text-xs">
            <a
              href={`tel:${(content.contactHotline || '0987629821').replace(/\s+/g, '')}`}
              className="text-[#E3C285] hover:text-white font-medium flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-sm">call</span>
              <span>Hotline: <strong>{content.contactHotline || '0987 629 821'}</strong></span>
            </a>
            <span className="text-[#F9F7F2]/30">•</span>
            <a
              href={`https://zalo.me/${(content.contactZalo || '0987629821').replace(/\s+/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-white font-medium flex items-center gap-1.5 transition-colors"
            >
              <span className="px-1.5 py-0.2 bg-[#0068FF] text-white text-[9px] font-bold rounded">Zalo</span>
              <span>Zalo: <strong>{content.contactZalo || '0987 629 821'}</strong> (Chat trực tiếp)</span>
            </a>
          </div>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6 mt-4 md:mt-0">
          <a
            className="font-label-caps text-xs text-[#F9F7F2]/60 hover:text-[#E3C285] transition-colors"
            href="#gioi-thieu"
          >
            Privacy Policy
          </a>
          <a
            className="font-label-caps text-xs text-[#F9F7F2]/60 hover:text-[#E3C285] transition-colors"
            href="#gioi-thieu"
          >
            Legal Terms
          </a>
          <a
            className="font-label-caps text-xs text-[#F9F7F2]/60 hover:text-[#E3C285] transition-colors"
            href="#tien-ich"
          >
            Sustainability (WELL & EDGE)
          </a>
          {onOpenAdmin ? (
            <button
              onClick={onOpenAdmin}
              className="font-label-caps text-xs text-[#E3C285]/80 hover:text-[#E3C285] hover:underline transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-xs">admin_panel_settings</span>
              <span>Cổng Quản Trị (/admin)</span>
            </button>
          ) : (
            <a
              href="/admin"
              className="font-label-caps text-xs text-[#E3C285]/80 hover:text-[#E3C285] transition-colors flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-xs">admin_panel_settings</span>
              <span>Cổng Quản Trị</span>
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
};
