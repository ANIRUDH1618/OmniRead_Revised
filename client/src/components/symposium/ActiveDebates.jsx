export default function ActiveDebates() {
  const hotTopics = [
    { title: "Dune Messiah ending explained", posts: 342, trend: "up" },
    { title: "Best translations of Marcus Aurelius", posts: 156, trend: "up" },
    { title: "Solo Leveling pacing issues", posts: 89, trend: "neutral" },
  ];

  return (
    <div className="bg-cream-50 dark:bg-ink-900 rounded-2xl p-6 border border-cream-200 dark:border-ink-700 shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <i className="ri-fire-fill text-vermilion text-xl animate-pulse"></i>
        <h3 className="font-serif font-bold text-lg dark:text-white">Active Debates</h3>
      </div>
      
      <div className="space-y-5">
        {hotTopics.map((topic, i) => (
          <div key={i} className="group cursor-pointer">
            <h4 className="text-sm font-bold text-cream-900 dark:text-gray-200 group-hover:text-vermilion transition-colors line-clamp-2 leading-snug mb-1">
              {topic.title}
            </h4>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
              {topic.posts} Insights
            </p>
          </div>
        ))}
      </div>
      
      <button className="w-full mt-6 py-2.5 text-xs font-bold uppercase tracking-widest text-vermilion border border-vermilion/30 rounded-lg hover:bg-vermilion hover:text-white transition-all">
        Explore All Topics
      </button>
    </div>
  );
}