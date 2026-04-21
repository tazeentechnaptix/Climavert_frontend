import React from 'react';
import { Menu, Sun, Moon, LogOut, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useThemeContext } from '@/contexts/ThemeContext';
import { usePortalContext } from '@/contexts/PortalContext';
import { useAuth } from '@/contexts/AuthContext';
import type { IndustryUser, LandownerUser } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

interface NavbarProps {
  onToggleSidebar: () => void;
}

const portalBadge: Record<string, { label: string; cls: string }> = {
  industry: { label: 'Industry', cls: 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-400 border-teal-200 dark:border-teal-700' },
  landowner: { label: 'Landowner', cls: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400 border-green-200 dark:border-green-700' },
  government: { label: 'Government', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400 border-blue-200 dark:border-blue-700' },
};

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { isDarkMode, toggleTheme } = useThemeContext();
  const { currentPortal, setCurrentPortal } = usePortalContext();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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

  const badge = currentPortal ? portalBadge[currentPortal] : null;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-100 dark:border-gray-800 shadow-sm">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        {/* Left */}
        <div className="flex items-center gap-3">
          {currentPortal && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl h-9 w-9"
            >
              <Menu className="h-4.5 w-4.5" style={{ width: '18px', height: '18px' }} />
            </Button>
          )}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center shadow-sm">
              <Leaf className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-base text-gray-900 dark:text-white tracking-tight hidden sm:block">
              CarbonCredit
            </span>
          </div>
          {badge && (
            <Badge className={`hidden md:flex text-xs font-medium px-2.5 py-0.5 rounded-full border ${badge.cls}`}>
              {badge.label}
            </Badge>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {showUserInfo && displayName && (
            <div className="hidden sm:flex items-center gap-2 mr-1">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 max-w-[140px] truncate">
                {displayName}
              </span>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl h-9 w-9"
          >
            {isDarkMode
              ? <Sun className="h-4 w-4 text-amber-500" />
              : <Moon className="h-4 w-4 text-gray-600" />
            }
          </Button>

          {currentPortal && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:text-red-600 hover:border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl font-medium text-xs gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
