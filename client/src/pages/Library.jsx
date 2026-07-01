import { useState, useEffect, useMemo } from 'react';
import CategoryFilter from '../components/library/CategoryFilter';
import BookGrid from '../components/library/BookGrid';
import { useAuth } from '../context/AuthContext'; // 1. Import Auth
import { CATEGORY_CONFIG } from '../config/categories';

export default function Library() {
  const { user } = useAuth(); // 2. Get current user
  const [library, setLibrary] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch('/api/books');
        const data = await response.json();
        
        let progressMap = {};
        if (user) {
           // Fetch the overall progress for every book this user owns
           const progRes = await fetch(`/api/books/user-library/${user._id}`);
           const progData = await progRes.json();
           if (progData.success && progData.data) {
               progData.data.forEach(item => {
                   progressMap[item.book] = item.progress; 
               });
           }
        }

        if (data.success) {
          const formattedBooks = data.data.map(book => ({
            id: book._id,
            title: book.title,
            author: book.author,
            category: book.category,
            cover: book.coverUrl,
            fileUrl: book.fileUrl,
            uploader: book.uploader,
            progress: progressMap[book._id] || 0 // Use the mapped database progress instead of hardcoded 0
          }));
          setLibrary(formattedBooks);
        }
      } catch (error) {
        console.error("Failed to fetch from the Archives:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [user]);

  // 4. Create the Delete Function
  const handleDelete = async (bookId) => {
    // Optional: Add a confirmation dialog
    if (!window.confirm("Are you sure you want to erase this tome from the archives?")) return;

    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id }) // Send user ID to verify ownership
      });

      const data = await response.json();

      if (data.success) {
        // Remove the book from the React state immediately so the UI updates
        setLibrary(prevLibrary => prevLibrary.filter(book => book.id !== bookId));
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Failed to delete book:", error);
      alert("System unreachable. Could not erase tome.");
    }
  };

  const filteredBooks = useMemo(() => {
    if (activeCategory === 'all') return library;
    return library.filter(book => book.category === activeCategory);
  }, [activeCategory, library]);

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center text-vermilion text-lg font-serif font-bold animate-pulse">
        <i className="ri-loader-4-line animate-spin mr-3 text-2xl"></i> Dusting off the archives...
      </div>
    );
  }

  return (
    <div className="animate-[fadeIn_0.5s_ease-out] flex flex-col h-full">
      
      <div className="mb-8 border-b border-cream-200 dark:border-ink-700">
        <CategoryFilter 
          categories={CATEGORY_CONFIG} 
          activeCategory={activeCategory} 
          onSelect={setActiveCategory} 
        />
      </div>

      {/* 5. Pass currentUser and onDelete to the grid */}
      <BookGrid 
        books={filteredBooks} 
        currentUser={user} 
        onDelete={handleDelete} 
      />
      
    </div>
  );
}
