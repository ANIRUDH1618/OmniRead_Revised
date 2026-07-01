import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: { 
        type: String, 
        required: true, 
        lowercase: true, 
        trim: true 
    },
    coverUrl: { type: String, required: true }, 
    fileUrl: { type: String, required: true },  // This serves as "Chapter 1" or the base file
    
    // NEW: Array to hold appended parts/chapters
    chapters: [{
        title: { type: String, required: true },
        fileUrl: { type: String, required: true },
        addedAt: { type: Date, default: Date.now }
    }],
    
    uploader: { type: mongoose.Schema.ObjectId, ref: 'User' }, 
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Book', bookSchema);