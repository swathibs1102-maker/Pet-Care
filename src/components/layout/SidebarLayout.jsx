import React, { useState } from 'react';
import {
  CalendarCheck,
  Database,
  LayoutDashboard,
  Menu,
  PackagePlus,
  PawPrint,
  RotateCcw,
  ShoppingBag,
  Stethoscope,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { usePetCare } from '../../context/PetCareContext';
import ConfirmDialog from '../ui/ConfirmDialog';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'owners', label: 'Pet Owners', icon: Users },
  { id: 'pets', label: 'Pet Profiles', icon: PawPrint },
  { id: 'categories', label: 'Service Categories', icon: Tag },
  { id: 'bookings', label: 'Service Bookings', icon: CalendarCheck, badgeKey: 'pendingBookings' },
  { id: 'shop', label: 'Pet Products Shop', icon: ShoppingBag, badgeKey: 'cartCount' },
  { id: 'reorders', label: 'Product Reorders', icon: PackagePlus, badgeKey: 'lowStockProducts' },
  { id: 'vet', label: 'Veterinary Records', icon: Stethoscope },
];

export default function SidebarLayout({ activeTab, onNavigate, children }) {
  const { metrics, cart, toast, resetDemoData, storageMode, loading } = usePetCare();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const getBadge = (key) => {
    if (!key) return 0;
    if (key === 'cartCount') return cartCount;
    return metrics[key] || 0;
  };

  const handleSelect = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const navContent = (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-cream-200 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left"
        >
          <div className="w-10 h-10 rounded-2xl bg-sage-500 text-white flex items-center justify-center shadow-sm">
            <PawPrint className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-base font-extrabold text-sage-900 leading-none">
              PawHaven
            </span>
            <span className="block text-[11px] font-semibold text-sage-600 mt-1">
              Pet Care Suite
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:bg-cream-200"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3.5 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const badge = getBadge(item.badgeKey);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? 'bg-sage-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-sage-50 hover:text-sage-900'
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-white' : 'text-sage-600'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : item.badgeKey === 'lowStockProducts'
                      ? 'bg-amberwarm-100 text-amberwarm-600'
                      : 'bg-sage-100 text-sage-800'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Utilities */}
      <div className="p-4 border-t border-cream-200 space-y-2.5">
        <div className="px-3 py-2 rounded-xl bg-sage-50 border border-sage-200/80 text-[11px] flex items-center gap-2 text-sage-800">
          <Database className="w-3.5 h-3.5 text-sage-600 shrink-0" />
          <span className="truncate font-semibold">
            {storageMode === 'mongodb'
              ? 'Express + MongoDB'
              : storageMode === 'json-fallback'
              ? 'Express API (JSON Store)'
              : 'Connecting API...'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-slate-600 text-xs font-semibold transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-cream-100">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-cream-300/80 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-slate-900/35 backdrop-blur-[1px]"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 h-full bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-cream-300 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl bg-cream-100 text-sage-800"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <PawPrint className="w-5 h-5 text-sage-600" />
            <span className="font-extrabold text-sage-900">PawHaven</span>
          </div>
          <button
            type="button"
            onClick={() => handleSelect('shop')}
            className="relative p-2 rounded-xl bg-sage-50 text-sage-700"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-sage-500 text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loading ? (
            <div className="bg-white rounded-2xl border border-cream-300/80 p-12 text-center shadow-soft">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-sage-100 text-sage-700 flex items-center justify-center animate-pulse mb-3">
                <PawPrint className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-sage-900">
                Loading PawHaven Pet Care data...
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Connecting to the Express &amp; MongoDB backend API
              </p>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border text-sm font-semibold flex items-center gap-2.5 ${
              toast.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : toast.type === 'info'
                ? 'bg-slate-800 text-white border-slate-700'
                : 'bg-sage-700 text-white border-sage-600'
            }`}
          >
            <PawPrint className="w-4 h-4 shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={resetDemoData}
        title="Reset Demo Data"
        message="Restore all Pet Owners, Pet Profiles, Bookings, Shop Products, Reorders, and Vet Records back to the default starter dataset?"
        confirmLabel="Restore Defaults"
      />
    </div>
  );
}
