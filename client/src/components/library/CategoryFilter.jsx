export default function CategoryFilter({ categories, activeCategory, onSelect }) {
  return (
    // Changed pb-4 mb-6 to just pb-6 so the border-b hugs the buttons perfectly
    <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pt-2 pb-6 snap-x">
      
      <button
        onClick={() => onSelect('all')}
        className={`h-11 snap-start flex-shrink-0 flex items-center justify-center whitespace-nowrap px-7 rounded-full font-bold text-sm transition-all border ${
          activeCategory === 'all'
            ? 'bg-vermilion border-vermilion text-white shadow-lg shadow-vermilion/20'
            : 'bg-white dark:bg-ink-800 border-cream-200 dark:border-ink-700 text-gray-500 hover:border-vermilion/50 dark:hover:border-vermilion/50'
        }`}
      >
        All Archives
      </button>
      
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onSelect(category.id)}
          className={`h-11 snap-start flex-shrink-0 flex items-center justify-center gap-2.5 whitespace-nowrap px-7 rounded-full font-bold text-sm transition-all border ${
            activeCategory === category.id
              ? 'bg-vermilion border-vermilion text-white shadow-lg shadow-vermilion/20'
              : 'bg-white dark:bg-ink-800 border-cream-200 dark:border-ink-700 text-gray-500 hover:border-vermilion/50 dark:hover:border-vermilion/50'
          }`}
        >
          <i className={`${category.icon} text-base`}></i> {category.label}
        </button>
      ))}
    </div>
  );
}