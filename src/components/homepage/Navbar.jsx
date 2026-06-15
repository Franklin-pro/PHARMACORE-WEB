import { Pill, Search, Bell, User, Settings, LogOut, Home, Package, DollarSign, Building2, Mail, ChevronDown } from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('home');
  const { isAuthenticated, user } = useAuth();
  const authenticated = isAuthenticated;

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const navLinks = [
    { name: 'Home', href: '/', id: 'home', icon: Home },
    { name: 'Pricing', href: '/pricing', id: 'pricing', icon: DollarSign },
    { name: 'Solutions', href: '/solutions', id: 'solutions', icon: Building2 },
    { name: 'Contact', href: '/contact', id: 'contact', icon: Mail },
  ];

  return (
    <nav className="bg-white shadow-xl sticky top-0 z-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center shadow-md">
              <Pill className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-none tracking-tight">PharmaLinkr</h1>
              <p className="text-[10px] text-[#2ba044] tracking-widest uppercase font-semibold mt-0.5">Management System</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setActiveLink(link.id)}
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium
                    transition-all duration-200 relative group
                    ${activeLink === link.id 
                      ? 'text-[#2ba044] bg-green-50' 
                      : 'text-gray-600 hover:text-[#2ba044] hover:bg-gray-50'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                  {activeLink === link.id && (
                    <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-[#2ba044] rounded-full"></span>
                  )}
                </a>
              );
            })}
          </div>

          {/* Right Side Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {authenticated ? (
              <>
                {/* Search */}
                {/* <button className="p-2 rounded-lg text-gray-600 hover:text-[#2ba044] hover:bg-gray-100 transition-colors duration-200">
                  <Search className="w-5 h-5" />
                </button> */}

                {/* Notifications */}
                {/* <button className="relative p-2 rounded-lg text-gray-600 hover:text-[#2ba044] hover:bg-gray-100 transition-colors duration-200">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 h-4 w-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white font-bold">
                    3
                  </span>
                </button> */}

                {/* User Menu Dropdown */}
                <div className="relative group">
                  <button className="flex items-center space-x-3 pl-3 pr-2 py-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center shadow-md">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-gray-800 text-sm font-medium">{user?.name || 'User'}</p>
                      <p className="text-gray-500 text-xs">{user?.role || 'Member'}</p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-500 group-hover:rotate-180 transition-transform duration-200" />
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 w-48 mt-2 py-2 bg-white rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 border border-gray-100">
                    <a href="/dashboard" className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <User className="w-4 h-4" />
                      <span>Dashboard</span>
                    </a>
               
                    <hr className="my-1 border-gray-100" />
                    <button className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <a href="/login" className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:text-[#2ba044] hover:bg-gray-50 transition-colors duration-200">
                  Login
                </a>
                <a href="/register" className="px-4 py-2 rounded-lg bg-[#2ba044] text-white text-sm font-semibold hover:bg-[#23953b] transition-colors duration-200">
                  Sign Up
                </a>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="relative p-2 rounded-lg text-gray-600 hover:text-[#2ba044] hover:bg-gray-100 transition-all duration-200"
            >
              <div className="w-6 h-5 flex flex-col justify-between">
                <span className={`w-full h-0.5 bg-current transform transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                <span className={`w-full h-0.5 bg-current transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`}></span>
                <span className={`w-full h-0.5 bg-current transform transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden transition-all duration-300 overflow-hidden ${isMobileMenuOpen ? 'max-h-[500px]' : 'max-h-0'}`}>
        <div className="bg-white border-t border-gray-200 shadow-lg">
          <div className="px-4 py-3 space-y-2">
            {authenticated ? (
              <>
                {/* Mobile User Info */}
                <div className="flex items-center space-x-3 pb-3 mb-2 border-b border-gray-200">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center shadow-md">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-800 font-medium">{user?.name || 'User'}</p>
                    <p className="text-gray-500 text-xs">{user?.email || user?.role || 'Member'}</p>
                  </div>
                </div>

                {/* Mobile Nav Links */}
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:text-[#2ba044] hover:bg-gray-50 transition-colors duration-200"
                      onClick={toggleMobileMenu}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-base font-medium">{link.name}</span>
                    </a>
                  );
                })}
                
                <hr className="border-gray-200 my-2" />
                
                <a href="/settings" className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:text-[#2ba044] hover:bg-gray-50 transition-colors duration-200">
                  <Settings className="w-5 h-5" />
                  <span>Settings</span>
                </a>
                
                <a href="/logout" className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors duration-200">
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </a>
              </>
            ) : (
              <>
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:text-[#2ba044] hover:bg-gray-50 transition-colors duration-200"
                      onClick={toggleMobileMenu}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-base font-medium">{link.name}</span>
                    </a>
                  );
                })}

                <hr className="border-gray-200 my-2" />

                <a href="/login" className="block w-full text-center px-4 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:text-[#2ba044] hover:bg-gray-50 transition-colors duration-200">
                  Login
                </a>
                <a href="/register" className="block w-full text-center px-4 py-2 rounded-lg bg-[#2ba044] text-white text-sm font-semibold hover:bg-[#23953b] transition-colors duration-200">
                  Sign Up
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;