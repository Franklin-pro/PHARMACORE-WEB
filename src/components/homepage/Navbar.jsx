import { Pill, DollarSign, Building2, Mail, Home, User, ChevronDown, LogOut, Settings, LayoutDashboard } from 'lucide-react';
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  const navLinks = [
    { name: 'Home',      href: '/',          id: 'home',      icon: Home      },
    // { name: 'Pricing',   href: '/pricing',   id: 'pricing',   icon: DollarSign },
    { name: 'Solutions', href: '/solutions', id: 'solutions', icon: Building2 },
    { name: 'Contact',   href: '/contacts',   id: 'contact',   icon: Mail      },
  ];

  const isActive = (href) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[60px]">

          {/* ── Logo ── */}
          <a href="/" className="flex items-center gap-2.5 no-underline">
            <div className="w-[34px] h-[34px] rounded-lg bg-[#2ba044] flex items-center justify-center flex-shrink-0">
              <Pill className="w-[17px] h-[17px] text-white" />
            </div>
            <div>
              <h1 className="text-[15px] font-medium text-slate-900 leading-tight tracking-tight">
                PharmaLinkr
              </h1>
              <p className="text-[9.5px] text-[#2ba044] tracking-[0.12em] uppercase font-medium mt-px">
                Management System
              </p>
            </div>
          </a>

          {/* ── Desktop Nav Links ── */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map(({ id, name, href, icon: Icon }) => {
              const active = isActive(href);
              return (
                <a
                  key={id}
                  href={href}
                  className={`
                    relative flex items-center gap-1.5 px-3.5 py-[7px] rounded-lg
                    text-[13.5px] transition-all duration-150 no-underline
                    ${active
                      ? 'text-[#2ba044] font-medium bg-green-50'
                      : 'text-gray-500 font-normal hover:text-gray-900 hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon className="w-[15px] h-[15px]" />
                  {name}
                  {active && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-[#2ba044] rounded-full" />
                  )}
                </a>
              );
            })}
          </div>

          {/* ── Desktop Right Side ── */}
          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated ? (
              <div
                className="relative"
                onMouseEnter={() => setIsDropdownOpen(true)}
                onMouseLeave={() => setIsDropdownOpen(false)}
              >
                {/* User Button */}
                <button
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-[5px] rounded-lg hover:bg-gray-100 transition-colors duration-150"
                  aria-haspopup="true"
                  aria-expanded={isDropdownOpen}
                >
                  <div className="w-[30px] h-[30px] rounded-full bg-[#2ba044] flex items-center justify-center flex-shrink-0">
                    <User className="w-[15px] h-[15px] text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-[13px] font-medium text-gray-900 leading-tight">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-[11px] text-gray-400 leading-tight">
                      {user?.role || 'Member'}
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-[13px] h-[13px] text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Dropdown */}
                <div
                  className={`
                    absolute right-0 top-[calc(100%+6px)] w-44 bg-white
                    border border-gray-100 rounded-xl p-1 z-60
                    transition-all duration-150
                    ${isDropdownOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-1 pointer-events-none'}
                  `}
                  role="menu"
                >
                  <a
                    href="/dashboard"
                    className="flex items-center gap-2 px-2.5 py-[7px] rounded-md text-[13px] text-gray-700 hover:bg-gray-50 transition-colors no-underline"
                    role="menuitem"
                  >
                    <LayoutDashboard className="w-[15px] h-[15px] text-gray-400" />
                    Dashboard
                  </a>
                  <hr className="my-1 border-gray-100" />
                  <button
                    className="flex items-center gap-2 w-full text-left px-2.5 py-[7px] rounded-md text-[13px] text-red-500 hover:bg-red-50 transition-colors"
                    role="menuitem"
                  >
                    <LogOut className="w-[15px] h-[15px]" />
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <>
                <a
                  href="/login"
                  className="px-3.5 py-[7px] rounded-lg text-[13.5px] font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors no-underline"
                >
                  Login
                </a>
                <a
                  href="/register"
                  className="px-4 py-[7px] rounded-lg bg-[#2ba044] text-white text-[13.5px] font-medium hover:bg-[#249138] transition-colors no-underline"
                >
                  Sign up
                </a>
              </>
            )}
          </div>

          {/* ── Mobile Hamburger ── */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            <div className="w-5 h-[18px] flex flex-col justify-between">
              <span
                className={`w-full h-px bg-current transition-transform duration-300 origin-center ${isMobileMenuOpen ? 'rotate-45 translate-y-[8.5px]' : ''}`}
              />
              <span
                className={`w-full h-px bg-current transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`}
              />
              <span
                className={`w-full h-px bg-current transition-transform duration-300 origin-center ${isMobileMenuOpen ? '-rotate-45 -translate-y-[8.5px]' : ''}`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* ── Mobile Menu ── */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${isMobileMenuOpen ? 'max-h-[520px]' : 'max-h-0'}`}
      >
        <div className="border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          {isAuthenticated && (
            <>
              {/* Mobile User Info */}
              <div className="flex items-center gap-3 px-2 py-3 mb-1 border-b border-gray-100">
                <div className="w-9 h-9 rounded-full bg-[#2ba044] flex items-center justify-center flex-shrink-0">
                  <User className="w-[18px] h-[18px] text-white" />
                </div>
                <div>
                  <p className="text-[14px] font-medium text-gray-900">{user?.name || 'User'}</p>
                  <p className="text-[12px] text-gray-400">{user?.email || user?.role || 'Member'}</p>
                </div>
              </div>
            </>
          )}

          {/* Mobile Nav Links */}
          {navLinks.map(({ id, name, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <a
                key={id}
                href={href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] no-underline transition-colors
                  ${active
                    ? 'text-[#2ba044] font-medium bg-green-50'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                  }
                `}
              >
                <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#2ba044]' : 'text-gray-400'}`} />
                {name}
              </a>
            );
          })}

          <hr className="border-gray-100 my-1" />

          {isAuthenticated ? (
            <>
              <a
                href="/settings"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors no-underline"
              >
                <Settings className="w-[18px] h-[18px] text-gray-400" />
                Settings
              </a>
              <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-[14px] text-red-500 hover:bg-red-50 transition-colors">
                <LogOut className="w-[18px] h-[18px]" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              <a
                href="/login"
                className="block text-center px-4 py-2.5 rounded-lg text-[14px] font-medium text-gray-600 hover:bg-gray-100 transition-colors no-underline"
              >
                Login
              </a>
              <a
                href="/register"
                className="block text-center px-4 py-2.5 rounded-lg bg-[#2ba044] text-white text-[14px] font-medium hover:bg-[#249138] transition-colors no-underline"
              >
                Sign up
              </a>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;