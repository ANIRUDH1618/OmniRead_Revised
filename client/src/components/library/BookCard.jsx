import { useNavigate } from 'react-router-dom';

export default function BookCard({ book, currentUser, onDelete }) {
  const navigate = useNavigate();
  // Check if the currently logged-in user is the one who uploaded this book
  const isOwner = currentUser && book.uploader === currentUser._id;

  return (
    <div 
      onClick={() => navigate(`/book/${book.id}`)} // <-- Changed from /read/ to /book/
      className="group relative cursor-pointer flex flex-col h-full animate-[fadeIn_0.4s_ease-out]"
    >
      
      {/* Delete Button (Only visible on hover, and only to the owner) */}
      {isOwner && (
        <button 
          onClick={(e) => {
            e.preventDefault(); 
            e.stopPropagation(); // Prevents click from bubbling up to the card navigation
            onDelete(book.id);
          }}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-red-500/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all shadow-lg hover:scale-110"
          title="Erase from Archive"
        >
          <i className="ri-delete-bin-line text-sm font-bold"></i>
        </button>
      )}

      {/* Premium Cover Art container */}
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-4 shadow-md group-hover:shadow-2xl group-hover:-translate-y-1 transition-all duration-500 border border-cream-200 dark:border-ink-700 group-hover:border-vermilion/50">
        <img 
          src={book.cover} 
          alt={book.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
        />
        
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-white/90 text-vermilion flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-xl translate-y-4 group-hover:translate-y-0">
                <i className="ri-book-read-fill text-xl"></i>
            </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/90 via-black/40 to-transparent pt-12 pb-3 px-4 z-10">
          <div className="flex justify-between text-white text-xs font-bold mb-2">
            <span>{book.progress}%</span>
          </div>
          <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden">
            <div className="h-full bg-vermilion rounded-full transition-all duration-1000" style={{ width: `${book.progress}%` }}></div>
          </div>
        </div>
      </div>

      {/* Clean Metadata */}
      <div className="flex-1 flex flex-col px-1">
        <h4 className="font-bold text-cream-900 dark:text-white leading-tight mb-1 group-hover:text-vermilion transition-colors line-clamp-2">
          {book.title}
        </h4>
        <p className="text-xs text-gray-500 mt-auto">{book.author}</p>
      </div>
    </div>
  );
}