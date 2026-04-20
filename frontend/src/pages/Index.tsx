import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { API_BASE_URL } from '@/config/constants';
import OmniflowBadge from '@/components/custom/OmniflowBadge';
import LandingPage from '@/components/custom/LandingPage';
import ChatView from '@/components/custom/ChatView';
import EmotionView from '@/components/custom/EmotionView';
import TreeHoleView from '@/components/custom/TreeHoleView';
import HealingToolsView from '@/components/custom/HealingToolsView';
import SettingsView from '@/components/custom/SettingsView';
import type { AppView } from '@/types';

type NavItem = {
  id: AppView;
  label: string;
  icon: React.ReactNode;
};

const ChatIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const EmotionIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const TreeHoleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <line x1="9" y1="10" x2="15" y2="10" />
    <line x1="9" y1="14" x2="13" y2="14" />
  </svg>
);

const HealingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4l3 3" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const NAV_ITEMS: NavItem[] = [
  { id: 'chat', label: '对话', icon: <ChatIcon /> },
  { id: 'emotions', label: '情绪', icon: <EmotionIcon /> },
  { id: 'treehole', label: '树洞', icon: <TreeHoleIcon /> },
  { id: 'healing', label: '疗愈', icon: <HealingIcon /> },
  { id: 'settings', label: '设置', icon: <SettingsIcon /> },
];

export default function Index() {
  const { isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('chat');
  const [userName, setUserName] = useState('朋友');
  const [userEmail, setUserEmail] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      // Fetch user info
      const token = localStorage.getItem('token');
      if (token) {
        fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then(r => r.json())
          .then(data => {
            if (data.success && data.data?.user) {
              setUserName(data.data.user.name || '朋友');
              setUserEmail(data.data.user.email || '');
            }
          })
          .catch(() => {});
      }
    }
  }, [isAuthenticated]);

  // Derive whether to show landing based on auth state
  const showLanding = isAuthenticated === false;

  if (showLanding) {
    return (
      <>
        <LandingPage onGetStarted={() => {}} />
        <OmniflowBadge />
      </>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0F0D1A' }}>
      {/* Desktop sidebar nav */}
      <aside className="hidden md:flex flex-col w-16 lg:w-56 flex-shrink-0" style={{ background: 'rgba(28,24,48,0.95)', borderRight: '1px solid rgba(46,40,80,0.8)' }}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: '1px solid rgba(46,40,80,0.6)' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
          <span className="hidden lg:block text-base font-semibold text-[#EDE9F6]" style={{ fontFamily: 'Noto Serif SC, serif' }}>心屿</span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-2 space-y-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${
                currentView === item.id
                  ? 'text-white'
                  : 'text-[#9B93C4] hover:text-[#EDE9F6] hover:bg-[rgba(46,40,80,0.5)]'
              }`}
              style={currentView === item.id ? { background: 'linear-gradient(135deg, rgba(124,111,205,0.3), rgba(192,132,168,0.3))', border: '1px solid rgba(124,111,205,0.3)' } : {}}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              <span className="hidden lg:block text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User info at bottom */}
        <div className="p-3" style={{ borderTop: '1px solid rgba(46,40,80,0.6)' }}>
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
              {userName.charAt(0)}
            </div>
            <div className="hidden lg:block min-w-0">
              <p className="text-xs font-medium text-[#EDE9F6] truncate">{userName}</p>
              <p className="text-xs text-[#9B93C4] truncate">{userEmail}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 flex-shrink-0" style={{ background: 'rgba(28,24,48,0.95)', borderBottom: '1px solid rgba(46,40,80,0.6)' }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <span className="text-base font-semibold text-[#EDE9F6]" style={{ fontFamily: 'Noto Serif SC, serif' }}>心屿</span>
          </div>
          <span className="text-sm font-medium text-[#EDE9F6]">
            {NAV_ITEMS.find(n => n.id === currentView)?.label}
          </span>
          <div className="w-7" />
        </div>

        {/* View content */}
        <div className="flex-1 overflow-hidden">
          {currentView === 'chat' && <ChatView userName={userName} />}
          {currentView === 'emotions' && <EmotionView />}
          {currentView === 'treehole' && <TreeHoleView />}
          {currentView === 'healing' && <HealingToolsView />}
          {currentView === 'settings' && <SettingsView userName={userName} userEmail={userEmail} />}
        </div>

        {/* Mobile bottom nav */}
        <div className="md:hidden flex-shrink-0" style={{ background: 'rgba(28,24,48,0.95)', borderTop: '1px solid rgba(46,40,80,0.6)' }}>
          <div className="flex items-center justify-around px-2 py-2">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px] ${
                  currentView === item.id ? 'text-white' : 'text-[#9B93C4]'
                }`}
                style={currentView === item.id ? { background: 'rgba(124,111,205,0.2)' } : {}}
              >
                <span className={currentView === item.id ? 'text-[#7C6FCD]' : ''}>{item.icon}</span>
                <span className="text-xs">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </main>

      <OmniflowBadge />
    </div>
  );
}
