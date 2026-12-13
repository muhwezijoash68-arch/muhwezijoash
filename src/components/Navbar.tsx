import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, UserCheck, X } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { AppView } from '../types';

const NAV_ITEMS: { view: AppView; label: string }[] = [
  { view: 'home', label: 'Home' },
  { view: 'courses', label: 'Courses' },
  { view: 'playground', label: 'Playground' },
  { view: 'certificates', label: 'Certificates' },
  { view: 'studio', label: 'Studio' },
];

export function Navbar() {
  const {
    state,
    user,
    isAdmin,
    signingIn,
    activeView,
    navigate,
    setSubscribeModalOpen,
    signInWithGoogle,
    signOutUser,
  } = useAcademy();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleNav = (view: AppView) => {
    navigate(view);
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  };

  const shortName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Account';

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#222935] bg-[#090B0E]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 md:gap-8 px-4 sm:px-6 py-3 md:py-4">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F1F5F9] hover:text-[#E5A93B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] flex items-center"
        >
          {state.profile.schoolName}
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.view || (item.view === 'courses' && activeView === 'lesson');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-[#F1F5F9]' : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#E5A93B] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div ref={menuRef} className="relative flex items-center gap-2.5 sm:gap-3 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#222935] bg-[#11151B] px-3 sm:px-3.5 min-h-[44px] md:min-h-0 py-2 text-sm font-medium text-[#F1F5F9] hover:border-[#E5A93B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-[#E5A93B] shrink-0" />
                <span className="max-w-[96px] sm:max-w-[120px] truncate">{shortName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 top-13 w-60 rounded-xl border border-[#222935] bg-[#11151B] p-2 shadow-2xl z-50">
                  <div className="px-3 py-2 border-b border-[#222935] mb-1">
                    <p className="text-xs font-semibold text-[#F1F5F9] truncate">
                      {user.displayName || 'Student'}
                    </p>
                    <p className="text-[11px] text-[#94A3B8] truncate">{user.email}</p>
                    {isAdmin && (
                      <p className="text-[11px] font-medium text-[#E5A93B] mt-0.5">
                        Lead Instructor
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setSubscribeModalOpen(true);
                    }}
                    className="w-full text-left rounded-lg px-3 py-2.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C24] hover:text-[#F1F5F9] cursor-pointer"
                  >
                    Manage Subscription
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('certificates')}
                    className="w-full text-left rounded-lg px-3 py-2.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C24] hover:text-[#F1F5F9] cursor-pointer"
                  >
                    My Certificates
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleNav('studio')}
                      className="w-full text-left rounded-lg px-3 py-2.5 text-xs font-medium text-[#E5A93B] hover:bg-[#171C24] cursor-pointer"
                    >
                      Instructor Studio
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      void signOutUser();
                    }}
                    className="mt-1 border-t border-[#222935] w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium text-[#94A3B8] hover:bg-[#171C24] hover:text-[#E05252] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="rounded-lg bg-[#E5A93B] px-4 min-h-[44px] md:min-h-0 py-2 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] disabled:opacity-60 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? 'Signing in...' : 'Sign In'}
            </button>
          )}

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-[#222935] bg-[#11151B] h-11 w-11 text-[#F1F5F9] hover:bg-[#171C24] cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#222935] bg-[#0D1016] px-4 sm:px-6 py-3 grid grid-cols-2 gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.view || (item.view === 'courses' && activeView === 'lesson');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`rounded-lg px-3.5 min-h-[44px] text-sm font-medium text-left whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#171C24] text-[#E5A93B] border border-[#222935]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#11151B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
