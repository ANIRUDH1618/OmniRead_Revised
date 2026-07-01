import { useState } from 'react';
import InsightCard from '../components/symposium/InsightCard';
import ActiveDebates from '../components/symposium/ActiveDebates';
import CommunityStats from '../components/symposium/CommunityStats';

const MOCK_POSTS = [
  {
    id: 1,
    author: "Elena Rostova",
    avatar: "https://ui-avatars.com/api/?name=Elena+Rostova&background=ea580c&color=fff",
    timeAgo: "2 hours ago",
    bookContext: "Frankenstein by Mary Shelley",
    content: "It is absolutely fascinating how Shelley uses the monster as a mirror for Victor's own ambition. The true monster isn't the creation, but the unchecked ego of the creator. Has anyone else noticed the subtle shifts in narration framing this?",
    applauds: 124,
    comments: 32
  },
  {
    id: 2,
    author: "Marcus T.",
    avatar: "https://ui-avatars.com/api/?name=Marcus+T&background=d97706&color=fff",
    timeAgo: "5 hours ago",
    bookContext: "Data Structures & Algorithms",
    content: "Finally cracked dynamic programming! The key was visualizing the memoization table not as a grid, but as a decision tree collapsing in on itself. If you are struggling with the Knapsack problem, draw the tree first.",
    applauds: 89,
    comments: 15
  }
];

export default function Symposium() {
  const [posts] = useState(MOCK_POSTS);

  return (
    <div className="animate-[fadeIn_0.5s_ease-out] max-w-7xl mx-auto h-full">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Feed with a right border to act as a separator */}
        <div className="lg:col-span-2 space-y-6 lg:border-r border-cream-200 dark:border-ink-700 lg:pr-8">
          
          {/* Create Insight Composer */}
          <div className="bg-white dark:bg-ink-800 rounded-2xl p-6 border border-cream-200 dark:border-ink-700 shadow-sm mb-8">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-vermilion shrink-0 flex items-center justify-center text-white font-bold">You</div>
              <div className="flex-1">
                <textarea 
                  placeholder="Share an insight with the archives..." 
                  className="w-full bg-transparent border-none focus:ring-0 resize-none text-cream-900 dark:text-white placeholder-gray-400 font-serif text-lg min-h-[80px] outline-none"
                ></textarea>
                
                <div className="flex items-center justify-between pt-4 border-t border-cream-100 dark:border-ink-700/50 mt-2">
                  <div className="flex gap-2">
                    <button className="w-8 h-8 rounded-full hover:bg-cream-100 dark:hover:bg-ink-700 text-gray-400 hover:text-vermilion transition-colors flex items-center justify-center"><i className="ri-book-mark-line"></i></button>
                    <button className="w-8 h-8 rounded-full hover:bg-cream-100 dark:hover:bg-ink-700 text-gray-400 hover:text-vermilion transition-colors flex items-center justify-center"><i className="ri-image-add-line"></i></button>
                  </div>
                  <button className="px-6 py-2 bg-cream-900 dark:bg-white text-white dark:text-black font-bold text-sm rounded-full shadow-md hover:-translate-y-0.5 transition-all">
                    Inscribe
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* The Feed */}
          <div className="space-y-6">
            {posts.map(post => (
              <InsightCard key={post.id} post={post} />
            ))}
          </div>
          
        </div>

        {/* Right Column: Sidebar */}
        <div className="hidden lg:flex flex-col space-y-8 sticky top-0 h-fit pb-8">
          <ActiveDebates />
          <CommunityStats />
        </div>

      </div>
    </div>
  );
}