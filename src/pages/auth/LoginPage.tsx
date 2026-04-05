import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, TreePine, ArrowLeft, Eye, EyeOff, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { usePortalContext } from '@/contexts/PortalContext';
import { useToast } from '@/hooks/use-toast';
import { loginUser } from '@/lib/api';

type Category = 'industry' | 'landowner' | null;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { setCurrentPortal } = usePortalContext();
  const { toast } = useToast();

  const [category, setCategory] = useState<Category>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Call real backend login API
      const response = await loginUser(email, password);

      // Persist JWT for subsequent authenticated API calls
      localStorage.setItem('cc_token', response.token);

      // Determine portal from backend role
      const backendRole = response.position as string;
      let portalCategory: Category = category;
      if (backendRole === 'industry') portalCategory = 'industry';
      else if (backendRole === 'project_owner' || backendRole === 'landowner') portalCategory = 'landowner';

      // Also sync to local AuthContext (for UI components that rely on it)
      await login(email, password);

      toast({ title: 'Login Successful', description: `Welcome back, ${response.email}!` });

      if (portalCategory === 'industry') {
        setCurrentPortal('industry');
        navigate('/industry/home');
      } else if (portalCategory === 'landowner') {
        setCurrentPortal('landowner');
        navigate('/landowner/home');
      } else {
        // fallback by selected category
        if (category === 'industry') {
          setCurrentPortal('industry');
          navigate('/industry/home');
        } else {
          setCurrentPortal('landowner');
          navigate('/landowner/home');
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An error occurred during login.';
      toast({ title: 'Login Failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = () => {
    if (category === 'industry') navigate('/register/industry');
    else if (category === 'landowner') navigate('/register/landowner');
  };

  // Category selection screen
  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background via-background to-secondary/20">
        <div className="max-w-2xl w-full">
          <Button variant="ghost" onClick={() => navigate('/')} className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Button>
          <div className="text-center mb-10">
            <img src="/Logo.png" alt="Logo" className="h-16 w-16 object-contain mx-auto mb-4 rounded-xl" />
            <h1 className="text-3xl font-bold text-foreground">Industry Portal Login</h1>
            <p className="text-muted-foreground mt-2">Select your account category to continue</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Card
              className="cursor-pointer hover:scale-105 transition-all duration-200 hover:shadow-lg border-2 hover:border-teal-500"
              onClick={() => setCategory('industry')}
            >
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-900 flex items-center justify-center mb-3">
                  <Building2 className="h-8 w-8 text-teal-600 dark:text-teal-400" />
                </div>
                <CardTitle className="text-xl">Industry</CardTitle>
                <CardDescription>Manufacturing, technology, and other industrial companies</CardDescription>
              </CardHeader>
            </Card>
            <Card
              className="cursor-pointer hover:scale-105 transition-all duration-200 hover:shadow-lg border-2 hover:border-green-500"
              onClick={() => setCategory('landowner')}
            >
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mb-3">
                  <TreePine className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-xl">Landowner</CardTitle>
                <CardDescription>Green land owners and environmental stakeholders</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Login form
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background via-background to-secondary/20">
      <div className="max-w-md w-full">
        <Button variant="ghost" onClick={() => setCategory(null)} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-900 flex items-center justify-center mb-3">
              {category === 'industry'
                ? <Building2 className="h-8 w-8 text-teal-600" />
                : <TreePine className="h-8 w-8 text-green-600" />}
            </div>
            <CardTitle className="text-2xl">
              {category === 'industry' ? 'Industry Login' : 'Landowner Login'}
            </CardTitle>
            <CardDescription>Enter your credentials to access the portal</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1 h-7 w-7"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white" disabled={isLoading}>
                <LogIn className="h-4 w-4 mr-2" />
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
            <div className="mt-4 text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <button onClick={handleRegister} className="text-teal-600 hover:underline font-medium">
                Register here
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
