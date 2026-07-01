import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const DEFAULT_PAGE_RATIO = 842 / 595;
const PAGE_GAP = 18;
const RENDER_BUFFER = 3;
const MIN_PAGE_WIDTH = 320;
const MAX_FIT_WIDTH = 920;
const MIN_ZOOM = 0.65;
const MAX_ZOOM = 2.75;
const HIGHLIGHT_COLOR = '#facc15';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const buildRenderWindow = (centerPage, totalPages) => {
  const pages = new Set();
  if (!totalPages) return pages;

  const center = clamp(Number(centerPage) || 1, 1, totalPages);
  const start = Math.max(1, center - RENDER_BUFFER);
  const end = Math.min(totalPages, center + RENDER_BUFFER);

  for (let page = start; page <= end; page += 1) {
    pages.add(page);
  }

  return pages;
};

const getDevicePixelRatio = (renderWidth) => {
  const browserRatio = window.devicePixelRatio || 1;
  const cap = renderWidth > 1500 ? 1.35 : 1.75;
  return Math.min(browserRatio, cap);
};

const getElementFromNode = (node) => {
  if (!node) return null;
  return node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
};

const getReaderPageNode = (node) => {
  return getElementFromNode(node)?.closest('[data-reader-page="true"]') || null;
};

const normalizeSelectionText = (text) => text.replace(/\s+/g, ' ').trim();

const getRangeRectsForPage = (range, pageNode) => {
  const pageRect = pageNode.getBoundingClientRect();

  return Array.from(range.getClientRects())
    .map(rect => {
      const left = clamp(rect.left, pageRect.left, pageRect.right);
      const right = clamp(rect.right, pageRect.left, pageRect.right);
      const top = clamp(rect.top, pageRect.top, pageRect.bottom);
      const bottom = clamp(rect.bottom, pageRect.top, pageRect.bottom);

      return {
        x: (left - pageRect.left) / pageRect.width,
        y: (top - pageRect.top) / pageRect.height,
        width: (right - left) / pageRect.width,
        height: (bottom - top) / pageRect.height,
        viewportLeft: left,
        viewportBottom: bottom,
        viewportWidth: right - left
      };
    })
    .filter(rect => rect.width > 0.001 && rect.height > 0.001);
};

