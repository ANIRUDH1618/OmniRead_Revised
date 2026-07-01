import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: {
        type: String,
        minlength: 8,
        select: false,
        required: function() {
            return !this.providerAccounts || this.providerAccounts.length === 0;
        }
    },
    photo: { type: String, default: 'default' },
    providerAccounts: [{
        _id: false,
        provider: { type: String, enum: ['google', 'github'], required: true },
        providerId: { type: String, required: true }
    }],
    authProvider: { type: String, enum: ['local', 'google', 'github'], default: 'local' },
    otp: { type: String, select: false },
    otpExpires: { type: Date, select: false },
    createdAt: { type: Date, default: Date.now }
});

// Automatically hash the password before saving
userSchema.pre('save', async function() {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 12);
});

// Helper to check password
userSchema.methods.correctPassword = async function(candidatePassword, userPassword) {
    return await bcrypt.compare(candidatePassword, userPassword);
};

export default mongoose.model('User', userSchema);
