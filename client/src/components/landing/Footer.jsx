export default function Footer() {
  return (
    <footer className="bg-white dark:bg-ink-800 border-t border-cream-200 dark:border-ink-700 py-10 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2 text-gray-400">
          <svg className="w-5 h-5 text-gray-400" viewBox="0 0 40 40" fill="none"><path d="M20 8C14 8 8 12 8 20C8 28 14 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><path d="M20 8C26 8 32 12 32 20C32 28 26 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7"/><path d="M20 8V32" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          <span className="font-serif font-bold">OmniRead</span>
          <span className="text-xs ml-2">© {new Date().getFullYear()}</span>
        </div>
        <div className="flex gap-6 text-sm font-bold text-gray-500">
          <button className="hover:text-vermilion transition-colors">Manifesto</button>
          <button className="hover:text-vermilion transition-colors">Privacy</button>
          <button className="hover:text-vermilion transition-colors">Terms</button>
        </div>
      </div>
    </footer>
  );
}