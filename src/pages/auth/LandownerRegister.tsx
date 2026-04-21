import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TreePine, UserPlus, Eye, EyeOff, Leaf, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { registerLandownerUser } from '@/lib/api';

export const LandownerRegister: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    contactNumber: '',
    area: '',
    greenLandSqYard: '',
    industrySqYard: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match.', variant: 'destructive' });
      return;
    }
    if (form.password.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    try {
      await registerLandownerUser({
        email: form.email,
        password: form.password,
        organization_name: form.name,
      });
      toast({
        title: 'Registration Successful!',
        description: 'Account created. Please wait for admin approval before logging in.',
      });
      navigate('/login');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      toast({ title: 'Registration Failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-5">

        <Button
          variant="ghost"
          onClick={() => navigate('/login')}
          className="gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white -ml-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Login
        </Button>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden">
          {/* Gradient top */}
          <div className="h-1.5 bg-gradient-to-r from-green-500 to-emerald-700" />

          {/* Branding */}
          <div className="flex items-center justify-center gap-2.5 pt-6 pb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
              <Leaf className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white text-sm">CarbonCredit Platform</span>
          </div>

          <div className="p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
                <TreePine className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Landowner Registration</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Register as a green land stakeholder</p>
              </div>
            </div>

            {/* Approval notice */}
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-700 dark:text-amber-400">
              <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>Account requires government approval before you can log in.</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Full Name / Organization</Label>
                <Input
                  placeholder="e.g. John Smith or Green Lands Ltd."
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  required
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Email Address</Label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    required
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Contact Number</Label>
                  <Input
                    type="tel"
                    placeholder="e.g. 03001234567"
                    value={form.contactNumber}
                    onChange={(e) => handleChange('contactNumber', e.target.value)}
                    required
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Area / Location</Label>
                <Input
                  placeholder="e.g. Lahore, Punjab"
                  value={form.area}
                  onChange={(e) => handleChange('area', e.target.value)}
                  required
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Green Land (sq. yards)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 5000"
                    value={form.greenLandSqYard}
                    onChange={(e) => handleChange('greenLandSqYard', e.target.value)}
                    required
                    min="0"
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Industry Area (sq. yards)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 1000"
                    value={form.industrySqYard}
                    onChange={(e) => handleChange('industrySqYard', e.target.value)}
                    required
                    min="0"
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Password</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min. 6 characters"
                      value={form.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      required
                      className="h-11 rounded-xl pr-10"
                    />
                    <button type="button" tabIndex={-1}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      onClick={() => setShowPassword((v) => !v)}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      value={form.confirmPassword}
                      onChange={(e) => handleChange('confirmPassword', e.target.value)}
                      required
                      className="h-11 rounded-xl pr-10"
                    />
                    <button type="button" tabIndex={-1}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      onClick={() => setShowConfirm((v) => !v)}>
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl font-semibold text-white bg-gradient-to-r from-green-500 to-emerald-700 hover:opacity-90 shadow-md gap-2"
              >
                <UserPlus className="h-4 w-4" />
                {isLoading ? 'Submitting...' : 'Create Account'}
              </Button>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                Already have an account?{' '}
                <button type="button" onClick={() => navigate('/login')} className="text-green-600 font-semibold hover:underline">
                  Sign in
                </button>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
