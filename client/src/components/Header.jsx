import { useAuth } from '../context/AuthContext';

export default function Header({ title, subtitle, showSearch = true }) {
  const { user } = useAuth();

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="sticky top-0 z-40 bg-cream-50/90 dark:bg-ink-900/90 backdrop-blur-md border-b border-cream-200 dark:border-ink-700 transition-all duration-300 shrink-0">
      <div className="px-4 lg:px-8 py-3 lg:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        <div className="flex items-center justify-between lg:w-auto gap-4">
          <div>
            <h2 className="font-serif text-lg lg:text-xl font-bold text-ink-900 dark:text-white leading-tight">{title}</h2>
            <p className="text-[10px] lg:text-xs text-gray-500 font-mono uppercase tracking-widest">{subtitle}</p>
          </div>
          
          <div className="flex items-center gap-2 lg:hidden">
            <button className="relative rounded-full overflow-hidden w-8 h-8 ring-2 ring-transparent active:ring-vermilion transition-all">
              <img src={user?.photo || "https://via.placeholder.com/150"} className="w-full h-full object-cover" alt="Profile" />
            </button>
            <button className="relative p-2 rounded-full bg-cream-100 dark:bg-ink-800 text-gray-500 dark:text-gray-300">
              <i className="ri-notification-3-line text-lg"></i>
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-full bg-cream-100 dark:bg-ink-800 text-gray-500 dark:text-gray-300">
                <i className="ri-moon-line text-lg dark:hidden"></i>
                <i className="ri-sun-line text-lg hidden dark:block"></i>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full lg:w-auto">
          {showSearch && (
            <div className="relative w-full lg:w-64 hidden lg:block">
              <i className="ri-search-2-line absolute left-3 top-1/2 -translate-y-1/2 text-vermilion"></i>
              <input type="text" placeholder="Search archives..." className="w-full pl-10 pr-4 py-2 bg-white dark:bg-ink-800 border border-cream-200 dark:border-ink-700 rounded-xl text-sm focus:border-vermilion focus:ring-1 outline-none transition-all dark:text-white" />
            </div>
          )}
          
          <button className="hidden lg:flex relative p-2.5 rounded-xl border border-cream-200 dark:border-ink-600 hover:bg-cream-100 dark:hover:bg-ink-700 transition-colors text-gray-500 dark:text-gray-400">
            <i className="ri-notification-3-line text-xl"></i>
          </button>
        </div>
      </div>
    </header>
  );
}