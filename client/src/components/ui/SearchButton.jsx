export default function SearchButton({ onClick }) {
  return (
    <button 
      onClick={onClick}
      className="w-10 h-10 rounded-full bg-white dark:bg-ink-800 border border-cream-200 dark:border-ink-700 flex items-center justify-center text-gray-500 hover:text-vermilion transition-colors shadow-sm"
      aria-label="Search"
    >
      <i className="ri-search-line"></i>
    </button>
  );
}