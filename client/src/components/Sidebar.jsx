import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: "/dashboard", icon: "ri-home-5-line", label: "Home" },
  { path: "/library", icon: "ri-book-2-line", label: "Library" },
  { path: "/bookshelf", icon: "ri-book-open-line", label: "Shelf" },
  { path: "/community", icon: "ri-discuss-line", label: "Symposium" },
  { path: "/inscribe", icon: "ri-quill-pen-line", label: "Inscribe" },
];

export default function Sidebar() {
  const { user } = useAuth();

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white dark:bg-ink-800 border-r border-cream-200 dark:border-ink-700 flex-col justify-between py-6 h-full sticky top-0 z-50 shrink-0 shadow-xl">
        <div className="px-6 flex items-center gap-3 mb-8">
          <svg className="w-8 h-8 text-vermilion" viewBox="0 0 40 40" fill="none"><path d="M20 8C14 8 8 12 8 20C8 28 14 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><path d="M20 8C26 8 32 12 32 20C32 28 26 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7"/><path d="M20 8V32" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          <span className="text-xl font-serif font-bold text-ink-900 dark:text-white">OmniRead</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink 
              key={item.path} 
              to={item.path}
              className={({ isActive }) => `w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all ${isActive ? "bg-cream-100 dark:bg-ink-700 text-vermilion font-bold" : "text-gray-500 hover:bg-cream-100 dark:hover:bg-ink-700"}`}
            >
              <i className={`${item.icon} text-xl`}></i><span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-4 space-y-2">
          <button className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-cream-100 dark:hover:bg-ink-700 transition-all text-left">
            <img src={user?.photo || "https://via.placeholder.com/150"} className="w-8 h-8 rounded-full object-cover border border-cream-200 dark:border-ink-600" alt="Avatar" />
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-ink-900 dark:text-gray-100 truncate">{user?.name || "Loading..."}</p>
            </div>
          </button>
          <button onClick={toggleTheme} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-500 hover:text-ink-900 dark:hover:text-white">
            <i className="ri-moon-line text-lg dark:hidden"></i>
            <i className="ri-sun-line text-lg hidden dark:block"></i>
            <span>Theme</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 z-50 w-full bg-white/95 dark:bg-ink-900/95 backdrop-blur-xl border-t border-cream-200 dark:border-ink-700 flex justify-around items-center pb-safe-area shadow-[0_-5px_15px_rgba(0,0,0,0.2)]">
        {navItems.map((item) => (
          <NavLink 
            key={item.path} 
            to={item.path}
            className={({ isActive }) => `flex-1 flex flex-col items-center justify-center py-2 gap-1 ${isActive ? "text-vermilion" : "text-gray-400"}`}
          >
            <i className={`${item.icon} text-2xl`}></i>
            <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}