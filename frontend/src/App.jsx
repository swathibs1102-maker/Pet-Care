import React, { useState } from 'react';
import { PetCareProvider, usePetCare } from './context/PetCareContext';
import SidebarLayout from './components/layout/SidebarLayout';
import DashboardModule from './modules/DashboardModule';
import OwnersModule from './modules/OwnersModule';
import PetsModule from './modules/PetsModule';
import ServiceCategoryModule from './modules/ServiceCategoryModule';
import ServiceBookingModule from './modules/ServiceBookingModule';
import PetShopModule from './modules/PetShopModule';
import ReorderRequestModule from './modules/ReorderRequestModule';
import VetRecordsModule from './modules/VetRecordsModule';

function PetCareAppShell() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { setPrefillReorderProductId } = usePetCare();

  const handleRequestReorder = (productId) => {
    setPrefillReorderProductId(productId);
    setActiveTab('reorders');
  };

  const renderModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardModule
            onNavigate={setActiveTab}
            onRequestReorder={handleRequestReorder}
          />
        );
      case 'owners':
        return <OwnersModule onNavigate={setActiveTab} />;
      case 'pets':
        return <PetsModule />;
      case 'categories':
        return <ServiceCategoryModule onNavigate={setActiveTab} />;
      case 'bookings':
        return <ServiceBookingModule />;
      case 'shop':
        return <PetShopModule onRequestReorder={handleRequestReorder} />;
      case 'reorders':
        return <ReorderRequestModule />;
      case 'vet':
        return <VetRecordsModule />;
      default:
        return (
          <DashboardModule
            onNavigate={setActiveTab}
            onRequestReorder={handleRequestReorder}
          />
        );
    }
  };

  return (
    <SidebarLayout activeTab={activeTab} onNavigate={setActiveTab}>
      {renderModule()}
    </SidebarLayout>
  );
}

export default function App() {
  return (
    <PetCareProvider>
      <PetCareAppShell />
    </PetCareProvider>
  );
}
