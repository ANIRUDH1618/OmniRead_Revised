export default function CommunityStats() {
  return (
    <div className="bg-gradient-to-br from-ink-800 to-ink-900 rounded-2xl p-6 text-white border border-ink-700 shadow-xl relative overflow-hidden hidden xl:block">
      <i className="ri-quill-pen-line text-8xl absolute -bottom-4 -right-4 opacity-10"></i>
      <h3 className="font-serif font-bold text-lg mb-4 relative z-10">The Grand Symposium</h3>
      <p className="text-sm text-gray-400 mb-6 relative z-10 leading-relaxed">Join 50,000+ scholars in dissecting the greatest literature ever written.</p>
      <div className="flex justify-between items-center relative z-10">
        <div>
          <span className="block text-2xl font-bold text-vermilion">1.2k</span>
          <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Online Now</span>
        </div>
        <div className="flex -space-x-3">
          <div className="w-8 h-8 rounded-full bg-cream-200 border-2 border-ink-800"></div>
          <div className="w-8 h-8 rounded-full bg-vermilion border-2 border-ink-800"></div>
          <div className="w-8 h-8 rounded-full bg-accent border-2 border-ink-800"></div>
        </div>
      </div>
    </div>
  );
}