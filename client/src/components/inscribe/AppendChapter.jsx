import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AppendChapter({ value, onChange }) {
  const { user } = useAuth();
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyBooks = async () => {
      if (!user) return;
      
      try {
        const res = await fetch('/api/books');
        const data = await res.json();
        
        if (data.success) {
          // Filter the archive to ONLY show books uploaded by this specific user
          const userBooks = data.data.filter(book => book.uploader === user._id);
          setMyBooks(userBooks);
        }
      } catch (err) {
        console.error("Failed to fetch user's archives:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyBooks();
  }, [user]);

  return (
    <div className="animate-[fadeIn_0.3s_ease-out]">
      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
        Select Existing Archive
      </label>
      
      <div className="relative">
        <select 
          name="existingBookId" 
          value={value} 
          onChange={onChange} 
          className="w-full bg-cream-50 dark:bg-ink-900 border border-cream-200 dark:border-ink-700 rounded-lg py-3 px-4 text-sm text-cream-900 dark:text-white focus:outline-none focus:border-vermilion appearance-none cursor-pointer"
        >
          <option value="" disabled>Select a tome you previously inscribed...</option>
          
          {loading ? (
            <option value="" disabled>Dusting off your personal archives...</option>
          ) : myBooks.length > 0 ? (
            myBooks.map(book => (
              <option key={book._id} value={book._id}>{book.title}</option>
            ))
          ) : (
            <option value="" disabled>You haven't inscribed any tomes yet.</option>
          )}
        </select>
        
        {/* Custom Dropdown Arrow */}
        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400">
          <i className="ri-arrow-down-s-line text-lg"></i>
        </div>
      </div>
    </div>
  );
}