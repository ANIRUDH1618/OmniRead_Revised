import express from 'express';
import Book from '../models/Book.js';
import LibraryItem from '../models/LibraryItem.js';
import ReadingMarkup from '../models/ReadingMarkup.js';
import upload from '../middleware/upload.js';
import logger from '../utils/logger.js';

const router = express.Router();

const uploadMiddleware = upload.fields([
    { name: 'cover', maxCount: 1 },
    { name: 'file', maxCount: 1 }
]);

const toInteger = (value, fallback = 0) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const buildUploadUrl = (req, filename) => {
    const configuredBaseUrl = process.env.PUBLIC_API_URL || process.env.API_URL;
    const baseUrl = configuredBaseUrl || `${req.protocol}://${req.get('host')}`;
    return `${baseUrl.replace(/\/$/, '')}/uploads/${filename}`;
};

const normalizeRects = (rects) => {
    if (!Array.isArray(rects)) return [];

    return rects
        .map(rect => {
            const x = clamp(Number(rect.x), 0, 1);
            const y = clamp(Number(rect.y), 0, 1);
            const width = clamp(Number(rect.width), 0, 1 - x);
            const height = clamp(Number(rect.height), 0, 1 - y);

            return { x, y, width, height };
        })
        .filter(rect => rect.width > 0.001 && rect.height > 0.001);
};

const sendRouteError = (res, error, message, details = {}) => {
    logger.error(message, { ...details, error });
    res.status(500).json({ success: false, message });
};

router.post('/upload', (req, res) => {
    uploadMiddleware(req, res, async function handleUpload(err) {
        if (err) {
            logger.warn('file upload rejected', { error: err });
            return res.status(400).json({ success: false, message: `Upload Failed: ${err.message}` });
        }

        try {
            const { mode, uploaderId, title, author, category, existingBookId, chapterTitle } = req.body;

            if (mode === 'new') {
                if (!req.files?.cover || !req.files?.file) {
                    return res.status(400).json({ success: false, message: 'Both cover art and manuscript file are required.' });
                }

                const coverUrl = buildUploadUrl(req, req.files.cover[0].filename);
                const fileUrl = buildUploadUrl(req, req.files.file[0].filename);

                const newBook = await Book.create({
                    title,
                    author,
                    category,
                    coverUrl,
                    fileUrl,
                    uploader: uploaderId
                });

                logger.info('book uploaded', { bookId: newBook._id, uploaderId });
                return res.status(201).json({ success: true, data: newBook });
            }

            if (mode === 'append') {
                if (!req.files?.file) {
                    return res.status(400).json({ success: false, message: 'A manuscript file is required to append a chapter.' });
                }
                if (!existingBookId || !chapterTitle) {
                    return res.status(400).json({ success: false, message: 'Please select an archive and provide a Chapter Title.' });
                }

                const fileUrl = buildUploadUrl(req, req.files.file[0].filename);
                const updatedBook = await Book.findByIdAndUpdate(
                    existingBookId,
                    { $push: { chapters: { title: chapterTitle, fileUrl } } },
                    { new: true }
                );

                if (!updatedBook) {
                    return res.status(404).json({ success: false, message: 'Original tome not found.' });
                }

                logger.info('chapter appended', { bookId: existingBookId, chapterTitle });
                return res.status(200).json({ success: true, data: updatedBook });
            }

            return res.status(400).json({ success: false, message: 'Unknown upload mode.' });
        } catch (dbError) {
            return sendRouteError(res, dbError, 'Database Error', { route: 'POST /api/books/upload' });
        }
    });
});

router.get('/', async (req, res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: books.length, data: books });
    } catch (error) {
        sendRouteError(res, error, 'Error fetching library.', { route: 'GET /api/books' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const bookId = req.params.id;
        const { userId } = req.body;
        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({ success: false, message: 'Tome not found in the archives.' });
        }

        if (book.uploader.toString() !== userId) {
            return res.status(403).json({ success: false, message: 'Forbidden. You may only delete your own inscriptions.' });
        }

        await Promise.all([
            Book.findByIdAndDelete(bookId),
            LibraryItem.deleteMany({ book: bookId }),
            ReadingMarkup.deleteMany({ book: bookId })
        ]);

        logger.info('book deleted', { bookId, userId });
        res.status(200).json({ success: true, message: 'Tome successfully erased.' });
    } catch (error) {
        sendRouteError(res, error, 'Failed to erase tome.', { route: 'DELETE /api/books/:id', bookId: req.params.id });
    }
});

