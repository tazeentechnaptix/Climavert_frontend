import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Users, Building2, TreePine, Shield, ShoppingCart, User, Settings,
  LayoutDashboard, TrendingUp, FileCheck, MapPin, FileText, DollarSign,
  ShieldCheck, BarChart3, LogOut, Leaf,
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

const portalAccent: Record<string, string> = {
  industry: 'from-teal-500 to-teal-700',
  landowner: 'from-green-500 to-emerald-700',
  government: 'from-blue-500 to-blue-700',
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
  const accent = portalAccent[currentPortal] ?? 'from-teal-500 to-teal-700';

  const handleLogout = () => {
    logout();
    setCurrentPortal(null);
    navigate('/');
  };

  const getIcon = (iconName: string) => iconMap[iconName as keyof typeof iconMap] || Home;

  const displayName = (() => {
    if (!user) return '';
    if (user.type === 'industry') return (user as IndustryUser).companyName;
    if (user.type === 'landowner') return (user as LandownerUser).name;
    return user.name;
  })();

  return (
    <div className={`transition-all duration-300 ${isOpen ? 'translate-x-0 w-64' : '-translate-x-full w-0'}`}>
      <Sidebar className="h-screen" collapsible="icon">
        <SidebarContent className="bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col h-full shadow-sm">

          {/* Logo / Portal Header */}
          <div className={`bg-gradient-to-r ${accent} p-4 flex items-center gap-3`}>
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Leaf className="h-5 w-5 text-white" />
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <p className="font-bold text-sm text-white truncate">{config.name}</p>
                {displayName && (
                  <p className="text-xs text-white/75 truncate">{displayName}</p>
                )}
              </div>
            )}
          </div>

          {/* Navigation */}
          <SidebarGroup className="flex-1 py-4">
            <SidebarGroupLabel className="px-5 py-2 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
              Menu
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="px-3 space-y-0.5">
                {config.routes.map((route) => {
                  const IconComponent = getIcon(route.icon);
                  return (
                    <SidebarMenuItem key={route.id}>
                      <SidebarMenuButton asChild>
                        <NavLink
                          to={route.path}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                              isActive
                                ? `bg-gradient-to-r ${accent} text-white shadow-md`
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
                            }`
                          }
                        >
                          <IconComponent className="h-4.5 w-4.5 flex-shrink-0" style={{ width: '18px', height: '18px' }} />
                          {!isCollapsed && <span className="font-medium text-sm">{route.name}</span>}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Footer */}
          <div className="p-4 border-t border-gray-100 dark:border-gray-800">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-start text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl font-medium text-sm gap-2"
            >
              <LogOut className="h-4 w-4" />
              {!isCollapsed && 'Sign Out'}
            </Button>
          </div>
        </SidebarContent>
      </Sidebar>
    </div>
  );
};
