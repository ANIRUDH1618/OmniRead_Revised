import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import Features from '../components/landing/Features';
import LiteraryMosaic from '../components/landing/LiteraryMosaic'; // Import the new component
import StatsAndTestimonials from '../components/landing/StatsAndTestimonials';
import Footer from '../components/landing/Footer';

export default function Landing() {
  return (
    <div className="bg-cream-50 dark:bg-ink-900 h-screen overflow-y-auto no-scrollbar font-sans text-cream-900 dark:text-gray-200 selection:bg-vermilion selection:text-white">
      <Navbar />
      <Hero />
      <Features />
      <LiteraryMosaic /> {/* Add it here */}
      <StatsAndTestimonials />
      <Footer />
    </div>
  );
}