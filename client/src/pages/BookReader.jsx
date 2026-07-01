import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ReaderNav from '../components/reader/ReaderNav';
import PdfViewer from '../components/reader/PdfViewer';

export default function BookReader() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // New E-Reader States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(null);
  const [scale, setScale] = useState(1); // Fit-width default; reader controls zoom from here.
  const [markups, setMarkups] = useState([]);
  const [markupStatus, setMarkupStatus] = useState('');

  const [searchParams] = useSearchParams();
  const chapterIndex = parseInt(searchParams.get('chapter') || '0');

  const loadMarkups = useCallback(async () => {
    if (!user?._id || !id) {
      setMarkups([]);
      return;
    }

    const markupRes = await fetch(`/api/books/${id}/markups/${user._id}?chapterIndex=${chapterIndex}`);
    const markupData = await markupRes.json();

    if (markupData.success) {
      setMarkups(markupData.data || []);
    }
  }, [chapterIndex, id, user?._id]);

  const saveMarkup = useCallback(async (payload) => {
    if (!user?._id) return null;

    setMarkupStatus('Saving markup...');
    try {
      const response = await fetch(`/api/books/${id}/markups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          userId: user._id,
          chapterIndex
        })
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to save markup.');
      }

      setMarkups(prev => {
        const withoutDuplicateBookmark = payload.type === 'bookmark'
          ? prev.filter(markup => !(markup.type === 'bookmark' && markup.pageNumber === data.data.pageNumber))
          : prev;

        return [...withoutDuplicateBookmark, data.data].sort((a, b) => {
          if (a.pageNumber !== b.pageNumber) return a.pageNumber - b.pageNumber;
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        });
      });
      setMarkupStatus('Markup saved');
      return data.data;
    } catch (error) {
      console.error('Failed to save reader markup:', error);
      setMarkupStatus('Markup save failed');
      return null;
    }
  }, [chapterIndex, id, user?._id]);

  const deleteMarkup = useCallback(async (markupId) => {
    if (!user?._id || !markupId) return false;

    setMarkupStatus('Removing markup...');
    try {
      const response = await fetch(`/api/books/${id}/markups/${markupId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete markup.');
      }

      setMarkups(prev => prev.filter(markup => markup._id !== markupId));
      setMarkupStatus('Markup removed');
      return true;
    } catch (error) {
      console.error('Failed to delete reader markup:', error);
      setMarkupStatus('Markup remove failed');
      return false;
    }
  }, [id, user?._id]);

  const currentPageBookmark = markups.find(markup => (
    markup.type === 'bookmark' && markup.pageNumber === currentPage
  ));

  const toggleBookmark = useCallback(async () => {
    const existingBookmark = markups.find(markup => (
      markup.type === 'bookmark' && markup.pageNumber === currentPage
    ));

    if (existingBookmark) {
      await deleteMarkup(existingBookmark._id);
      return;
    }

    await saveMarkup({ type: 'bookmark', pageNumber: currentPage });
  }, [currentPage, deleteMarkup, markups, saveMarkup]);

  useEffect(() => {
    const fetchBookData = async () => {
      try {
        const bookRes = await fetch('/api/books');
        const bookData = await bookRes.json();
        
        if (bookData.success) {
          const foundBook = bookData.data.find(b => b._id === id);
          if (foundBook) {
            if (chapterIndex > 0 && foundBook.chapters && foundBook.chapters[chapterIndex - 1]) {
              foundBook.fileUrl = foundBook.chapters[chapterIndex - 1].fileUrl;
              foundBook.title = `${foundBook.title} - ${foundBook.chapters[chapterIndex - 1].title}`;
            }
            setBook(foundBook);
          }
        }

        if (user) {
            const progRes = await fetch(`/api/books/${id}/progress/${user._id}`);
            const progData = await progRes.json();
            
            // NEW: Dive into the array to find the progress for THIS specific chapter
            if (progData.success && progData.data && progData.data.chapterProgress) {
                const chapData = progData.data.chapterProgress.find(cp => cp.chapterIndex === chapterIndex);
                if (chapData) {
                    setCurrentPage(chapData.currentPage);
                }
            }

            await loadMarkups();
        }
      } catch (error) {
        console.error("Failed to fetch reader data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookData();
  }, [id, user, chapterIndex, loadMarkups]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-cream-50 dark:bg-ink-900 text-vermilion text-xl font-serif font-bold animate-pulse">
        <i className="ri-loader-4-line animate-spin mr-3 text-3xl mb-4"></i> Assembling the Tome...
      </div>
    );
  }

  if (!book) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-cream-50 dark:bg-ink-900 text-center">
        <i className="ri-error-warning-line text-6xl text-gray-400 mb-4"></i>
        <h2 className="text-2xl font-serif font-bold dark:text-white mb-2">Tome Not Found</h2>
        <button onClick={() => navigate('/library')} className="text-vermilion font-bold hover:underline">Return to Library</button>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-cream-50 dark:bg-ink-900 overflow-hidden animate-[fadeIn_0.5s_ease-out]">
      <ReaderNav 
        bookId={book._id} 
        title={book.title} 
        chapterIndex={chapterIndex} // NEW: Passing it down!
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        totalPages={totalPages}
        scale={scale}
        setScale={setScale}
        markups={markups}
        markupStatus={markupStatus}
        isCurrentPageBookmarked={Boolean(currentPageBookmark)}
        onToggleBookmark={toggleBookmark}
        onGoToMarkup={(pageNumber) => setCurrentPage(pageNumber)}
        onDeleteMarkup={deleteMarkup}
      />
      <PdfViewer 
        fileUrl={book.fileUrl} 
        title={book.title} 
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        setTotalPages={setTotalPages}
        scale={scale}
        setScale={setScale}
        markups={markups}
        onCreateHighlight={(payload) => saveMarkup({ ...payload, type: 'highlight' })}
      />
    </div>
  );
}
