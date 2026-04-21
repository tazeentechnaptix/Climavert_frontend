import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PortalType, PortalContextType } from '@/types/portal';

const PortalContext = createContext<PortalContextType>({
  currentPortal: null,
  setCurrentPortal: () => {},
});

export const usePortalContext = () => {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error('usePortalContext must be used within a PortalProvider');
  }
  return context;
};

export const PortalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentPortal, setCurrentPortalState] = useState<PortalType | null>(() => {
    const saved = localStorage.getItem('currentPortal');
    return (saved as PortalType) || null;
  });

  const setCurrentPortal = (portal: PortalType | null) => {
    setCurrentPortalState(portal);
    if (portal) {
      localStorage.setItem('currentPortal', portal);
    } else {
      localStorage.removeItem('currentPortal');
    }
  };

  return (
    <PortalContext.Provider value={{ currentPortal, setCurrentPortal }}>
      {children}
    </PortalContext.Provider>
  );
};
