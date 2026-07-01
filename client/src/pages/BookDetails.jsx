import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function BookDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [book, setBook] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookRes, progRes] = await Promise.all([
          fetch('/api/books'),
          user ? fetch(`/api/books/${id}/progress/${user._id}`) : null
        ]);
        
        const bookData = await bookRes.json();
        if (bookData.success) {
          const found = bookData.data.find(b => b._id === id);
          if (found) setBook(found);
        }

        if (progRes) {
          const progData = await progRes.json();
          if (progData.success) setProgressData(progData.data);
        }
      } catch (err) {
        console.error("Failed to load details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  if (loading) return <div className="h-full flex justify-center items-center text-vermilion animate-pulse"><i className="ri-loader-4-line animate-spin text-3xl"></i></div>;
  if (!book) return <div className="text-center mt-20">Tome not found.</div>;

  // Normalize chapters: Base file is Chapter 0, appended files are Chapter 1+
  const allChapters = [
    { _id: 'main', title: 'Part 1: The Original Inscription', fileUrl: book.fileUrl, index: 0 },
    ...(book.chapters || []).map((ch, idx) => ({ ...ch, index: idx + 1 }))
  ];

  // Calculate Overall Completion Ratio
  const totalChapters = allChapters.length;
  // If the backend tracks a global progress, we use it. Otherwise, we estimate based on chapters.
  const overallProgress = progressData?.progress || 0; 
  
  return (
    <div className="animate-[fadeIn_0.5s_ease-out] max-w-6xl mx-auto pb-12">
      
      {/* 1. HERO BANNER */}
      <div className="relative rounded-3xl overflow-hidden bg-white dark:bg-ink-800 border border-cream-200 dark:border-ink-700 shadow-sm mb-12 p-8 lg:p-12 flex flex-col md:flex-row gap-8 items-center md:items-start">
        {/* Background Blur */}
        <div className="absolute inset-0 opacity-20 dark:opacity-10 pointer-events-none">
            <img src={book.coverUrl} className="w-full h-full object-cover blur-3xl scale-110" alt="bg" />
        </div>
        
        {/* Cover Art */}
        <div className="w-48 lg:w-64 shrink-0 rounded-xl overflow-hidden shadow-2xl relative z-10 border border-cream-200/50 dark:border-ink-700/50">
          <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover aspect-[2/3]" />
        </div>

        {/* Metadata & Overall Progress */}
        <div className="flex-1 relative z-10 flex flex-col h-full justify-center">
          <span className="inline-block px-3 py-1 bg-cream-100 dark:bg-ink-700 text-vermilion text-[10px] font-bold uppercase tracking-widest rounded-full mb-4 w-max">
            {book.category}
          </span>
          <h1 className="text-4xl lg:text-5xl font-serif font-bold text-cream-900 dark:text-white leading-tight mb-2">{book.title}</h1>
          <p className="text-lg text-gray-500 mb-8">{book.author}</p>

          <div className="bg-cream-50/80 dark:bg-ink-900/80 p-6 rounded-2xl border border-cream-200 dark:border-ink-700 backdrop-blur-sm">
            <div className="flex justify-between text-sm font-bold text-cream-900 dark:text-white mb-3">
              <span>Overall Completion</span>
              <span className="text-vermilion">{overallProgress}%</span>
            </div>
            <div className="w-full h-2.5 bg-cream-200 dark:bg-ink-800 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-vermilion rounded-full transition-all duration-1000" style={{ width: `${overallProgress}%` }}></div>
            </div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
               {totalChapters} {totalChapters === 1 ? 'Part' : 'Parts'} Archived
            </p>
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC CHAPTER LIST (Cards vs Table) */}
      <div className="mb-6">
        <h3 className="text-2xl font-serif font-bold dark:text-white mb-2">Table of Contents</h3>
        <p className="text-gray-500 text-sm">Select a section to begin reading.</p>
      </div>

      {allChapters.length > 4 ? (
        // TABULAR VIEW (For Many Chapters)
        <div className="bg-white dark:bg-ink-800 rounded-2xl border border-cream-200 dark:border-ink-700 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream-50 dark:bg-ink-900 border-b border-cream-200 dark:border-ink-700">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Part</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Title</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100 dark:divide-ink-700/50">
              {allChapters.map((ch) => (
                <tr key={ch.index} className="hover:bg-cream-50 dark:hover:bg-ink-900/50 transition-colors group">
                  <td className="px-6 py-4 text-sm font-bold text-gray-500">#{ch.index + 1}</td>
                  <td className="px-6 py-4 text-sm font-bold text-cream-900 dark:text-white">{ch.title}</td>
                  <td className="px-6 py-4 text-right">
                    <Link to={`/read/${book._id}?chapter=${ch.index}`} className="inline-flex items-center gap-2 px-4 py-2 bg-cream-100 dark:bg-ink-700 text-cream-900 dark:text-white text-xs font-bold rounded-lg hover:bg-vermilion hover:text-white transition-colors">
                      <i className="ri-book-read-line"></i> Read
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        // CARD VIEW (For Few Chapters)
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {allChapters.map((ch) => (
            <div key={ch.index} className="flex items-center justify-between p-6 bg-white dark:bg-ink-800 rounded-2xl border border-cream-200 dark:border-ink-700 shadow-sm hover:border-vermilion/30 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-cream-100 dark:bg-ink-900 flex items-center justify-center text-gray-500 font-bold group-hover:text-vermilion group-hover:bg-vermilion/10 transition-colors">
                  {ch.index + 1}
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Part {ch.index + 1}</p>
                  <h4 className="text-sm font-bold text-cream-900 dark:text-white">{ch.title}</h4>
                </div>
              </div>
              <Link to={`/read/${book._id}?chapter=${ch.index}`} className="w-10 h-10 rounded-full bg-vermilion text-white flex items-center justify-center shadow-lg hover:-translate-y-1 transition-all">
                <i className="ri-arrow-right-line"></i>
              </Link>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
