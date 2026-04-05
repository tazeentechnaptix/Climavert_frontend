import React from 'react';
import { Menu, Sun, Moon, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useThemeContext } from '@/contexts/ThemeContext';
import { usePortalContext } from '@/contexts/PortalContext';
import { useAuth } from '@/contexts/AuthContext';
import type { IndustryUser, LandownerUser } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { isDarkMode, toggleTheme } = useThemeContext();
  const { currentPortal, setCurrentPortal } = usePortalContext();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Detect pending/rejected users — hide user info for them
  const approvalUser = user as IndustryUser | LandownerUser | null;
  const isApprovedUser =
    approvalUser &&
    (approvalUser.type === 'industry' || approvalUser.type === 'landowner') &&
    approvalUser.status === 'approved';
  const isAdmin = user?.type === 'admin';
  const showUserInfo = isApprovedUser || isAdmin;

  const displayName = (() => {
    if (!user) return '';
    if (user.type === 'industry') return (user as IndustryUser).companyName;
    if (user.type === 'landowner') return (user as LandownerUser).name;
    return user.name;
  })();

  const handleLogout = () => {
    logout();
    setCurrentPortal(null);
    navigate('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center justify-between h-full px-6">
        {/* Left - Hamburger + Logo */}
        <div className="flex items-center gap-4">
          {currentPortal && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          <div className="flex items-center gap-3">
            <img src="/Logo.png" alt="Logo" className="h-9 w-9 object-contain rounded-lg" />
            <span className="font-bold text-lg text-gray-900 dark:text-white tracking-tight">CarbonCredit</span>
          </div>
        </div>

        {/* Right — user info + theme + logout */}
        <div className="flex items-center gap-3">
          {showUserInfo && displayName && (
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300 hidden sm:block">
              {displayName}
            </span>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {currentPortal && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-400 dark:border-red-800 dark:hover:bg-red-900/20 rounded-xl font-medium"
            >
              <LogOut className="h-4 w-4 mr-1" />
              Logout
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
