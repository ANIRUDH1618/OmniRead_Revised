import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function DashboardFeed() {
  const { user } = useAuth();
  const [recentBook, setRecentBook] = useState(null);
  const [stats, setStats] = useState({ pagesRead: 0, booksFinished: 0 });
  const [loading, setLoading] = useState(true);

  // Fetch the latest reading progress and stats from the database
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;
      
      try {
        const response = await fetch(`/api/books/dashboard/${user._id}`);
        const data = await response.json();
        
        if (data.success) {
          setRecentBook(data.data.recentBook);
          setStats({
            pagesRead: data.data.stats.totalPagesRead || 0,
            booksFinished: data.data.stats.booksFinished || 0
          });
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 animate-[fadeIn_0.5s_ease-out]">
      
      {/* Left Column: Currently Reading & Activity */}
      <div className="xl:col-span-2 space-y-8">
        
        <section>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Pick Up Where You Left Off</h3>
          
          <div className="bg-white dark:bg-ink-800 rounded-2xl p-6 lg:p-8 border border-cream-200 dark:border-ink-700 shadow-lg flex flex-col sm:flex-row gap-8 items-center sm:items-start transition-colors">
            
            {loading ? (
              <div className="w-full py-12 flex justify-center text-gray-400">
                <i className="ri-loader-4-line animate-spin text-3xl"></i>
              </div>
            ) : recentBook ? (
              <>
                {/* Real Book Data */}
                <div className="w-32 sm:w-40 shrink-0 rounded-lg overflow-hidden shadow-md">
                  <img src={recentBook.coverUrl} alt={recentBook.title} className="w-full h-full object-cover aspect-[2/3]" />
                </div>

                <div className="flex-1 w-full text-center sm:text-left flex flex-col h-full justify-between py-2">
                  <div>
                    <span className="inline-block px-3 py-1 bg-cream-100 dark:bg-ink-700 text-vermilion text-[10px] font-bold uppercase tracking-widest rounded-full mb-3">
                      {recentBook.category}
                    </span>
                    <h2 className="text-2xl lg:text-3xl font-serif font-bold text-cream-900 dark:text-white leading-tight mb-2 line-clamp-2">
                      {recentBook.title}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{recentBook.author}</p>
                  </div>
                  
                  <div className="mt-6 sm:mt-8">
                    {/* DYNAMIC PROGRESS STATS */}
                    <div className="flex justify-between text-sm font-bold text-cream-900 dark:text-white mb-2">
                      <span>{recentBook.progress || 0}% Complete</span>
                      <span className="text-gray-400">Page {recentBook.currentPage || 1}</span>
                    </div>
                    {/* DYNAMIC PROGRESS BAR */}
                    <div className="w-full h-2 bg-cream-100 dark:bg-ink-700 rounded-full overflow-hidden mb-6">
                      <div 
                        className="h-full bg-vermilion rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${recentBook.progress || 0}%` }}
                      ></div>
                    </div>
                    
                    <Link to={`/book/${recentBook._id}`} className="w-full sm:w-auto px-6 py-3 bg-cream-900 dark:bg-white text-white dark:text-black font-bold rounded-lg shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 inline-flex">
                      <i className="ri-book-open-line text-lg"></i> View Tome Details
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              /* Empty State if Database has no books */
              <div className="w-full text-center py-8">
                <i className="ri-archive-line text-5xl text-gray-300 dark:text-ink-600 mb-4 block"></i>
                <h3 className="text-xl font-serif font-bold text-cream-900 dark:text-white mb-2">The Archive is Empty</h3>
                <p className="text-gray-500 mb-6 text-sm">Inscribe your first tome to begin your journey.</p>
                <Link to="/inscribe" className="px-6 py-3 bg-vermilion text-white font-bold rounded-lg shadow-lg hover:-translate-y-0.5 transition-all inline-block">
                  <i className="ri-quill-pen-line mr-2"></i> Inscribe a Tome
                </Link>
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Right Column: Quick Stats & Streaks */}
      <div className="space-y-6">
        
        <div className="bg-gradient-to-br from-vermilion to-accent rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <i className="ri-fire-fill text-9xl absolute -bottom-6 -right-4 opacity-20"></i>
          <div className="relative z-10 flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-90">Daily Streak</h3>
            <i className="ri-fire-fill text-2xl"></i>
          </div>
          <div className="relative z-10">
            <span className="text-5xl font-serif font-bold">1</span>
            <span className="text-lg opacity-90 ml-2">Days</span>
          </div>
          <p className="relative z-10 text-xs opacity-80 mt-2">Read 15 pages today to ignite your streak!</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-ink-800 p-5 rounded-2xl border border-cream-200 dark:border-ink-700 text-center shadow-sm">
            <i className="ri-book-3-line text-2xl text-gray-400 mb-2 block"></i>
            {/* DYNAMIC BOOKS FINISHED */}
            <span className="text-2xl font-bold dark:text-white block">{stats.booksFinished}</span>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Books Finished</span>
          </div>
          <div className="bg-white dark:bg-ink-800 p-5 rounded-2xl border border-cream-200 dark:border-ink-700 text-center shadow-sm">
            <i className="ri-pages-line text-2xl text-gray-400 mb-2 block"></i>
            {/* DYNAMIC PAGES READ */}
            <span className="text-2xl font-bold dark:text-white block">{stats.pagesRead}</span>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Pages Read</span>
          </div>
        </div>

      </div>

    </div>
  );
}