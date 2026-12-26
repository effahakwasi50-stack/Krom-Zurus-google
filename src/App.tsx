/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { TopNav, type AppTab } from './components/TopNav';
import { HeroAndShowcase } from './components/HeroAndShowcase';
import { OrderBuilder } from './components/OrderBuilder';
import { CareerPortal } from './components/CareerPortal';
import { LocationsFooter } from './components/LocationsFooter';

function parseHashTab(): AppTab {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'order' || hash === 'careers' || hash === 'home') {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    typeof window !== 'undefined' ? parseHashTab() : 'home'
  );
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveTab(parseHashTab());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.pushState(null, '', `#${tab}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <TopNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="flex-1">
        {activeTab === 'home' && (
          <div role="tabpanel" aria-label="Home">
            <HeroAndShowcase onOrderClick={() => handleSelectTab('order')} />
            <LocationsSectionOnly />
          </div>
        )}

        {activeTab === 'order' && (
          <div role="tabpanel" aria-label="Order">
            <OrderBuilder
              selectedServices={selectedServices}
              onToggleService={handleToggleService}
              onClearServices={() => setSelectedServices([])}
            />
          </div>
        )}

        {activeTab === 'careers' && (
          <div role="tabpanel" aria-label="Careers">
            <CareerPortal />
          </div>
        )}
      </main>

      <FooterBar />
    </div>
  );
}

function LocationsSectionOnly() {
  return <LocationsFooter mode="locations" />;
}

function FooterBar() {
  return <LocationsFooter mode="footer" />;
}
