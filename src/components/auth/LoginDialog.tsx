import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, TreePine, Shield, Eye, EyeOff, LogIn,
  Leaf, ArrowRight,
} from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { usePortalContext } from '@/contexts/PortalContext';
import { useToast } from '@/hooks/use-toast';
import { loginUser } from '@/lib/api';

type Tab = 'industry' | 'landowner' | 'government';

interface Props {
  open: boolean;
  onClose: () => void;
  defaultTab?: Tab;
}

const ADMIN_EMAIL = 'admin12@gmail.com';
const ADMIN_PASSWORD = '123456';

const tabs: { key: Tab; label: string; icon: React.ElementType; gradient: string; color: string; bg: string }[] = [
  {
    key: 'industry',
    label: 'Industry',
    icon: Building2,
    gradient: 'from-teal-500 to-teal-700',
    color: 'text-teal-600 dark:text-teal-400',
    bg: 'bg-teal-50 dark:bg-teal-900/20',
  },
  {
    key: 'landowner',
    label: 'Landowner',
    icon: TreePine,
    gradient: 'from-green-500 to-emerald-700',
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-900/20',
  },
  {
    key: 'government',
    label: 'Government',
    icon: Shield,
    gradient: 'from-blue-500 to-blue-700',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
  },
];

export const LoginDialog: React.FC<Props> = ({ open, onClose, defaultTab = 'industry' }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { setCurrentPortal } = usePortalContext();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<Tab>(defaultTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const switchTab = (tab: Tab) => {
    setActiveTab(tab);
    setEmail('');
    setPassword('');
    setShowPassword(false);
  };

  const handleClose = () => {
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setIsLoading(false);
    onClose();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (activeTab === 'government') {
        await new Promise((r) => setTimeout(r, 500));
        if (
          email.trim().toLowerCase() === ADMIN_EMAIL &&
          password === ADMIN_PASSWORD
        ) {
          setCurrentPortal('government');
          localStorage.setItem('cc_admin', 'true');
          toast({ title: 'Welcome, Admin', description: 'Redirecting to Government Dashboard.' });
          handleClose();
          navigate('/government/home');
        } else {
          toast({
            title: 'Login Failed',
            description: 'Invalid admin credentials.',
            variant: 'destructive',
          });
        }
        return;
      }

      // Industry or Landowner
      const response = await loginUser(email, password);
      localStorage.setItem('cc_token', response.token);
      await login(email, password);

      const backendRole = response.position as string;
      let portal: 'industry' | 'landowner' = activeTab;
      if (backendRole === 'industry') portal = 'industry';
      else if (backendRole === 'project_owner' || backendRole === 'landowner') portal = 'landowner';

      toast({ title: 'Welcome back!', description: `Logged in as ${response.email}` });
      setCurrentPortal(portal);
      handleClose();
      navigate(portal === 'industry' ? '/industry/home' : '/landowner/home');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed. Please try again.';
      toast({ title: 'Login failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const activeConfig = tabs.find((t) => t.key === activeTab)!;
  const Icon = activeConfig.icon;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl border-0 shadow-2xl">
        {/* Gradient top bar */}
        <div className={`h-1.5 bg-gradient-to-r ${activeConfig.gradient}`} />

        {/* Tab switcher */}
        <div className="flex border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => switchTab(tab.key)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3.5 text-sm font-semibold transition-all duration-200 border-b-2 ${
                  isActive
                    ? `border-current ${tab.color} bg-white dark:bg-gray-900`
                    : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                <TabIcon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6 space-y-5">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl ${activeConfig.bg} flex items-center justify-center`}>
                <Icon className={`h-6 w-6 ${activeConfig.color}`} />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-left">
                  {activeTab === 'industry' && 'Industry Login'}
                  {activeTab === 'landowner' && 'Landowner Login'}
                  {activeTab === 'government' && 'Government Admin Login'}
                </DialogTitle>
                <DialogDescription className="text-left text-sm">
                  {activeTab === 'government'
                    ? 'Enter your admin credentials to access the dashboard'
                    : 'Enter your credentials to access your portal'}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="dlg-email" className="text-sm font-medium">Email Address</Label>
              <Input
                id="dlg-email"
                type="email"
                placeholder={activeTab === 'government' ? 'admin@example.com' : 'you@example.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dlg-password" className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Input
                  id="dlg-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="h-11 rounded-xl pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className={`w-full h-11 rounded-xl font-semibold text-white bg-gradient-to-r ${activeConfig.gradient} hover:opacity-90 shadow-md gap-2`}
            >
              <LogIn className="h-4 w-4" />
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Register link (only for industry / landowner) */}
          {activeTab !== 'government' && (
            <div className="text-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-4">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate(activeTab === 'industry' ? '/register/industry' : '/register/landowner');
                }}
                className={`font-semibold hover:underline inline-flex items-center gap-1 ${
                  activeTab === 'industry' ? 'text-teal-600' : 'text-green-600'
                }`}
              >
                Register here <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom brand bar */}
        <div className="px-6 pb-4 flex items-center justify-center gap-2 text-xs text-gray-400">
          <Leaf className="h-3.5 w-3.5 text-teal-500" />
          Secured by blockchain · CarbonCredit Platform
        </div>
      </DialogContent>
    </Dialog>
  );
};
