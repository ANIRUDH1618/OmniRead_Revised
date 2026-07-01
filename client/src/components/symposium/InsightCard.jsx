export default function InsightCard({ post }) {
  return (
    <div className="bg-white dark:bg-ink-800 rounded-2xl p-6 border border-cream-200 dark:border-ink-700 shadow-sm hover:shadow-lg transition-all duration-300 group">
      
      {/* Author & Meta */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <img src={post.avatar} alt={post.author} className="w-10 h-10 rounded-full object-cover border border-cream-200 dark:border-ink-600" />
          <div>
            <h4 className="font-bold text-sm text-cream-900 dark:text-white group-hover:text-vermilion transition-colors">{post.author}</h4>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest">{post.timeAgo}</p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-vermilion transition-colors">
          <i className="ri-more-2-fill"></i>
        </button>
      </div>

      {/* Book Tag */}
      {post.bookContext && (
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-cream-50 dark:bg-ink-900 border border-cream-200 dark:border-ink-700 rounded-lg mb-4 cursor-pointer hover:border-vermilion/50 transition-colors">
          <i className="ri-book-open-line text-vermilion text-xs"></i>
          <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{post.bookContext}</span>
        </div>
      )}

      {/* Content */}
      <p className="text-cream-900 dark:text-gray-200 text-sm leading-relaxed mb-6 font-serif">
        {post.content}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-6 pt-4 border-t border-cream-100 dark:border-ink-700/50">
        <button className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-vermilion transition-colors">
          <i className="ri-medal-line text-lg"></i>
          <span>{post.applauds} Applaud</span>
        </button>
        <button className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-accent transition-colors">
          <i className="ri-discuss-line text-lg"></i>
          <span>{post.comments} Discuss</span>
        </button>
        <button className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-cream-900 dark:hover:text-white transition-colors ml-auto">
          <i className="ri-share-forward-line text-lg"></i>
        </button>
      </div>
    </div>
  );
}