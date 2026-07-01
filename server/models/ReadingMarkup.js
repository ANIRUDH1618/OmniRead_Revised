import mongoose from 'mongoose';

const normalizedRectSchema = new mongoose.Schema({
    x: { type: Number, required: true, min: 0, max: 1 },
    y: { type: Number, required: true, min: 0, max: 1 },
    width: { type: Number, required: true, min: 0, max: 1 },
    height: { type: Number, required: true, min: 0, max: 1 }
}, { _id: false });

const readingMarkupSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.ObjectId, ref: 'User', required: true, index: true },
    book: { type: mongoose.Schema.ObjectId, ref: 'Book', required: true, index: true },
    chapterIndex: { type: Number, required: true, default: 0, min: 0, index: true },
    pageNumber: { type: Number, required: true, min: 1, index: true },
    type: { type: String, required: true, enum: ['highlight', 'bookmark'], index: true },
    color: { type: String, default: '#facc15', trim: true },
    text: { type: String, default: '', trim: true, maxlength: 5000 },
    note: { type: String, default: '', trim: true, maxlength: 2000 },
    rects: { type: [normalizedRectSchema], default: [] }
}, { timestamps: true });

readingMarkupSchema.index({ user: 1, book: 1, chapterIndex: 1, pageNumber: 1, type: 1, createdAt: -1 });
readingMarkupSchema.index(
    { user: 1, book: 1, chapterIndex: 1, pageNumber: 1, type: 1 },
    { unique: true, partialFilterExpression: { type: 'bookmark' } }
);

readingMarkupSchema.pre('validate', function validateMarkup(next) {
    if (this.type === 'highlight') {
        if (!this.text || !this.text.trim()) {
            this.invalidate('text', 'Highlighted text is required.');
        }
        if (!this.rects || this.rects.length === 0) {
            this.invalidate('rects', 'At least one highlight rectangle is required.');
        }
    }

    next();
});

export default mongoose.model('ReadingMarkup', readingMarkupSchema);
