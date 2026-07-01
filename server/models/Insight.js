import mongoose from 'mongoose';

const insightSchema = new mongoose.Schema({
    author: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 1000 },
    bookContext: { type: mongoose.Schema.ObjectId, ref: 'Book' }, // Optional linked book
    applauds: [{ type: mongoose.Schema.ObjectId, ref: 'User' }], // Array of users who liked it
    comments: [{
        user: { type: mongoose.Schema.ObjectId, ref: 'User' },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Insight', insightSchema);