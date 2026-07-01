import { Link, useLocation } from 'react-router-dom';
import SearchButton from './ui/SearchButton';
import NotificationButton from './ui/NotificationButton';

export default function Layout({ title, subtitle, children }) {
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST', credentials: 'include' });
      window.location.href = '/login'; 
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: 'ri-dashboard-line' },
    { name: 'Library', path: '/library', icon: 'ri-book-2-line' },
    { name: 'Symposium', path: '/symposium', icon: 'ri-discuss-line' },
    { name: 'Inscribe', path: '/inscribe', icon: 'ri-quill-pen-line' }, // <-- Added this line!
  ];

  return (
    <div className="flex h-screen bg-cream-50 dark:bg-ink-900 text-cream-900 dark:text-gray-200 font-sans overflow-hidden">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white dark:bg-ink-800 border-r border-cream-200 dark:border-ink-700 flex flex-col z-20 shrink-0">
        <div className="px-8 py-7 flex items-center gap-3 border-b border-cream-200 dark:border-ink-700">
          <svg className="w-8 h-8 text-vermilion shrink-0" viewBox="0 0 40 40" fill="none">
            <path d="M20 8C14 8 8 12 8 20C8 28 14 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
            <path d="M20 8C26 8 32 12 32 20C32 28 26 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7"/>
            <path d="M20 8V32" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span className="text-2xl font-serif font-bold tracking-tight text-cream-900 dark:text-white">OmniRead</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-6">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-bold text-sm ${
                  isActive 
                    ? 'bg-vermilion text-white shadow-lg shadow-vermilion/20' 
                    : 'text-gray-500 hover:bg-cream-100 dark:hover:bg-ink-700 hover:text-cream-900 dark:hover:text-white'
                }`}
              >
                <i className={`${item.icon} text-lg ${isActive ? 'text-white' : 'text-gray-400'}`}></i> 
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-cream-200 dark:border-ink-700 mb-4">
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-4 px-4 py-3 w-full text-left text-sm font-bold text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <i className="ri-logout-box-r-line text-lg"></i> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        
        <header className="px-8 py-6 flex justify-between items-center bg-cream-50 dark:bg-ink-900 z-10 border-b border-cream-200 dark:border-ink-700 shrink-0">
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <h1 className="text-3xl lg:text-4xl font-serif font-bold text-cream-900 dark:text-white mb-1">{title}</h1>
            {subtitle && <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">{subtitle}</p>}
          </div>
          
          {/* Using our new modular components! */}
          <div className="flex items-center gap-4">
            <SearchButton onClick={() => console.log("Open Search")} />
            <NotificationButton hasUnread={true} onClick={() => console.log("Open Notifications")} />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-8 pt-8 pb-12 no-scrollbar">
          {children}
        </div>
      </main>

    </div>
  );
}
