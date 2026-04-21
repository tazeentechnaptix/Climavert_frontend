import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * /admin/login now redirects to the unified /login page
 * with the Government tab pre-selected via URL state.
 */
export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/login', { replace: true, state: { tab: 'government' } });
  }, [navigate]);

  return null;
};
