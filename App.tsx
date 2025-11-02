// ΔK < 0 | AJ Orion | 2 November 2025 19:54

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Users, Plus, Search, User, SearchIcon } from 'lucide-react';
import { LoungeFeed } from './components/LoungeFeed';
import { PeopleView } from './components/PeopleView';
import { CreatePost } from './components/CreatePost';
import { ExploreView } from './components/ExploreView';
import { ProfileView } from './components/ProfileView';
import { GlobalSearch } from './components/GlobalSearch';
import { HelpSpaceView } from './components/HelpSpaceView';
import { AuthModal } from './components/AuthModal';
import { CampusVerificationPrompt } from './components/CampusVerificationPrompt';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from './components/ui/sonner';
import { calculateAccountStatus } from './utils/geofence';

type View = 'lounge' | 'people' | 'post' | 'explore' | 'profile' | 'help';

function AppContent() {
  const [currentView, setCurrentView] = useState<View>('lounge');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [feedKey, setFeedKey] = useState(0); // For refreshing feed
  const { user, loading, needsCampusVerification, accountStatus, verifyCampusComplete } = useAuth();

  const handlePostCreated = () => {
    setFeedKey(prev => prev + 1); // Trigger LoungeFeed refresh
  };

  const handleNavClick = (view: View) => {
    if (view === 'post') {
      setShowCreatePost(true);
    } else {
      setCurrentView(view);
    }
  };

  const handleNavigateToHelpSpace = () => {
    setCurrentView('help');
  };

  // Show auth modal if not logged in
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🌊</div>
          <p className="text-gray-400">Loading OurSpace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Toaster />
        <AuthModal 
          isOpen={true} 
          onClose={() => {}} 
          defaultMode="login"
        />
      </>
    );
  }

  // Show campus verification prompt if needed
  if (needsCampusVerification && accountStatus) {
    const statusInfo = calculateAccountStatus(user.last_campus_check || null);
    
    return (
      <>
        <Toaster />
        <CampusVerificationPrompt
          userEmail={user.email || ''}
          onVerified={verifyCampusComplete}
          accountStatus={accountStatus}
          daysInactive={statusInfo.daysInactive}
        />
      </>
    );
  }

  return (
    <>
      <Toaster />
      <div className="h-screen flex flex-col bg-[#0a0a0a] text-white">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-[#111111] border-b border-gray-800 px-4 py-3 sticky top-0 z-40"
      >
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ 
                rotate: [0, 5, -5, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-2xl"
            >
              🌊
            </motion.div>
            <div>
              <h1 className="text-lg">OurSpace</h1>
              <p className="text-xs text-gray-400">
                {currentView === 'lounge' ? 'The Lounge' : 
                 currentView === 'people' ? 'Find People' :
                 currentView === 'explore' ? 'Explore Campus' :
                 currentView === 'help' ? 'Help Space' :
                 'Your Profile'}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setShowGlobalSearch(true)}
            className="p-2 hover:bg-gray-800 rounded-full transition-colors"
          >
            <SearchIcon className="h-5 w-5 text-gray-400" />
          </button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        <AnimatePresence mode="wait">
          {currentView === 'lounge' && <LoungeFeed key={`lounge-${feedKey}`} />}
          {currentView === 'people' && <PeopleView key="people" />}
          {currentView === 'explore' && <ExploreView key="explore" />}
          {currentView === 'help' && <HelpSpaceView key="help" />}
          {currentView === 'profile' && <ProfileView key="profile" onNavigateToHelpSpace={handleNavigateToHelpSpace} />}
        </AnimatePresence>
      </div>

      {/* Create Post Modal */}
      {showCreatePost && (
        <CreatePost 
          onClose={() => setShowCreatePost(false)} 
          onPostCreated={handlePostCreated}
        />
      )}

      {/* Global Search Modal */}
      {showGlobalSearch && (
        <GlobalSearch onClose={() => setShowGlobalSearch(false)} />
      )}

      {/* Auth Modal (for switching accounts) */}
      {showAuthModal && (
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
          defaultMode="login"
        />
      )}

      {/* Bottom Navigation */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-[#111111] border-t border-gray-800 z-50"
      >
        <div className="container mx-auto flex items-center justify-around px-4 py-3">
          <button
            onClick={() => handleNavClick('lounge')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              currentView === 'lounge' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">Lounge</span>
          </button>

          <button
            onClick={() => handleNavClick('people')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              currentView === 'people' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Users className="h-5 w-5" />
            <span className="text-xs">People</span>
          </button>

          <button
            onClick={() => handleNavClick('post')}
            className="flex flex-col items-center gap-1 text-white bg-blue-500 rounded-full p-3 -mt-6 shadow-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="h-6 w-6" />
          </button>

          <button
            onClick={() => handleNavClick('explore')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              currentView === 'explore' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Search className="h-5 w-5" />
            <span className="text-xs">Explore</span>
          </button>

          <button
            onClick={() => handleNavClick('profile')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              currentView === 'profile' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <User className="h-5 w-5" />
            <span className="text-xs">You</span>
          </button>
        </div>
      </motion.div>
    </div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
