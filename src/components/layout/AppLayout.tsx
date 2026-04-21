import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Navbar } from './Navbar';
import { AppSidebar } from './AppSidebar';
import { usePortalContext } from '@/contexts/PortalContext';
import { useAuth } from '@/contexts/AuthContext';
import type { IndustryUser, LandownerUser } from '@/contexts/AuthContext';

// Routes that should render full-width without the container/padding
const FULL_WIDTH_ROUTES = ['/', '/login', '/register/industry', '/register/landowner', '/admin/login'];

export const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { currentPortal } = usePortalContext();
  const { user } = useAuth();
  const location = useLocation();

  const approvalUser = user as IndustryUser | LandownerUser | null;
  const isPending =
    approvalUser &&
    (approvalUser.type === 'industry' || approvalUser.type === 'landowner') &&
    approvalUser.status === 'pending';
  const isRejected =
    approvalUser &&
    (approvalUser.type === 'industry' || approvalUser.type === 'landowner') &&
    approvalUser.status === 'rejected';

  const showSidebar = currentPortal && sidebarOpen && !isPending && !isRejected;
  const isFullWidth = FULL_WIDTH_ROUTES.includes(location.pathname);

  // Landing page: no navbar, no sidebar, full viewport
  if (location.pathname === '/') {
    return (
      <div className="portal-orbs">
        <Outlet />
      </div>
    );
  }

  return (
    <div className="portal-orbs">
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          {showSidebar && (
            <div className="fixed left-0 top-0 h-screen z-40">
              <AppSidebar isOpen={sidebarOpen} />
            </div>
          )}
          <div
            className={`flex-1 flex flex-col transition-all duration-300 ${
              showSidebar ? 'ml-64' : 'ml-0'
            }`}
          >
            <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
            <main className="flex-1 pt-16 min-h-screen overflow-y-auto bg-background">
              {isFullWidth ? (
                <div className="page-enter">
                  <Outlet />
                </div>
              ) : (
                <div className="container mx-auto p-6 page-enter">
                  <Outlet />
                </div>
              )}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
};
