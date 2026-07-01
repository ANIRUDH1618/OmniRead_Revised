export default function StatsAndTestimonials() {
  return (
    <section className="px-6 py-24 lg:px-12 bg-cream-50 dark:bg-ink-900 relative z-10">
      <div className="max-w-6xl mx-auto">
        
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24 text-center divide-x divide-cream-200 dark:divide-ink-700">
          <div><h4 className="text-4xl font-serif font-bold text-vermilion mb-2">2M+</h4><p className="text-xs uppercase tracking-widest text-gray-500 font-bold">Pages Archived</p></div>
          <div><h4 className="text-4xl font-serif font-bold text-vermilion mb-2">50k</h4><p className="text-xs uppercase tracking-widest text-gray-500 font-bold">Active Scholars</p></div>
          <div><h4 className="text-4xl font-serif font-bold text-vermilion mb-2">12k</h4><p className="text-xs uppercase tracking-widest text-gray-500 font-bold">AI Insights</p></div>
          <div><h4 className="text-4xl font-serif font-bold text-vermilion mb-2">99%</h4><p className="text-xs uppercase tracking-widest text-gray-500 font-bold">Uptime</p></div>
        </div>

        {/* Testimonials */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-serif font-bold dark:text-white mb-4">Voices of the Archive</h2>
          <p className="text-gray-500">What fellow readers are discovering.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 bg-white dark:bg-ink-800 rounded-2xl border border-cream-200 dark:border-ink-700 relative">
            <i className="ri-double-quotes-l text-4xl text-cream-200 dark:text-ink-700 absolute top-4 left-4"></i>
            <p className="text-gray-600 dark:text-gray-300 italic relative z-10 mb-6">"The Oracle AI completely changed how I read philosophy. It breaks down dense chapters into digestible concepts without ruining the prose."</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-vermilion/20 flex items-center justify-center text-vermilion font-bold">E</div>
              <div><p className="text-sm font-bold dark:text-white">Elena R.</p><p className="text-xs text-gray-500">Literature Student</p></div>
            </div>
          </div>
          
          <div className="p-8 bg-white dark:bg-ink-800 rounded-2xl border border-cream-200 dark:border-ink-700 relative">
            <i className="ri-double-quotes-l text-4xl text-cream-200 dark:text-ink-700 absolute top-4 left-4"></i>
            <p className="text-gray-600 dark:text-gray-300 italic relative z-10 mb-6">"Finally, a reading tracker that actually looks beautiful. The UI feels like an ancient library modernized for the digital age."</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold">M</div>
              <div><p className="text-sm font-bold dark:text-white">Marcus T.</p><p className="text-xs text-gray-500">Avid Reader</p></div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}