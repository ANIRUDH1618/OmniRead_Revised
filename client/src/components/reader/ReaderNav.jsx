import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const MIN_ZOOM = 0.65;
const MAX_ZOOM = 2.75;
const ZOOM_STEP = 0.15;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export default function ReaderNav({
  bookId,
  title,
  chapterIndex,
  currentPage,
  onPageChange,
  totalPages,
  scale,
  setScale,
  markups = [],
  markupStatus = '',
  isCurrentPageBookmarked = false,
  onToggleBookmark,
  onGoToMarkup,
  onDeleteMarkup
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('Archive Synced');
  const [isMarkupPanelOpen, setIsMarkupPanelOpen] = useState(false);

  const sortedMarkups = useMemo(() => {
    return [...markups].sort((a, b) => {
      if (a.pageNumber !== b.pageNumber) return a.pageNumber - b.pageNumber;
      if (a.type !== b.type) return a.type === 'bookmark' ? -1 : 1;
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    });
  }, [markups]);

  const bookmarkCount = markups.filter(markup => markup.type === 'bookmark').length;
  const highlightCount = markups.filter(markup => markup.type === 'highlight').length;
  const visibleStatus = markupStatus || saveStatus;

  useEffect(() => {
    if (!user || !bookId || currentPage < 1 || !totalPages) return;

    const saveProgress = async () => {
      setIsSaving(true);
      setSaveStatus('Syncing...');
      try {
        let pct = Math.round((currentPage / totalPages) * 100);
        if (pct > 100) pct = 100;

        await fetch(`/api/books/${bookId}/progress`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user._id,
            progress: pct,
            currentPage,
            totalPages,
            chapterIndex
          })
        });
        setSaveStatus('Archive Synced');
      } catch {
        setSaveStatus('Sync Failed');
      } finally {
        setIsSaving(false);
      }
    };

    const timer = setTimeout(saveProgress, 1000);
    return () => clearTimeout(timer);
  }, [currentPage, bookId, user, totalPages, chapterIndex]);

  const handleManualPageInput = (e) => {
    let val = Number(e.target.value);
    if (!Number.isFinite(val)) return;
    if (val < 1) val = 1;
    if (totalPages && val > totalPages) val = totalPages;
    onPageChange(val);
  };

  const goToPage = (page) => {
    if (!totalPages) return;
    onPageChange(clamp(page, 1, totalPages));
  };

  const jumpToMarkup = (pageNumber) => {
    onGoToMarkup?.(pageNumber);
    setIsMarkupPanelOpen(false);
  };

  return (
    <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-cream-200 bg-white p-3 shadow-sm dark:border-ink-700 dark:bg-ink-800 sm:p-4">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          title="Back to tome details"
          onClick={() => navigate(`/book/${bookId}`)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-cream-100 dark:hover:bg-ink-700"
        >
          <i className="ri-arrow-left-line text-xl"></i>
        </button>
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden text-xs font-bold uppercase tracking-widest text-vermilion md:block">Reading Room</span>
          <span className="hidden text-gray-300 dark:text-ink-600 md:block">|</span>
          <h2 className="line-clamp-1 min-w-0 font-serif text-base font-bold text-cream-900 dark:text-white sm:text-lg">
            {title}
          </h2>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 pr-1">
        <div className="hidden h-10 items-center overflow-hidden rounded-lg border border-cream-200 bg-cream-50 shadow-inner dark:border-ink-700 dark:bg-ink-900 md:flex">
          <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => setScale(s => clamp(s - ZOOM_STEP, MIN_ZOOM, MAX_ZOOM))} className="px-3 text-gray-500 transition-colors hover:bg-cream-200 dark:hover:bg-ink-700"><i className="ri-zoom-out-line"></i></button>
          <button type="button" title="Reset zoom" aria-label="Reset zoom" onClick={() => setScale(1)} className="w-14 text-center text-xs font-bold text-cream-900 transition-colors hover:text-vermilion dark:text-white">{Math.round(scale * 100)}%</button>
          <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => setScale(s => clamp(s + ZOOM_STEP, MIN_ZOOM, MAX_ZOOM))} className="px-3 text-gray-500 transition-colors hover:bg-cream-200 dark:hover:bg-ink-700"><i className="ri-zoom-in-line"></i></button>
        </div>

        <div className="hidden w-32 text-right text-xs font-bold text-gray-400 lg:block">
          {isSaving || markupStatus ? <span className="text-vermilion">{visibleStatus}</span> : visibleStatus}
        </div>

        <button
          type="button"
          title={isCurrentPageBookmarked ? 'Remove bookmark' : 'Bookmark page'}
          aria-label={isCurrentPageBookmarked ? 'Remove bookmark' : 'Bookmark page'}
          onClick={onToggleBookmark}
          disabled={!totalPages}
          className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            isCurrentPageBookmarked
              ? 'border-vermilion bg-vermilion text-white'
              : 'border-cream-200 bg-cream-50 text-gray-500 hover:bg-cream-200 dark:border-ink-700 dark:bg-ink-900 dark:hover:bg-ink-700'
          }`}
        >
          <i className={isCurrentPageBookmarked ? 'ri-bookmark-fill' : 'ri-bookmark-line'}></i>
        </button>

        <div className="relative">
          <button
            type="button"
            title="Reader markups"
            aria-label="Reader markups"
            onClick={() => setIsMarkupPanelOpen(open => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-cream-200 bg-cream-50 text-gray-500 transition-colors hover:bg-cream-200 dark:border-ink-700 dark:bg-ink-900 dark:hover:bg-ink-700"
          >
            <i className="ri-price-tag-3-line"></i>
          </button>

          {isMarkupPanelOpen && (
            <div className="absolute right-0 top-12 z-40 flex max-h-[70vh] w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg border border-cream-200 bg-white shadow-2xl shadow-black/20 dark:border-ink-700 dark:bg-ink-800">
              <div className="flex items-center justify-between border-b border-cream-200 px-4 py-3 dark:border-ink-700">
                <div>
                  <p className="text-sm font-bold text-cream-900 dark:text-white">Reader Markups</p>
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{bookmarkCount} bookmarks · {highlightCount} highlights</p>
                </div>
                <button type="button" title="Close" aria-label="Close" onClick={() => setIsMarkupPanelOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-cream-100 hover:text-vermilion dark:hover:bg-ink-700">
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <div className="overflow-y-auto">
                {sortedMarkups.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm font-bold text-gray-400">No markups yet</div>
                ) : (
                  sortedMarkups.map(markup => (
                    <button
                      type="button"
                      key={markup._id}
                      onClick={() => jumpToMarkup(markup.pageNumber)}
                      className="group flex w-full items-start gap-3 border-b border-cream-100 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-cream-50 dark:border-ink-700/60 dark:hover:bg-ink-900"
                    >
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${markup.type === 'bookmark' ? 'bg-vermilion text-white' : 'bg-yellow-300/70 text-cream-900'}`}>
                        <i className={markup.type === 'bookmark' ? 'ri-bookmark-fill' : 'ri-mark-pen-line'}></i>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold uppercase tracking-widest text-gray-400">Page {markup.pageNumber}</span>
                        <span className="mt-1 line-clamp-2 block text-sm font-bold text-cream-900 dark:text-white">
                          {markup.type === 'bookmark' ? 'Bookmarked page' : markup.text}
                        </span>
                      </span>
                      <span
                        role="button"
                        tabIndex={0}
                        title="Remove markup"
                        aria-label="Remove markup"
                        onClick={(event) => {
                          event.stopPropagation();
                          onDeleteMarkup?.(markup._id);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            event.stopPropagation();
                            onDeleteMarkup?.(markup._id);
                          }
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-300 opacity-100 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex h-10 items-center overflow-hidden rounded-lg border border-cream-200 bg-cream-50 shadow-inner dark:border-ink-700 dark:bg-ink-900">
          <button type="button" title="Previous page" onClick={() => goToPage(currentPage - 1)} disabled={!totalPages || currentPage <= 1} className="px-3 text-gray-500 transition-colors hover:bg-cream-200 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-ink-700 sm:px-4"><i className="ri-arrow-left-s-line"></i></button>
          <div className="flex items-center border-x border-cream-200 px-2 dark:border-ink-700">
            <span className="mr-2 hidden text-xs font-bold uppercase tracking-widest text-gray-400 sm:block">Page</span>
            <input
              type="number"
              value={currentPage}
              onChange={handleManualPageInput}
              min="1"
              max={totalPages || undefined}
              className="w-10 appearance-none bg-transparent text-center text-sm font-bold text-cream-900 outline-none dark:text-white"
            />
            <span className="ml-1 whitespace-nowrap text-xs font-bold text-gray-400">/ {totalPages || '...'}</span>
          </div>
          <button type="button" title="Next page" onClick={() => goToPage(currentPage + 1)} disabled={!totalPages || currentPage >= totalPages} className="px-3 text-gray-500 transition-colors hover:bg-cream-200 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-ink-700 sm:px-4"><i className="ri-arrow-right-s-line"></i></button>
        </div>
      </div>
    </div>
  );
}
