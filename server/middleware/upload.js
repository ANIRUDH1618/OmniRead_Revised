import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Automatically create an "uploads" folder on your server if it doesn't exist
const dir = './uploads';
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
}

// Configure local disk storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Save files to the local 'uploads' folder
    },
    filename: function (req, file, cb) {
        // Create a unique filename: cover-123456789.png
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // Set the limit to a massive 50MB!
    }
});

export default upload; 