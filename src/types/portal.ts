export type PortalType = 'industry' | 'landowner' | 'government';

export interface PortalRoute {
  id: string;
  name: string;
  path: string;
  icon: string;
}

export interface PortalConfig {
  name: string;
  description: string;
  icon: string;
  color: string;
  routes: PortalRoute[];
}

export interface PortalContextType {
  currentPortal: PortalType | null;
  setCurrentPortal: (portal: PortalType | null) => void;
}

export interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
}