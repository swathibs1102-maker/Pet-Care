import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  Clock,
  PackagePlus,
  PawPrint,
  ShoppingBag,
  Stethoscope,
  Tag,
  Users,
} from 'lucide-react';
import { usePetCare } from '../context/PetCareContext';
import { LOW_STOCK_THRESHOLD } from '../data/seedData';
import StatusBadge from '../components/ui/StatusBadge';

const WORKFLOW_STEPS = [
  { step: 1, label: 'Register a Pet Owner', target: 'owners', icon: Users },
  { step: 2, label: 'Create a Pet Profile', target: 'pets', icon: PawPrint },
  { step: 3, label: 'Select Service Category', target: 'categories', icon: Tag },
  { step: 4, label: 'Book a Service', target: 'bookings', icon: CalendarCheck },
  { step: 5, label: 'Shop Pet Products', target: 'shop', icon: ShoppingBag },
  { step: 6, label: 'Submit Reorder Request', target: 'reorders', icon: PackagePlus },
  { step: 7, label: 'Maintain Vet Records', target: 'vet', icon: Stethoscope },
];

export default function DashboardModule({ onNavigate, onRequestReorder }) {
  const {
    metrics,
    bookings,
    products,
    vetRecords,
    ownerById,
    petById,
    categoryById,
  } = usePetCare();

  const kpiCards = [
    {
      label: 'Total Pet Owners',
      value: metrics.totalOwners,
      icon: Users,
      accent: 'bg-sage-100 text-sage-700 border-sage-200',
      target: 'owners',
      hint: 'Registered households',
    },
    {
      label: 'Total Registered Pets',
      value: metrics.totalPets,
      icon: PawPrint,
      accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      target: 'pets',
      hint: 'Linked pet profiles',
    },
    {
      label: 'Total Bookings',
      value: metrics.totalBookings,
      icon: CalendarCheck,
      accent: 'bg-sky-50 text-sky-700 border-sky-200',
      target: 'bookings',
      hint: 'All scheduled services',
    },
    {
      label: 'Pending Bookings',
      value: metrics.pendingBookings,
      icon: Clock,
      accent: 'bg-amberwarm-100 text-amberwarm-600 border-amber-200',
      target: 'bookings',
      hint: 'Awaiting confirmation',
    },
    {
      label: 'Total Products',
      value: metrics.totalProducts,
      icon: ShoppingBag,
      accent: 'bg-sage-50 text-sage-700 border-sage-200',
      target: 'shop',
      hint: 'Active shop catalog',
    },
    {
      label: 'Low Stock Products',
      value: metrics.lowStockProducts,
      icon: AlertTriangle,
      accent: 'bg-rose-50 text-rose-600 border-rose-200',
      target: 'reorders',
      hint: `Stock ≤ ${LOW_STOCK_THRESHOLD} units`,
    },
  ];

  const lowStockItems = products.filter(
    (p) => p.stockAvailability <= LOW_STOCK_THRESHOLD
  );

  const recentBookings = bookings.slice(0, 5);
  const upcomingVetVisits = vetRecords.filter((v) => v.nextVisitDate).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Boutique Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-white via-sage-50 to-cream-100 border border-sage-200/80 shadow-soft overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 p-6 sm:p-8">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-100 border border-sage-200 text-sage-800 text-xs font-bold">
              <PawPrint className="w-3.5 h-3.5" />
              PawHaven Pet Care Management
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-sage-900 leading-tight">
              Healthy, Happy Pets — All in One Gentle Workspace
            </h1>
            <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
              Manage pet owners, connected pet profiles, grooming &amp; clinic appointments,
              boutique pet products, inventory reorders, and veterinary records from a single
              dashboard.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('bookings')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <CalendarCheck className="w-4 h-4" />
                Book a Service
              </button>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-cream-50 text-sage-800 border border-sage-200 text-sm font-semibold transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                Visit Pet Shop
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-cream-300 shadow-card bg-cream-50">
              <img
                src="/images/hero-pets.jpg"
                alt="Happy pets at PawHaven Pet Care"
                className="w-full h-48 sm:h-56 object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 6 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="text-left bg-white rounded-2xl border border-cream-300/80 p-5 shadow-soft hover:shadow-card hover:border-sage-300 transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {card.label}
                  </p>
                  <p className="text-3xl font-extrabold text-sage-900 mt-1.5">
                    {card.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{card.hint}</p>
                </div>
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${card.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Guided Pet Care Workflow */}
      <div className="bg-white rounded-2xl border border-cream-300/80 p-5 shadow-soft">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-extrabold text-sage-900">
              Quick Workflow Shortcuts
            </h2>
            <p className="text-xs text-slate-500">
              Jump directly to any stage of the Pet Care Management workflow.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => onNavigate(item.target)}
                className="flex flex-col items-start p-3 rounded-xl bg-cream-50 hover:bg-sage-50 border border-cream-200 hover:border-sage-300 text-left transition-colors group"
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <span className="w-6 h-6 rounded-full bg-sage-500 text-white text-[11px] font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                  <Icon className="w-4 h-4 text-sage-600 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <span className="text-xs font-bold text-slate-800 leading-snug">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Panels: Recent Bookings + Low Stock & Upcoming Vet Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Service Bookings */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-cream-300/80 shadow-soft p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-sage-900 flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-sage-600" />
              Recent Service Bookings
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className="text-xs font-bold text-sage-700 hover:text-sage-900 inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentBookings.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No bookings recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-cream-200">
              {recentBookings.map((b) => {
                const pet = petById[b.petId];
                const owner = ownerById[b.ownerId];
                const cat = categoryById[b.serviceCategoryId];
                return (
                  <div
                    key={b.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {pet && (
                        <img
                          src={pet.petPhoto}
                          alt={pet.petName}
                          className="w-10 h-10 rounded-xl object-cover bg-cream-100 border border-cream-200"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">
                          {pet?.petName || 'Pet'} ·{' '}
                          <span className="font-semibold text-sage-700">
                            {cat?.categoryName || 'Service'}
                          </span>
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {owner?.ownerName || 'Owner'} · {b.bookingDate} at{' '}
                          {b.bookingTime}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={b.bookingStatus} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Low Stock Alerts & Upcoming Vet Visits */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-cream-300/80 shadow-soft p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold text-sage-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amberwarm-500" />
                Low Stock Products
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('reorders')}
                className="text-xs font-bold text-sage-700 hover:text-sage-900"
              >
                Reorders →
              </button>
            </div>
            {lowStockItems.length === 0 ? (
              <p className="text-xs text-sage-700 bg-sage-50 rounded-xl p-3 border border-sage-200">
                All pet shop products are well stocked.
              </p>
            ) : (
              <div className="space-y-2.5">
                {lowStockItems.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-amberwarm-50 border border-amber-200/70"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={prod.productImage}
                        alt={prod.productName}
                        className="w-10 h-10 rounded-xl object-cover bg-white"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {prod.productName}
                        </p>
                        <p className="text-[11px] font-semibold text-amberwarm-600">
                          {prod.stockAvailability} left in stock
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRequestReorder(prod.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-sage-500 hover:text-white text-sage-800 border border-sage-200 text-xs font-bold transition-colors shrink-0"
                    >
                      Reorder
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-cream-300/80 shadow-soft p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold text-sage-900 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-sage-600" />
                Upcoming Vet Follow-Ups
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('vet')}
                className="text-xs font-bold text-sage-700 hover:text-sage-900"
              >
                Records →
              </button>
            </div>
            {upcomingVetVisits.length === 0 ? (
              <p className="text-xs text-slate-400">No upcoming vet visits scheduled.</p>
            ) : (
              <div className="space-y-2">
                {upcomingVetVisits.map((rec) => {
                  const pet = petById[rec.petId];
                  return (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-cream-50 border border-cream-200 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">
                          {pet?.petName || 'Pet'} — {rec.doctorName}
                        </p>
                        <p className="text-slate-500 truncate">
                          {rec.vaccinationDetails || rec.diagnosis}
                        </p>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-sage-100 text-sage-800 font-bold shrink-0">
                        {rec.nextVisitDate}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
