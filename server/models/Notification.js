import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    recipient: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    sender: { type: mongoose.Schema.ObjectId, ref: 'User' }, // Optional (e.g., for Applauds)
    type: { 
        type: String, 
        required: true, 
        enum: ['applaud', 'comment', 'system', 'streak'] 
    },
    message: { type: String, required: true },
    link: { type: String }, // URL to redirect to when clicked
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Notification', notificationSchema);