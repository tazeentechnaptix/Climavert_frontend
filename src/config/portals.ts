import { PortalConfig, PortalType } from '@/types/portal';

export const portalConfigs: Record<PortalType, PortalConfig> = {
  industry: {
    name: 'Industry Portal',
    description: 'Industrial emissions, credits & compliance',
    icon: 'Building2',
    color: 'bg-portal-industry',
    routes: [
      { id: 'dashboard', name: 'Dashboard', path: '/industry/home', icon: 'LayoutDashboard' },
      { id: 'emissions', name: 'Report Emissions', path: '/industry/emissions', icon: 'TrendingUp' },
      { id: 'marketplace', name: 'Marketplace', path: '/industry/marketplace', icon: 'ShoppingCart' },
    ],
  },
  landowner: {
    name: 'Land Owner Portal',
    description: 'Green land management and carbon credits',
    icon: 'TreePine',
    color: 'bg-portal-landowner',
    routes: [
      { id: 'dashboard', name: 'Dashboard', path: '/landowner/home', icon: 'LayoutDashboard' },
      { id: 'plantations', name: 'My Plantations', path: '/landowner/plantations', icon: 'TreePine' },
      { id: 'emissions', name: 'Emission Logs', path: '/landowner/emissions', icon: 'BarChart3' },
      { id: 'marketplace', name: 'Marketplace', path: '/landowner/marketplace', icon: 'ShoppingCart' },
    ],
  },
  government: {
    name: 'Government Portal',
    description: 'Administrative oversight and approval',
    icon: 'Shield',
    color: 'bg-portal-government',
    routes: [
      { id: 'dashboard', name: 'Dashboard', path: '/government/home', icon: 'LayoutDashboard' },
      { id: 'users', name: 'User Management', path: '/government/users', icon: 'Users' },
    ],
  },
};
