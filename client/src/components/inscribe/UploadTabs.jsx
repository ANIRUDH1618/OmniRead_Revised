export default function UploadTabs({ mode, setMode }) {
  return (
    <div className="flex gap-4 border-b border-cream-200 dark:border-ink-700 pb-6 mb-8">
      <button 
        onClick={() => setMode('new')}
        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${mode === 'new' ? 'bg-vermilion text-white shadow-lg' : 'bg-cream-100 dark:bg-ink-800 text-gray-500 hover:text-vermilion'}`}
      >
        <i className="ri-book-3-line mr-2"></i> New Tome
      </button>
      <button 
        onClick={() => setMode('append')}
        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${mode === 'append' ? 'bg-vermilion text-white shadow-lg' : 'bg-cream-100 dark:bg-ink-800 text-gray-500 hover:text-vermilion'}`}
      >
        <i className="ri-file-add-line mr-2"></i> Add Chapter / Part
      </button>
    </div>
  );
}