import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <header className="relative flex flex-col items-center justify-center text-center px-6 pt-20 pb-24 lg:pt-32 lg:pb-40 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] lg:w-[600px] lg:h-[600px] bg-vermilion/5 dark:bg-vermilion/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <h1 className="relative z-10 text-5xl lg:text-7xl font-serif font-bold leading-tight mb-6 max-w-4xl text-cream-900 dark:text-white animate-[fadeIn_0.5s_ease-out]">
        The ultimate sanctuary for your <span className="text-vermilion italic">digital library.</span>
      </h1>
      
      <p className="relative z-10 text-lg lg:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mb-10 leading-relaxed animate-[fadeIn_0.7s_ease-out]">
        Upload your tomes, track your reading streaks, and consult the Oracle AI to uncover deeper insights hidden within the pages.
      </p>
      
      <div className="relative z-10 flex flex-col sm:flex-row gap-4 animate-[fadeIn_0.9s_ease-out]">
        <Link to="/login" className="px-8 py-4 bg-vermilion text-white font-bold text-lg rounded-xl shadow-xl shadow-vermilion/20 hover:-translate-y-1 hover:shadow-vermilion/40 transition-all flex items-center justify-center gap-2">
          Enter the Archives <i className="ri-arrow-right-line"></i>
        </Link>
      </div>
    </header>
  );
}