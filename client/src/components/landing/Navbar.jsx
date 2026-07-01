import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center px-6 py-6 lg:px-12 relative z-20">
      <div className="flex items-center gap-3">
        <svg className="w-8 h-8 text-vermilion shrink-0" viewBox="0 0 40 40" fill="none">
          <path d="M20 8C14 8 8 12 8 20C8 28 14 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          <path d="M20 8C26 8 32 12 32 20C32 28 26 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7"/>
          <path d="M20 8V32" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <span className="text-2xl font-serif font-bold tracking-tight text-cream-900 dark:text-white">OmniRead</span>
      </div>
      <div className="flex gap-2 sm:gap-4">
        <Link to="/login" className="px-4 sm:px-5 py-2.5 text-sm font-bold text-cream-900 dark:text-white hover:text-vermilion transition-colors">Sign In</Link>
        <Link to="/login" className="hidden sm:block px-5 py-2.5 text-sm font-bold bg-cream-900 dark:bg-white text-white dark:text-black rounded-lg shadow-lg hover:-translate-y-0.5 transition-all">Join the Archive</Link>
      </div>
    </nav>
  );
}