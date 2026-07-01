import BookCard from './BookCard';

export default function BookGrid({ books, currentUser, onDelete }) {
  if (books.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-[fadeIn_0.5s_ease-out]">
        <i className="ri-book-3-line text-6xl text-cream-200 dark:text-ink-700 mb-4"></i>
        <h3 className="text-xl font-serif font-bold text-cream-900 dark:text-white mb-2">No Tomes Found</h3>
        <p className="text-gray-500 text-sm">There are currently no items in this category.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 lg:gap-8 pb-12">
      {books.map((book) => (
        <BookCard key={book.id} book={book} currentUser={currentUser} onDelete={onDelete} />
      ))}
    </div>
  );
}