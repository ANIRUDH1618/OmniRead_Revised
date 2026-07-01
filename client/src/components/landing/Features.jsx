export default function Features() {
  const features = [
    { icon: "ri-book-open-line", title: "Curate Your Shelf", desc: "Inscribe manuals, anthologies, and individual chapters. OmniRead tracks your progress and bookmarks your exact position." },
    { icon: "ri-sparkling-2-line", title: "Consult the Oracle", desc: "An integrated AI that reads alongside you. Highlight passages, ask for explanations, or request completely new book recommendations." },
    { icon: "ri-discuss-line", title: "The Symposium", desc: "Join a community of scholars. Applaud insights, share visual excerpts, and engage in threaded discourse over literature." }
  ];

  return (
    <section className="px-6 py-24 lg:px-12 bg-white dark:bg-ink-800 border-y border-cream-200 dark:border-ink-700 relative z-10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
        {features.map((feat, i) => (
          <div key={i} className="p-8 rounded-2xl bg-cream-50 dark:bg-ink-900 border border-cream-200 dark:border-ink-700 hover:border-vermilion/50 transition-colors group">
            <i className={`${feat.icon} text-4xl text-vermilion mb-4 block group-hover:scale-110 transition-transform origin-left`}></i>
            <h3 className="text-xl font-serif font-bold mb-3 dark:text-white">{feat.title}</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}