function ReaderLoader({ progress }) {
  return (
    <div className="flex h-[70vh] min-w-[280px] flex-col items-center justify-center text-vermilion">
      <i className="ri-loader-4-line mb-4 animate-spin text-4xl"></i>
      <p className="font-serif text-sm font-bold uppercase tracking-widest">Loading PDF</p>
      {progress > 0 && (
        <div className="mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-white/60 dark:bg-ink-800">
          <div className="h-full bg-vermilion transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

function PagePlaceholder({ pageNumber }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center text-gray-300 dark:text-gray-700">
      <i className="ri-file-paper-2-line mb-2 text-3xl opacity-50"></i>
      <span className="text-xs font-bold uppercase tracking-widest opacity-60">Page {pageNumber}</span>
    </div>
  );
}

function PageMarkups({ pageMarkups }) {
  const highlights = pageMarkups?.highlights || [];
  const bookmark = pageMarkups?.bookmark;

  return (
    <>
      {highlights.length > 0 && (
        <div className="pointer-events-none absolute inset-0 z-10">
          {highlights.flatMap(markup => (
            (markup.rects || []).map((rect, rectIndex) => (
              <div
                key={`${markup._id}-${rectIndex}`}
                className="absolute rounded-[2px]"
                style={{
                  left: `${rect.x * 100}%`,
                  top: `${rect.y * 100}%`,
                  width: `${rect.width * 100}%`,
                  height: `${rect.height * 100}%`,
                  backgroundColor: markup.color || HIGHLIGHT_COLOR,
                  opacity: 0.38,
                  mixBlendMode: 'multiply'
                }}
              />
            ))
          ))}
        </div>
      )}

      {bookmark && (
        <div className="pointer-events-none absolute left-4 top-0 z-20 flex h-12 w-8 items-center justify-center rounded-b bg-vermilion text-white shadow-lg shadow-black/20">
          <i className="ri-bookmark-fill"></i>
        </div>
      )}
    </>
  );
}

export default function PdfViewer({
  fileUrl,
  currentPage,
  onPageChange,
  setTotalPages,
  scale,
  setScale,
  markups = [],
  onCreateHighlight
}) {
  const viewerRef = useRef(null);
  const pageRefs = useRef(new Map());
  const scrollRafRef = useRef(null);
  const isAutoScrolling = useRef(false);
  const autoScrollTimeoutRef = useRef(null);
  const previousScaleRef = useRef(scale);
  const zoomAnchorRef = useRef(null);

  const [numPages, setNumPages] = useState(null);
  const [fitWidth, setFitWidth] = useState(720);
  const [renderScale, setRenderScale] = useState(scale);
  const [pageRatios, setPageRatios] = useState({});
  const [loadProgress, setLoadProgress] = useState(0);
  const [documentError, setDocumentError] = useState('');
  const [selectionPrompt, setSelectionPrompt] = useState(null);

  const livePageWidth = Math.round(fitWidth * scale);
  const renderPageWidth = Math.round(fitWidth * renderScale);
  const pagesToRender = useMemo(() => buildRenderWindow(currentPage, numPages), [currentPage, numPages]);
  const devicePixelRatio = useMemo(() => getDevicePixelRatio(renderPageWidth), [renderPageWidth]);

  const markupsByPage = useMemo(() => {
    const byPage = new Map();

    markups.forEach(markup => {
      const pageNumber = Number(markup.pageNumber);
      if (!pageNumber) return;

      const pageBucket = byPage.get(pageNumber) || { highlights: [], bookmark: null };
      if (markup.type === 'bookmark') {
        pageBucket.bookmark = markup;
      } else if (markup.type === 'highlight') {
        pageBucket.highlights.push(markup);
      }
      byPage.set(pageNumber, pageBucket);
    });

    return byPage;
  }, [markups]);

  const registerPageRef = useCallback((pageNumber, node) => {
    if (node) {
      pageRefs.current.set(pageNumber, node);
    } else {
      pageRefs.current.delete(pageNumber);
    }
  }, []);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return undefined;

    const updateFitWidth = () => {
      const horizontalPadding = viewer.clientWidth < 640 ? 32 : 88;
      const nextWidth = clamp(viewer.clientWidth - horizontalPadding, MIN_PAGE_WIDTH, MAX_FIT_WIDTH);
      setFitWidth(Math.round(nextWidth));
    };

    updateFitWidth();
    const resizeObserver = new ResizeObserver(updateFitWidth);
    resizeObserver.observe(viewer);

    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setRenderScale(scale), 160);
    return () => clearTimeout(timer);
  }, [scale]);

  useLayoutEffect(() => {
    const viewer = viewerRef.current;
    const previousScale = previousScaleRef.current;

    if (!viewer || previousScale === scale) return;

    const anchorY = zoomAnchorRef.current?.anchorY ?? viewer.clientHeight / 2;
    const ratio = scale / previousScale;
    viewer.scrollTop = (viewer.scrollTop + anchorY) * ratio - anchorY;
    previousScaleRef.current = scale;
    zoomAnchorRef.current = null;
  }, [scale]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(scrollRafRef.current);
      clearTimeout(autoScrollTimeoutRef.current);
    };
  }, []);

  const handleDocumentLoadSuccess = useCallback((pdf) => {
    setNumPages(pdf.numPages);
    setTotalPages(pdf.numPages);
    setDocumentError('');
    setLoadProgress(100);
  }, [setTotalPages]);

  const handleDocumentLoadProgress = useCallback(({ loaded, total }) => {
    if (!total) return;
    setLoadProgress(Math.min(100, Math.round((loaded / total) * 100)));
  }, []);

  const handlePageLoadSuccess = useCallback((page) => {
    const width = page.originalWidth || page.width;
    const height = page.originalHeight || page.height;
    const nextRatio = width ? height / width : DEFAULT_PAGE_RATIO;

    setPageRatios(prev => {
      if (Math.abs((prev[page.pageNumber] || 0) - nextRatio) < 0.001) return prev;
      return { ...prev, [page.pageNumber]: nextRatio };
    });
  }, []);

  const updateCurrentPageFromScroll = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer || !numPages || isAutoScrolling.current) return;

    const viewerRect = viewer.getBoundingClientRect();
    const viewportCenter = viewerRect.top + viewer.clientHeight / 2;
    let closestPage = currentPage;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const [pageNumber, pageNode] of pageRefs.current.entries()) {
      const pageRect = pageNode.getBoundingClientRect();
      if (pageRect.bottom < viewerRect.top || pageRect.top > viewerRect.bottom) continue;

      const pageCenter = pageRect.top + pageRect.height / 2;
      const distance = Math.abs(pageCenter - viewportCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestPage = pageNumber;
      }
    }

    if (closestPage !== currentPage) onPageChange(closestPage);
  }, [currentPage, numPages, onPageChange]);

  const handleScroll = useCallback(() => {
    setSelectionPrompt(null);
    if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = requestAnimationFrame(updateCurrentPageFromScroll);
  }, [updateCurrentPageFromScroll]);

  const handleSelectionMouseUp = useCallback(() => {
    window.setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setSelectionPrompt(null);
        return;
      }

      const selectedText = normalizeSelectionText(selection.toString());
      const anchorPage = getReaderPageNode(selection.anchorNode);
      const focusPage = getReaderPageNode(selection.focusNode);

      if (!selectedText || !anchorPage || anchorPage !== focusPage) {
        setSelectionPrompt(null);
        return;
      }

      const pageNumber = Number(anchorPage.dataset.pageNumber);
      const range = selection.getRangeAt(0);
      const rects = getRangeRectsForPage(range, anchorPage);
      const lastRect = rects.at(-1);

      if (!pageNumber || rects.length === 0 || !lastRect) {
        setSelectionPrompt(null);
        return;
      }

      setSelectionPrompt({
        pageNumber,
        text: selectedText,
        rects: rects.map(({ x, y, width, height }) => ({ x, y, width, height })),
        x: clamp(lastRect.viewportLeft + lastRect.viewportWidth / 2, 96, window.innerWidth - 96),
        y: clamp(lastRect.viewportBottom + 12, 88, window.innerHeight - 56)
      });
    }, 0);
  }, []);

  const clearSelection = useCallback(() => {
    window.getSelection()?.removeAllRanges();
    setSelectionPrompt(null);
  }, []);

  const saveSelectionHighlight = useCallback(async () => {
    if (!selectionPrompt) return;

    const saved = await onCreateHighlight?.({
      pageNumber: selectionPrompt.pageNumber,
      text: selectionPrompt.text,
      rects: selectionPrompt.rects,
      color: HIGHLIGHT_COLOR
    });

    if (saved) clearSelection();
  }, [clearSelection, onCreateHighlight, selectionPrompt]);

  useEffect(() => {
    if (!numPages) return;

    const pageEl = pageRefs.current.get(currentPage);
    const viewer = viewerRef.current;
    if (!pageEl || !viewer) return;

    const viewerRect = viewer.getBoundingClientRect();
    const pageRect = pageEl.getBoundingClientRect();
    const pageIsVisible = pageRect.bottom > viewerRect.top + 80 && pageRect.top < viewerRect.bottom - 80;

    if (pageIsVisible) return;

    isAutoScrolling.current = true;
    clearTimeout(autoScrollTimeoutRef.current);
    pageEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    autoScrollTimeoutRef.current = setTimeout(() => {
      isAutoScrolling.current = false;
    }, 260);
  }, [currentPage, livePageWidth, numPages]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return undefined;

    const handleWheel = (event) => {
      if (!event.ctrlKey) return;

      event.preventDefault();
      const viewerRect = viewer.getBoundingClientRect();
      zoomAnchorRef.current = { anchorY: event.clientY - viewerRect.top };

      const delta = -event.deltaY * 0.0025;
      setScale(prev => clamp(prev + delta, MIN_ZOOM, MAX_ZOOM));
    };

    viewer.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewer.removeEventListener('wheel', handleWheel);
  }, [setScale]);

  const jumpByPage = (direction) => {
    if (!numPages) return;
    const nextPage = clamp(currentPage + direction, 1, numPages);
    if (nextPage !== currentPage) onPageChange(nextPage);
  };

  return (
    <div
      ref={viewerRef}
      onScroll={handleScroll}
      onMouseUp={handleSelectionMouseUp}
      className="w-full flex-1 overflow-auto overscroll-contain bg-gray-300 text-cream-900 dark:bg-[#111214] dark:text-gray-100"
    >
      <style>{`
        .omniread-pdf-document {
          width: 100%;
        }

        .omniread-pdf-page {
          contain: layout paint style;
          user-select: text;
        }

        .omniread-pdf-page .react-pdf__Page {
          width: 100% !important;
          height: auto !important;
          background: #ffffff !important;
        }

        .omniread-pdf-page .react-pdf__Page canvas {
          display: block;
          width: 100% !important;
          height: auto !important;
        }

        .omniread-pdf-page .annotationLayer,
        .omniread-pdf-page .textLayer {
          border-radius: 2px;
        }

        .omniread-pdf-page .textLayer {
          inset: 0 !important;
          width: 100% !important;
          height: 100% !important;
          z-index: 15;
        }

        .omniread-pdf-page .textLayer ::selection {
          background: rgba(250, 204, 21, 0.45);
        }
      `}</style>

      <div className="min-h-full w-full px-4 py-6 sm:px-8 sm:py-8">
        <Document
          key={fileUrl}
          className="omniread-pdf-document flex flex-col items-center"
          file={fileUrl}
          onLoadSuccess={handleDocumentLoadSuccess}
          onLoadProgress={handleDocumentLoadProgress}
          onLoadError={(error) => setDocumentError(error.message)}
          loading={<ReaderLoader progress={loadProgress} />}
          error={
            <div className="flex h-[70vh] flex-col items-center justify-center text-center text-red-500">
              <i className="ri-error-warning-line mb-4 text-5xl"></i>
              <p className="font-serif font-bold">This PDF could not be loaded inside the reader.</p>
              {documentError && <p className="mt-2 max-w-md text-sm text-gray-500">{documentError}</p>}
            </div>
          }
        >
          <div className="flex flex-col items-center pb-24" style={{ gap: `${PAGE_GAP}px` }}>
            {Array.from({ length: numPages || 0 }, (_, index) => {
              const pageNumber = index + 1;
              const pageRatio = pageRatios[pageNumber] || DEFAULT_PAGE_RATIO;
              const pageHeight = Math.round(livePageWidth * pageRatio);
              const shouldRender = pagesToRender.has(pageNumber);
              const pageMarkups = markupsByPage.get(pageNumber);

              return (
                <div
                  key={`page-${pageNumber}`}
                  id={`page-${pageNumber}`}
                  data-reader-page="true"
                  data-page-number={pageNumber}
                  ref={(node) => registerPageRef(pageNumber, node)}
                  className="omniread-pdf-page relative flex items-start justify-center overflow-hidden rounded-sm bg-white shadow-2xl shadow-black/20 ring-1 ring-black/10 dark:shadow-black/60"
                  style={{ width: `${livePageWidth}px`, minHeight: `${pageHeight}px` }}
                >
                  {shouldRender ? (
                    <Page
                      className="omniread-react-pdf-page"
                      pageNumber={pageNumber}
                      width={renderPageWidth}
                      devicePixelRatio={devicePixelRatio}
                      renderTextLayer
                      renderAnnotationLayer
                      onLoadSuccess={handlePageLoadSuccess}
                      loading={<PagePlaceholder pageNumber={pageNumber} />}
                      error={<PagePlaceholder pageNumber={pageNumber} />}
                    />
                  ) : (
                    <PagePlaceholder pageNumber={pageNumber} />
                  )}
                  <PageMarkups pageMarkups={pageMarkups} />
                  <div className="pointer-events-none absolute bottom-3 right-3 z-20 rounded bg-black/50 px-2 py-1 text-[10px] font-bold text-white/90">
                    {pageNumber}
                  </div>
                </div>
              );
            })}
          </div>
        </Document>
      </div>

      {selectionPrompt && (
        <div
          className="fixed z-50 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-cream-200 bg-white p-1 shadow-2xl shadow-black/20 dark:border-ink-700 dark:bg-ink-800"
          style={{ left: `${selectionPrompt.x}px`, top: `${selectionPrompt.y}px` }}
          onMouseDown={(event) => event.preventDefault()}
        >
          <button
            type="button"
            title="Highlight"
            aria-label="Highlight"
            onClick={saveSelectionHighlight}
            className="flex h-9 w-9 items-center justify-center rounded-md bg-yellow-300 text-cream-900 transition-colors hover:bg-yellow-400"
          >
            <i className="ri-mark-pen-line"></i>
          </button>
          <button
            type="button"
            title="Cancel"
            aria-label="Cancel"
            onClick={clearSelection}
            className="flex h-9 w-9 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-cream-100 hover:text-vermilion dark:hover:bg-ink-700"
          >
            <i className="ri-close-line"></i>
          </button>
        </div>
      )}

      <button
        type="button"
        aria-label="Previous page"
        onClick={() => jumpByPage(-1)}
        className="fixed inset-y-20 left-0 z-10 hidden w-12 cursor-w-resize bg-transparent sm:block"
      />
      <button
        type="button"
        aria-label="Next page"
        onClick={() => jumpByPage(1)}
        className="fixed inset-y-20 right-0 z-10 hidden w-12 cursor-e-resize bg-transparent sm:block"
      />
    </div>
  );
}
