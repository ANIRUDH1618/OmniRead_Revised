export default function NotificationButton({ onClick, hasUnread = false }) {
  return (
    <button 
      onClick={onClick}
      className="relative w-10 h-10 rounded-full bg-white dark:bg-ink-800 border border-cream-200 dark:border-ink-700 flex items-center justify-center text-gray-500 hover:text-vermilion transition-colors shadow-sm"
      aria-label="Notifications"
    >
      <i className="ri-notification-3-line"></i>
      
      {/* Dynamic Unread Indicator Badge */}
      {hasUnread && (
        <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-vermilion border-2 border-white dark:border-ink-800 rounded-full"></span>
      )}
    </button>
  );
}