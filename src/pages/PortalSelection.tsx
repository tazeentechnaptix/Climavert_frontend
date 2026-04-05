import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Shield, ArrowRight, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePortalContext } from '@/contexts/PortalContext';
import { useAuth } from '@/contexts/AuthContext';

export const PortalSelection: React.FC = () => {
  const { setCurrentPortal } = usePortalContext();
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Ensure clean state on portal selection screen
  React.useEffect(() => {
    logout();
    setCurrentPortal(null);
  }, []);

  const portals = [
    {
      key: 'industry' as const,
      label: 'Industry Portal',
      description: 'For industrial companies and landowners. Login or register to manage emissions, buy/sell carbon credits.',
      icon: Building2,
      iconBg: 'bg-teal-100 dark:bg-teal-900',
      iconColor: 'text-teal-600 dark:text-teal-400',
      buttonBg: 'bg-teal-600 hover:bg-teal-700',
      onClick: () => navigate('/login'),
    },
    {
      key: 'government' as const,
      label: 'Government Portal',
      description: 'Administrative dashboard for approving registrations and monitoring compliance.',
      icon: Shield,
      iconBg: 'bg-blue-100 dark:bg-blue-900',
      iconColor: 'text-blue-600 dark:text-blue-400',
      buttonBg: 'bg-blue-600 hover:bg-blue-700',
      onClick: () => navigate('/admin/login'),
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background via-background to-secondary/20">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-5">
            <img src="/Logo.png" alt="Logo" className="h-20 w-20 object-contain rounded-2xl shadow-lg" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-3">
            <Leaf className="h-6 w-6 text-teal-600" />
            <h1 className="text-4xl font-bold text-foreground">Carbon Credit Platform</h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Select your portal to access specialized features tailored to your role.
          </p>
        </div>

        {/* Portal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {portals.map((portal) => {
            const Icon = portal.icon;
            return (
              <Card
                key={portal.key}
                className="group cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl border-2 hover:border-teal-400"
                onClick={portal.onClick}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto mb-4 w-20 h-20 rounded-2xl ${portal.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`h-10 w-10 ${portal.iconColor}`} />
                  </div>
                  <CardTitle className="text-2xl font-bold">{portal.label}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <CardDescription className="text-base text-muted-foreground mb-6 min-h-[3rem]">
                    {portal.description}
                  </CardDescription>
                  <Button className={`w-full text-white ${portal.buttonBg} transition-all`}>
                    Enter Portal <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
