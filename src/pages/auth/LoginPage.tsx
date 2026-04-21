import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Building2, TreePine, Shield, Eye, EyeOff, LogIn,
  Leaf, ArrowLeft, ArrowRight, Mail, KeyRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { usePortalContext } from '@/contexts/PortalContext';
import { useToast } from '@/hooks/use-toast';
import { loginUser, forgotPassword } from '@/lib/api';

type Tab = 'industry' | 'landowner' | 'government';

const ADMIN_EMAIL = 'admin12@gmail.com';
const ADMIN_PASSWORD = '123456';

const tabs: {
  key: Tab; label: string; icon: React.ElementType;
  gradient: string; color: string; bg: string; border: string;
}[] = [
  {
    key: 'industry',
    label: 'Industry',
    icon: Building2,
    gradient: 'from-teal-500 to-teal-700',
    color: 'text-teal-600 dark:text-teal-400',
    bg: 'bg-teal-50 dark:bg-teal-900/20',
    border: 'border-teal-200 dark:border-teal-700',
  },
  {
    key: 'landowner',
    label: 'Landowner',
    icon: TreePine,
    gradient: 'from-green-500 to-emerald-700',
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-200 dark:border-green-700',
  },
  {
    key: 'government',
    label: 'Government',
    icon: Shield,
    gradient: 'from-blue-500 to-blue-700',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-700',
  },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { setCurrentPortal } = usePortalContext();
  const { toast } = useToast();

  const initialTab = (location.state as { tab?: Tab } | null)?.tab ?? 'industry';
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Forgot password state
  const [showForgotForm, setShowForgotForm] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const switchTab = (tab: Tab) => {
    setActiveTab(tab);
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setShowForgotForm(false);
    setForgotEmail('');
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      await forgotPassword(forgotEmail);
      toast({ title: 'Email Sent', description: 'Check your inbox for a password reset link.' });
      setShowForgotForm(false);
      setForgotEmail('');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Request failed';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setForgotLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (activeTab === 'government') {
        await new Promise((r) => setTimeout(r, 500));
        if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
          setCurrentPortal('government');
          localStorage.setItem('cc_admin', 'true');
          toast({ title: 'Welcome, Admin', description: 'Redirecting to Government Dashboard.' });
          navigate('/government/home');
        } else {
          toast({ title: 'Login Failed', description: 'Invalid admin credentials.', variant: 'destructive' });
        }
        return;
      }

      const response = await loginUser(email, password);
      localStorage.setItem('cc_token', response.token);
      if (response.role_data) {
        localStorage.setItem('cc_role_data', JSON.stringify(response.role_data));
      }
      await login(email, password);

      const backendRole = response.position as string;
      let portal: 'industry' | 'landowner' = activeTab as 'industry' | 'landowner';
      if (backendRole === 'industry') portal = 'industry';
      else if (backendRole === 'project_owner' || backendRole === 'landowner') portal = 'landowner';

      toast({ title: 'Welcome back!', description: `Logged in as ${response.email}` });
      setCurrentPortal(portal);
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
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-5">

        {/* Back button */}
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white -ml-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Button>

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden">

          {/* Dynamic gradient top bar */}
          <div className={`h-1.5 bg-gradient-to-r ${activeConfig.gradient}`} />

          {/* Branding */}
          <div className="flex items-center justify-center gap-2.5 pt-6 pb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
              <Leaf className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white text-sm">CarbonCredit Platform</span>
          </div>

          {/* Tab switcher */}
          <div className="flex border-b border-gray-100 dark:border-gray-800 mt-4 mx-6 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-800/50 p-1 gap-1">
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => switchTab(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
                    isActive
                      ? `bg-white dark:bg-gray-900 shadow-sm ${tab.color}`
                      : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                >
                  <TabIcon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl ${activeConfig.bg} flex items-center justify-center`}>
                <Icon className={`h-6 w-6 ${activeConfig.color}`} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  {activeTab === 'industry' && 'Industry Login'}
                  {activeTab === 'landowner' && 'Landowner Login'}
                  {activeTab === 'government' && 'Government Admin'}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {activeTab === 'government'
                    ? 'Enter admin credentials to access the dashboard'
                    : 'Enter your credentials to access your portal'}
                </p>
              </div>
            </div>

            {/* Form */}
            {!showForgotForm ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                <Input
                  id="email"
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
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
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

              {activeTab !== 'government' && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setShowForgotForm(true)}
                    className="text-xs text-teal-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full h-11 rounded-xl font-semibold text-white bg-gradient-to-r ${activeConfig.gradient} hover:opacity-90 shadow-md gap-2`}
              >
                <LogIn className="h-4 w-4" />
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
            ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-full bg-teal-50 dark:bg-teal-900/30 flex items-center justify-center">
                  <KeyRound className="h-4 w-4 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Reset Password</p>
                  <p className="text-xs text-muted-foreground">We'll send a reset link to your email</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="forgot-email" className="text-sm font-medium">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="forgot-email"
                    type="email"
                    placeholder="you@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    className="h-11 rounded-xl pl-9"
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={forgotLoading}
                className="w-full h-11 rounded-xl font-semibold text-white bg-gradient-to-r from-teal-500 to-teal-700 hover:opacity-90 shadow-md gap-2"
              >
                <Mail className="h-4 w-4" />
                {forgotLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>
              <button
                type="button"
                onClick={() => { setShowForgotForm(false); setForgotEmail(''); }}
                className="w-full text-center text-xs text-gray-500 hover:text-gray-800 dark:hover:text-gray-300 pt-1"
              >
                ← Back to login
              </button>
            </form>
            )}

            {/* Register link */}
            {activeTab !== 'government' && (
              <div className="text-center text-sm text-gray-500 dark:text-gray-400 pt-1">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate(activeTab === 'industry' ? '/register/industry' : '/register/landowner')}
                  className={`font-semibold hover:underline inline-flex items-center gap-1 ${
                    activeTab === 'industry' ? 'text-teal-600' : 'text-green-600'
                  }`}
                >
                  Register here <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-400">
          Secured by blockchain technology · All transactions are immutable
        </p>
      </div>
    </div>
  );
};
