import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Users, Building2, TreePine, Shield, ShoppingCart, User, Settings,
  LayoutDashboard, TrendingUp, FileCheck, MapPin, FileText, DollarSign,
  ShieldCheck, BarChart3, LogOut,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { usePortalContext } from '@/contexts/PortalContext';
import { useAuth } from '@/contexts/AuthContext';
import type { IndustryUser, LandownerUser } from '@/contexts/AuthContext';
import { portalConfigs } from '@/config/portals';
import { Button } from '@/components/ui/button';

const iconMap = {
  Home, Users, Building2, TreePine, Shield, ShoppingCart, User, Settings,
  LayoutDashboard, TrendingUp, FileCheck, MapPin, FileText, DollarSign,
  ShieldCheck, BarChart3,
};

interface AppSidebarProps {
  isOpen: boolean;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({ isOpen }) => {
  const { currentPortal, setCurrentPortal } = usePortalContext();
  const { user, logout } = useAuth();
  const { state } = useSidebar();
  const navigate = useNavigate();
  const isCollapsed = state === 'collapsed';

  if (!currentPortal) return null;

  const config = portalConfigs[currentPortal];

  const handleLogout = () => {
    logout();
    setCurrentPortal(null);
    navigate('/');
  };

  const getIcon = (iconName: string) => iconMap[iconName as keyof typeof iconMap] || Home;

  // Derive display name from user
  const displayName = (() => {
    if (!user) return '';
    if (user.type === 'industry') return (user as IndustryUser).companyName;
    if (user.type === 'landowner') return (user as LandownerUser).name;
    return user.name;
  })();

  return (
    <div className={`transition-all duration-300 ${isOpen ? 'translate-x-0 w-64' : '-translate-x-full w-0'}`}>
      <Sidebar className="h-screen" collapsible="icon">
        <SidebarContent className="bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full">

          {/* Logo */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
            <img src="/Logo.png" alt="Logo" className="h-10 w-10 object-contain rounded-lg" />
            {!isCollapsed && (
              <div className="overflow-hidden">
                <p className="font-bold text-sm text-gray-900 dark:text-white truncate">{config.name}</p>
                {displayName && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{displayName}</p>
                )}
              </div>
            )}
          </div>

          {/* Navigation */}
          <SidebarGroup className="flex-1 py-4">
            <SidebarGroupLabel className="px-6 py-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
              Navigation
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="px-3 space-y-1">
                {config.routes.map((route) => {
                  const IconComponent = getIcon(route.icon);
                  return (
                    <SidebarMenuItem key={route.id}>
                      <SidebarMenuButton asChild>
                        <NavLink
                          to={route.path}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                              isActive
                                ? 'bg-teal-600 text-white shadow-md'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                            }`
                          }
                        >
                          <IconComponent className="h-5 w-5 flex-shrink-0" />
                          {!isCollapsed && <span className="font-medium text-sm">{route.name}</span>}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Logout */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={handleLogout}
              className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50 hover:border-red-400 dark:border-red-800 dark:hover:bg-red-900/20 rounded-xl font-medium"
            >
              <LogOut className="h-4 w-4 mr-2" />
              {!isCollapsed && 'Logout'}
            </Button>
          </div>
        </SidebarContent>
      </Sidebar>
    </div>
  );
};

