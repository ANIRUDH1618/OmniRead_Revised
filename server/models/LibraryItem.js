import mongoose from 'mongoose';

// NEW: Sub-schema to track progress per individual chapter
const chapterProgressSchema = new mongoose.Schema({
    chapterIndex: { type: Number, required: true },
    currentPage: { type: Number, default: 1 },
    totalPages: { type: Number, default: 1 },
    progress: { type: Number, default: 0 }
}, { _id: false });

const libraryItemSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    book: { type: mongoose.Schema.ObjectId, ref: 'Book', required: true },
    progress: { type: Number, default: 0 }, // This is now the COMBINED percentage of all chapters
    chapterProgress: [chapterProgressSchema], // The array we just created
    lastReadChapter: { type: Number, default: 0 }, // Remembers which chapter to open when you click "Continue"
    lastRead: { type: Date, default: Date.now },
    isCompleted: { type: Boolean, default: false }
});

libraryItemSchema.index({ user: 1, book: 1 }, { unique: true });

export default mongoose.model('LibraryItem', libraryItemSchema);