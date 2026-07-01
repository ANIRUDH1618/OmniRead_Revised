import { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import { useAuth } from '../context/AuthContext';
import UploadTabs from '../components/inscribe/UploadTabs';
import FileDropzone from '../components/inscribe/FileDropzone';
import { CATEGORY_CONFIG } from '../config/categories';
import AppendChapter from '../components/inscribe/AppendChapter';

export default function Inscribe() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('new');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '', author: '', category: '', existingBookId: '', chapterTitle: '',
    cover: null, file: null
  });
  const [coverPreview, setCoverPreview] = useState(null);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (name === 'cover' && files[0]) setCoverPreview(URL.createObjectURL(files[0]));
    setFormData({ ...formData, [name]: files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Validation based on Mode
    if (mode === 'new' && (!formData.title || !formData.author || !formData.cover || !formData.file)) {
      alert("Please fill all fields and provide both Cover Art and Manuscript.");
      return;
    }
    if (mode === 'append' && (!formData.existingBookId || !formData.chapterTitle || !formData.file)) {
      alert("Please select a book, provide a chapter title, and upload the file.");
      return;
    }

    setLoading(true);

    // 2. Package the files for Express/Multer dynamically
    const uploadData = new FormData();
    uploadData.append('uploaderId', user._id);
    uploadData.append('mode', mode); 

    if (mode === 'new') {
      uploadData.append('title', formData.title);
      uploadData.append('author', formData.author);
      uploadData.append('category', formData.category);
      uploadData.append('cover', formData.cover);
    } else {
      uploadData.append('existingBookId', formData.existingBookId);
      uploadData.append('chapterTitle', formData.chapterTitle);
    }
    
    uploadData.append('file', formData.file);

    try {
      const response = await fetch('/api/books/upload', {
        method: 'POST',
        body: uploadData, 
      });

      const data = await response.json();

      if (response.ok && data.success) {
        navigate('/library');
      } else {
        alert(data.message || 'Failed to inscribe tome.');
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert('Connection to the Archive failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-[fadeIn_0.5s_ease-out] max-w-4xl mx-auto h-full flex flex-col pb-12">

      <div className="flex-1 bg-white dark:bg-ink-800 rounded-2xl border border-cream-200 dark:border-ink-700 shadow-sm p-8">

        <UploadTabs mode={mode} setMode={setMode} />

        <form onSubmit={handleSubmit} className="space-y-8">

          {mode === 'new' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-[fadeIn_0.3s_ease-out]">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Tome Title</label>
                <input type="text" name="title" onChange={handleInputChange} placeholder="e.g., Meditations" className="w-full bg-cream-50 dark:bg-ink-900 border border-cream-200 dark:border-ink-700 rounded-lg py-3 px-4 text-sm dark:text-white focus:outline-none focus:border-vermilion" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Author</label>
                <input type="text" name="author" onChange={handleInputChange} placeholder="e.g., Marcus Aurelius" className="w-full bg-cream-50 dark:bg-ink-900 border border-cream-200 dark:border-ink-700 rounded-lg py-3 px-4 text-sm dark:text-white focus:outline-none focus:border-vermilion" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Category</label>
                <select name="category" value={formData.category} onChange={handleInputChange} className="w-full bg-cream-50 dark:bg-ink-900 border border-cream-200 dark:border-ink-700 rounded-lg py-3 px-4 text-sm dark:text-white focus:outline-none focus:border-vermilion">
                  <option value="" disabled>Select a genre...</option>
                  {CATEGORY_CONFIG.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-[fadeIn_0.3s_ease-out]">
              <AppendChapter value={formData.existingBookId} onChange={handleInputChange} />
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Chapter / Part Title</label>
                <input type="text" name="chapterTitle" onChange={handleInputChange} placeholder="e.g., Vol 2: The Dark Continent" className="w-full bg-cream-50 dark:bg-ink-900 border border-cream-200 dark:border-ink-700 rounded-lg py-3 px-4 text-sm dark:text-white focus:outline-none focus:border-vermilion" />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-cream-100 dark:border-ink-700/50">
            {mode === 'new' && (
              <FileDropzone
                label="Cover Art" id="cover" accept="image/*" file={formData.cover} preview={coverPreview} onChange={handleFileChange}
                icon="ri-image-add-line" description="JPG, PNG (Max 5MB)"
              />
            )}
            <div className={mode === 'append' ? 'md:col-span-2' : ''}>
              <FileDropzone
                label={mode === 'new' ? "Manuscript (PDF/EPUB)" : "New Chapter / Part (PDF/EPUB)"}
                id="file" accept=".pdf,.epub" file={formData.file} onChange={handleFileChange}
                icon="ri-book-read-line" description="Max 50MB per file"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-vermilion text-white font-bold py-4 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all">
            {loading ? (
              <><i className="ri-loader-4-line animate-spin text-xl mr-2"></i> Inscribing to Archive...</>
            ) : 'Complete Inscription'}
          </button>
        </form>

      </div>
    </div>
  );
}