import React, { useState, useEffect } from 'react';

interface NavbarProps {
  onOpenBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('gioi-thieu');

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      const sections = ['gioi-thieu', 'vi-tri', 'tien-ich', 'can-ho', 'layout-can-ho', 'tien-do-thi-cong', 'lien-he'];
      const scrollPosition = window.scrollY + 200;

      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId === 'layout-can-ho' ? 'can-ho' : sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Giới thiệu', href: '#gioi-thieu', id: 'gioi-thieu' },
    { label: 'Vị Trí', href: '#vi-tri', id: 'vi-tri' },
    { label: 'Tiện ích', href: '#tien-ich', id: 'tien-ich' },
    { label: 'Mặt bằng', href: '#layout-can-ho', id: 'can-ho' },
    { label: 'Tiến độ', href: '#tien-do-thi-cong', id: 'tien-do-thi-cong' },
    { label: 'Liên hệ', href: '#lien-he', id: 'lien-he' },
  ];

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#fbf9f4]/95 backdrop-blur-xl border-b border-[#E3C285]/30 shadow-sm'
          : 'bg-[#fbf9f4]/80 backdrop-blur-xl border-b border-[#E3C285]/20'
      }`}
    >
      <div className="flex justify-between items-center h-20 px-5 md:px-20 max-w-[1440px] mx-auto">
        <a
          href="#"
          className="font-headline-md text-2xl md:text-[32px] font-medium tracking-tight text-[#162031] hover:text-[#735b28] transition-colors"
        >
          MAISON PRIVÉE
        </a>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={`font-label-caps text-xs uppercase tracking-widest transition-all duration-300 pb-1 ${
                  isActive
                    ? 'text-[#735b28] border-b-2 border-[#735b28] font-semibold'
                    : 'text-[#162031] hover:text-[#735b28] border-b-2 border-transparent'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <button
            onClick={onOpenBooking}
            type="button"
            className="hidden md:flex items-center gap-2 px-6 py-3 bg-[#162031] text-[#E3C285] font-label-caps text-xs uppercase tracking-widest hover:bg-black hover:shadow-lg transition-all duration-300 border border-[#E3C285]/40"
          >
            <span>BOOK A VIEWING</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-[#162031] p-2 focus:outline-none"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#fbf9f4] border-b border-[#E3C285]/30 px-6 py-6 shadow-xl animate-fadeIn">
          <div className="flex flex-col space-y-4">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm uppercase font-medium tracking-wider py-2 border-b border-[#f0eee9] ${
                  activeSection === link.id ? 'text-[#735b28] font-semibold' : 'text-[#162031]'
                }`}
              >
                {link.label}
              </a>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full mt-4 py-3 bg-[#162031] text-[#E3C285] font-label-caps text-xs uppercase tracking-widest text-center border border-[#E3C285]"
            >
              BOOK A VIEWING
            </button>

            {/* Mobile Contact Quick Actions */}
            <div className="pt-4 mt-2 border-t border-[#E3C285]/20 flex flex-col gap-2.5">
              <a
                href="tel:0987629821"
                className="w-full py-2.5 px-4 bg-[#162031] text-[#E3C285] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 border border-[#E3C285]/40"
              >
                <span className="material-symbols-outlined text-sm">call</span>
                <span>Hotline: 0987 629 821</span>
              </a>
              <a
                href="https://zalo.me/0987629821"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 bg-[#0068FF] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <span className="text-[10px] font-bold bg-white text-[#0068FF] px-1.5 py-0.5 rounded">Zalo</span>
                <span>Chat Zalo: 0987 629 821</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
