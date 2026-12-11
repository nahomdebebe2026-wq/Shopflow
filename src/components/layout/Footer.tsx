import React, { useState } from 'react';
import { ShoppingBag, ShieldCheck, Github, Globe, Linkedin, Code2 } from 'lucide-react';
import { AuthModal } from '../auth/AuthModal';
import { DEVELOPER_PROFILE } from '../../config/developer';
import { isValidExternalUrl } from '../../config/constants';

export const Footer: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const [adminAuthOpen, setAdminAuthOpen] = useState(false);
  const { name, brand, links } = DEVELOPER_PROFILE;

  const hasGithub = isValidExternalUrl(links.github);
  const hasPortfolio = isValidExternalUrl(links.portfolio);
  const hasLinkedin = isValidExternalUrl(links.linkedin);
  const hasAnySocialLinks = hasGithub || hasPortfolio || hasLinkedin;

  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-white tracking-tight">
                Shop<span className="text-indigo-400">Flow</span>
              </span>
            </div>
            <p className="text-slate-400 max-w-sm leading-relaxed">
              Production-grade e-commerce storefront and multi-role inventory management system. Built with React, TypeScript, Cloud Firestore, Firebase Storage, and role-based access control.
            </p>

            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <p>
                Developed by{' '}
                <button
                  onClick={() => onNavigate('/developer')}
                  className="text-slate-200 font-semibold hover:text-indigo-400 transition-colors underline decoration-slate-700 underline-offset-2"
                >
                  {name}
                </button>
              </p>
              <p className="text-slate-500 text-[11px]">{brand}</p>
            </div>

            {hasAnySocialLinks && (
              <div className="flex items-center gap-3 pt-1">
                {hasGithub && (
                  <a
                    href={links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {hasPortfolio && (
                  <a
                    href={links.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Portfolio"
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
                {hasLinkedin && (
                  <a
                    href={links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div>
            <h4 className="text-slate-200 font-semibold mb-3 tracking-wider uppercase text-[11px]">
              Storefront
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate('/')}
                  className="hover:text-indigo-400 transition-colors"
                >
                  Featured Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/products')}
                  className="hover:text-indigo-400 transition-colors"
                >
                  Full Catalog
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/cart')}
                  className="hover:text-indigo-400 transition-colors"
                >
                  Shopping Cart
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/orders')}
                  className="hover:text-indigo-400 transition-colors"
                >
                  Track Orders
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-200 font-semibold mb-3 tracking-wider uppercase text-[11px]">
              Platform & Credits
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate('/developer')}
                  className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  About the Developer
                </button>
              </li>
              <li>
                <button
                  onClick={() => setAdminAuthOpen(true)}
                  className="inline-flex items-center gap-1.5 text-amber-400/90 hover:text-amber-300 font-medium transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Sign In
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/admin')}
                  className="hover:text-indigo-400 transition-colors"
                >
                  Inventory Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/admin/analytics')}
                  className="hover:text-indigo-400 transition-colors"
                >
                  Store Analytics
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© 2026 ShopFlow. All rights reserved.</p>
          <div className="flex items-center gap-4 text-slate-500">
            <span>
              Developed by <span className="text-slate-300">{name}</span> • {brand}
            </span>
          </div>
        </div>
      </div>

      <AuthModal
        isOpen={adminAuthOpen}
        onClose={() => setAdminAuthOpen(false)}
        initialTab="admin"
        onSuccess={() => onNavigate('/admin')}
      />
    </footer>
  );
};
