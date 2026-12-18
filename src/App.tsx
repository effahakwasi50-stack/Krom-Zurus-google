/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { TopNav } from './components/TopNav';
import { HeroAndShowcase } from './components/HeroAndShowcase';
import { ServicesSection } from './components/ServicesSection';
import { OrderBuilder } from './components/OrderBuilder';
import { CareerPortal } from './components/CareerPortal';
import { LocationsFooter } from './components/LocationsFooter';

export default function App() {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const handleNavigate = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleService = (serviceName: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((item) => item !== serviceName)
        : [...prev, serviceName]
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFB] text-[#1F2933]">
      <TopNav onNavigate={handleNavigate} />

      <main className="flex-1">
        <HeroAndShowcase onOrderClick={() => handleNavigate('order')} />

        <ServicesSection
          selectedServices={selectedServices}
          onToggleService={handleToggleService}
          onJumpToOrder={() => handleNavigate('order')}
        />

        <OrderBuilder
          selectedServices={selectedServices}
          onToggleService={handleToggleService}
          onClearServices={() => setSelectedServices([])}
        />

        <CareerPortal />
      </main>

      <LocationsFooter />
    </div>
  );
}
