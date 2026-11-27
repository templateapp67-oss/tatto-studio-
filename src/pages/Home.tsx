import { useState } from 'react';
import { Navbar } from '../components/public/Navbar';
import { Hero } from '../components/public/Hero';
import { Services } from '../components/public/Services';
import { About } from '../components/public/About';
import { Booking } from '../components/public/Booking';
import { Footer } from '../components/public/Footer';
import { SetupBanner } from '../components/public/SetupBanner';
import { useBusinessSettings } from '../lib/useBusinessSettings';
import type { Service } from '../lib/types';

export default function Home() {
  const { settings } = useBusinessSettings();
  const [pendingService, setPendingService] = useState<Service | null>(null);

  return (
    <div className="min-h-screen bg-bone-50">
      <Navbar settings={settings} />
      <main>
        <Hero settings={settings} />
        <Services onSelect={(s) => setPendingService(s)} />
        <About />
        <Booking
          initialService={pendingService}
          onConsumeInitial={() => setPendingService(null)}
          settings={settings}
        />
      </main>
      <Footer settings={settings} />
      <SetupBanner />
    </div>
  );
}