router.get('/user-library/:userId', async (req, res) => {
    try {
        const items = await LibraryItem.find({ user: req.params.userId });
        res.status(200).json({ success: true, data: items });
    } catch (error) {
        sendRouteError(res, error, 'Failed to load user library.', { route: 'GET /api/books/user-library/:userId' });
    }
});

router.get('/:id/markups/:userId', async (req, res) => {
    try {
        const chapterIndex = Math.max(0, toInteger(req.query.chapterIndex, 0));
        const markups = await ReadingMarkup.find({
            user: req.params.userId,
            book: req.params.id,
            chapterIndex
        }).sort({ pageNumber: 1, createdAt: 1 });

        res.status(200).json({ success: true, data: markups });
    } catch (error) {
        sendRouteError(res, error, 'Failed to load reader markups.', {
            route: 'GET /api/books/:id/markups/:userId',
            bookId: req.params.id,
            userId: req.params.userId
        });
    }
});

router.post('/:id/markups', async (req, res) => {
    try {
        const { userId, type, text = '', note = '', color = '#facc15' } = req.body;
        const chapterIndex = Math.max(0, toInteger(req.body.chapterIndex, 0));
        const pageNumber = Math.max(1, toInteger(req.body.pageNumber, 1));

        if (!userId) {
            return res.status(400).json({ success: false, message: 'A user id is required to save reader markups.' });
        }
        if (!['highlight', 'bookmark'].includes(type)) {
            return res.status(400).json({ success: false, message: 'Markup type must be highlight or bookmark.' });
        }

        if (type === 'bookmark') {
            const bookmark = await ReadingMarkup.findOneAndUpdate(
                { user: userId, book: req.params.id, chapterIndex, pageNumber, type: 'bookmark' },
                {
                    $set: { color, note: note.trim(), text: '' },
                    $setOnInsert: { user: userId, book: req.params.id, chapterIndex, pageNumber, type: 'bookmark' }
                },
                { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
            );

            logger.info('bookmark saved', { bookId: req.params.id, userId, chapterIndex, pageNumber });
            return res.status(200).json({ success: true, data: bookmark });
        }

        const rects = normalizeRects(req.body.rects);
        if (!text.trim() || rects.length === 0) {
            return res.status(400).json({ success: false, message: 'Select readable text before saving a highlight.' });
        }

        const highlight = await ReadingMarkup.create({
            user: userId,
            book: req.params.id,
            chapterIndex,
            pageNumber,
            type: 'highlight',
            color,
            text: text.trim(),
            note: note.trim(),
            rects
        });

        logger.info('highlight saved', { bookId: req.params.id, userId, chapterIndex, pageNumber });
        res.status(201).json({ success: true, data: highlight });
    } catch (error) {
        sendRouteError(res, error, 'Failed to save reader markup.', {
            route: 'POST /api/books/:id/markups',
            bookId: req.params.id
        });
    }
});

router.delete('/:id/markups/:markupId', async (req, res) => {
    try {
        const { userId } = req.body;
        const markup = await ReadingMarkup.findOneAndDelete({
            _id: req.params.markupId,
            book: req.params.id,
            ...(userId ? { user: userId } : {})
        });

        if (!markup) {
            return res.status(404).json({ success: false, message: 'Reader markup not found.' });
        }

        logger.info('reader markup deleted', {
            bookId: req.params.id,
            markupId: req.params.markupId,
            type: markup.type
        });
        res.status(200).json({ success: true, data: markup });
    } catch (error) {
        sendRouteError(res, error, 'Failed to delete reader markup.', {
            route: 'DELETE /api/books/:id/markups/:markupId',
            bookId: req.params.id,
            markupId: req.params.markupId
        });
    }
});

router.get('/:id/progress/:userId', async (req, res) => {
    try {
        const item = await LibraryItem.findOne({ user: req.params.userId, book: req.params.id });
        res.status(200).json({ success: true, data: item });
    } catch (error) {
        sendRouteError(res, error, 'Failed to load reading progress.', {
            route: 'GET /api/books/:id/progress/:userId',
            bookId: req.params.id,
            userId: req.params.userId
        });
    }
});

router.put('/:id/progress', async (req, res) => {
    try {
        const { userId, progress, currentPage, totalPages, chapterIndex = 0 } = req.body;
        let item = await LibraryItem.findOne({ user: userId, book: req.params.id });

        if (!item) {
            item = new LibraryItem({
                user: userId,
                book: req.params.id,
                chapterProgress: [{ chapterIndex, currentPage, totalPages, progress }]
            });
        } else {
            const chapIdx = item.chapterProgress.findIndex(cp => cp.chapterIndex === chapterIndex);
            if (chapIdx > -1) {
                if (currentPage) item.chapterProgress[chapIdx].currentPage = currentPage;
                if (totalPages) item.chapterProgress[chapIdx].totalPages = totalPages;
                if (progress !== undefined) item.chapterProgress[chapIdx].progress = progress;
            } else {
                item.chapterProgress.push({ chapterIndex, currentPage, totalPages, progress });
            }
        }

        let totalRead = 0;
        let totalAvailable = 0;
        item.chapterProgress.forEach(cp => {
            totalRead += cp.currentPage;
            totalAvailable += cp.totalPages;
        });

        item.progress = totalAvailable > 0 ? Math.min(100, Math.round((totalRead / totalAvailable) * 100)) : 0;
        item.lastReadChapter = chapterIndex;
        item.lastRead = Date.now();

        await item.save();
        res.status(200).json({ success: true, data: item });
    } catch (error) {
        sendRouteError(res, error, 'Failed to save progress.', {
            route: 'PUT /api/books/:id/progress',
            bookId: req.params.id
        });
    }
});

router.get('/dashboard/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        const recentActivity = await LibraryItem.findOne({ user: userId })
            .sort({ lastRead: -1 })
            .populate('book');

        let formattedRecentBook = null;

        if (recentActivity?.book) {
            const currentChap = recentActivity.chapterProgress.find(cp => cp.chapterIndex === recentActivity.lastReadChapter);
            formattedRecentBook = {
                _id: recentActivity.book._id,
                title: recentActivity.book.title,
                author: recentActivity.book.author,
                category: recentActivity.book.category,
                coverUrl: recentActivity.book.coverUrl,
                fileUrl: recentActivity.book.fileUrl,
                progress: recentActivity.progress,
                currentPage: currentChap ? currentChap.currentPage : 1,
                lastReadChapter: recentActivity.lastReadChapter || 0
            };
        } else {
            const latestUpload = await Book.findOne({ uploader: userId }).sort({ createdAt: -1 });
            if (latestUpload) {
                formattedRecentBook = {
                    ...latestUpload._doc,
                    progress: 0,
                    currentPage: 1,
                    lastReadChapter: 0
                };
            }
        }

        const allItems = await LibraryItem.find({ user: userId });

        const totalPagesRead = allItems.reduce((sum, item) => {
            const itemPages = item.chapterProgress.reduce((chapSum, cp) => chapSum + Math.max(0, cp.currentPage - 1), 0);
            return sum + itemPages;
        }, 0);

        const booksFinished = allItems.filter(item => item.progress >= 100 || item.isCompleted).length;

        res.status(200).json({
            success: true,
            data: {
                recentBook: formattedRecentBook,
                stats: { totalPagesRead, booksFinished }
            }
        });
    } catch (error) {
        sendRouteError(res, error, 'Failed to load dashboard data.', {
            route: 'GET /api/books/dashboard/:userId',
            userId: req.params.userId
        });
    }
});

export default router;
