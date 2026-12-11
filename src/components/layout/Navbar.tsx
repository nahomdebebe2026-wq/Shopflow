import React, { useState } from 'react';
import {
  ShoppingBag,
  ShoppingCart,
  User,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Package,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { AuthModal, AuthTab } from '../auth/AuthModal';

interface NavbarProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  searchQuery,
  onSearchChange,
}) => {
  const { currentUser, profile, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const openAuth = (tab: AuthTab) => {
    setAuthTab(tab);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  const handleNav = (route: string) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <div className="flex items-center gap-8">
              <button
                onClick={() => handleNav('/')}
                className="flex items-center gap-2.5 group text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                    Shop<span className="text-indigo-400">Flow</span>
                  </span>
                  <span className="block text-[10px] text-slate-400 font-medium -mt-1 tracking-wider uppercase">
                    Commerce & Inventory
                  </span>
                </div>
              </button>

              {/* Desktop Nav Links */}
              <nav className="hidden md:flex items-center gap-1">
                <button
                  onClick={() => handleNav('/')}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    currentRoute === '/'
                      ? 'text-indigo-400 bg-indigo-500/10'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  Featured
                </button>
                <button
                  onClick={() => handleNav('/products')}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    currentRoute.startsWith('/products')
                      ? 'text-indigo-400 bg-indigo-500/10'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  All Products
                </button>
                {currentUser && (
                  <button
                    onClick={() => handleNav('/orders')}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      currentRoute.startsWith('/orders')
                        ? 'text-indigo-400 bg-indigo-500/10'
                        : 'text-slate-300 hover:text-white hover:bg-slate-900'
                    }`}
                  >
                    My Orders
                  </button>
                )}
              </nav>
            </div>

            {/* Search (if handler passed) */}
            {onSearchChange && (
              <div className="hidden lg:flex items-center flex-1 max-w-xs relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search catalog, SKU..."
                  value={searchQuery || ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-1.5 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>
            )}

            {/* Right Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Admin Portal Shortcut if Admin */}
              {isAdmin && (
                <button
                  onClick={() => handleNav('/admin')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-300 hover:bg-amber-500/20 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Console
                </button>
              )}

              {/* Cart Button */}
              <button
                onClick={() => handleNav('/cart')}
                className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 transition-colors"
                aria-label="View Shopping Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-slate-950 animate-in fade-in">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* User authentication states */}
              {currentUser ? (
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:border-slate-700 transition-colors text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center text-xs font-bold">
                      {profile?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="hidden md:block">
                      <p className="text-xs font-semibold text-white leading-tight truncate max-w-[100px]">
                        {profile?.name || 'Account'}
                      </p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                        {profile?.role}
                      </p>
                    </div>
                  </button>

                  {/* Dropdown Menu */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-50 text-xs text-slate-200">
                      <div className="px-3.5 py-2 border-b border-slate-800/80">
                        <p className="font-semibold text-white truncate">{profile?.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                      </div>

                      {isAdmin && (
                        <button
                          onClick={() => handleNav('/admin')}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-amber-300 hover:bg-slate-800 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Admin Console
                        </button>
                      )}

                      <button
                        onClick={() => handleNav('/profile')}
                        className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-800 transition-colors"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        Account Settings
                      </button>

                      <button
                        onClick={() => handleNav('/orders')}
                        className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-800 transition-colors"
                      >
                        <Package className="w-4 h-4 text-slate-400" />
                        My Orders
                      </button>

                      <div className="my-1 border-t border-slate-800" />

                      <button
                        onClick={() => {
                          logout();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-rose-400 hover:bg-slate-800 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAuth('login')}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-900 transition-colors"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => openAuth('register')}
                    className="hidden sm:inline-flex px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02]"
                  >
                    Register
                  </button>
                </div>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 md:hidden"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 pt-3 pb-5 space-y-2">
            <button
              onClick={() => handleNav('/')}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-900"
            >
              Featured Storefront
            </button>
            <button
              onClick={() => handleNav('/products')}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-900"
            >
              All Products Catalog
            </button>
            {currentUser && (
              <>
                <button
                  onClick={() => handleNav('/orders')}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-900"
                >
                  My Orders
                </button>
                <button
                  onClick={() => handleNav('/profile')}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-900"
                >
                  Profile & Addresses
                </button>
              </>
            )}
            {isAdmin && (
              <button
                onClick={() => handleNav('/admin')}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-amber-400 bg-amber-500/10 border border-amber-500/20"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Dashboard
              </button>
            )}

            {!currentUser && (
              <div className="pt-2 border-t border-slate-800 flex gap-2">
                <button
                  onClick={() => openAuth('login')}
                  className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-slate-900 text-white border border-slate-800"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuth('register')}
                  className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-indigo-600 text-white"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authTab}
      />
    </>
  );
};
