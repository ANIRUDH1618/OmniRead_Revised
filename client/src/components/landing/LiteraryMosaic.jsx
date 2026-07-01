import { useEffect, useRef, useState } from 'react';

const quotes = [
  { id: 1, author: "Marcus Aurelius", text: "What we do now echoes in eternity.", source: "Meditations" },
  { id: 2, author: "Mary Shelley", text: "Beware; for I am fearless, and therefore powerful.", source: "Frankenstein" },
  { id: 3, author: "George Orwell", text: "Who controls the past controls the future.", source: "1984" },
  { id: 4, author: "Virginia Woolf", text: "I am rooted, but I flow.", source: "The Waves" },
  { id: 5, author: "Homer", text: "There is a time for many words, and a time for sleep.", source: "The Odyssey" },
  { id: 6, author: "Frank Herbert", text: "I must not fear. Fear is the mind-killer.", source: "Dune" }
];

export default function LiteraryMosaic() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  // Generate animation offsets for the actual content cards
  const [cards] = useState(() => {
    return quotes.map((quote) => {
      const xDir = Math.random() > 0.5 ? 1 : -1;
      const xOffset = Math.random() * 200 * xDir;
      const yOffset = Math.random() * 300 + 150; // Always start from below
      const rot = Math.random() * 45 * xDir; // Clean rotation
      const delay = Math.random() * 600; // Uneven joining times

      return { ...quote, xOffset, yOffset, rot, delay };
    });
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting); 
      },
      { 
        // 1. Wait until 25% of the section is physically on the screen
        threshold: 0.25, 
        // 2. Shrink the invisible trigger box by 100px at the bottom
        // This forces you to scroll slightly deeper before it fires.
        rootMargin: "0px 0px -100px 0px" 
      } 
    );
    
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-32 px-6 lg:px-12 bg-white dark:bg-ink-800 overflow-hidden relative border-t border-cream-200 dark:border-ink-700">
      <div className="max-w-6xl mx-auto">
        
        <div className="text-center mb-16 relative z-10">
          <h2 className="text-3xl font-serif font-bold dark:text-white mb-4">The Hall of Ancients</h2>
          <p className="text-gray-500">Fragments of the greatest minds, reconstructed for your archive.</p>
        </div>
        
        {/* Clean Grid with no empty boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {cards.map((card) => (
            <div
              key={card.id}
              className="relative flex flex-col justify-between p-8 rounded-2xl bg-cream-50 dark:bg-ink-900 border border-cream-200 dark:border-ink-700 shadow-lg hover:shadow-xl hover:border-vermilion/50 transition-all duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] group"
              style={{
                transform: isVisible 
                  ? 'translate(0px, 0px) rotate(0deg) scale(1)' 
                  : `translate(${card.xOffset}px, ${card.yOffset}px) rotate(${card.rot}deg) scale(0.8)`,
                opacity: isVisible ? 1 : 0,
                // Add delay when entering, remove delay when leaving so they shatter instantly
                transitionDelay: isVisible ? `${card.delay}ms` : '0ms' 
              }}
            >
              <i className="ri-quill-pen-line text-2xl text-vermilion/30 absolute top-6 right-6 group-hover:text-vermilion transition-colors"></i>
              <p className="font-serif italic text-cream-900 dark:text-gray-300 text-lg mb-8 leading-relaxed relative z-10">"{card.text}"</p>
              <div>
                <p className="text-sm font-bold text-vermilion uppercase tracking-widest mb-1">{card.author}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider">{card.source}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}