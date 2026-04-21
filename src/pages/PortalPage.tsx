import React from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Home, LayoutDashboard, TrendingUp, FileCheck, MapPin, FileText, DollarSign,
  ShieldCheck, BarChart3, Users, Settings, ShoppingCart, User, TreePine
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const iconMap = {
  Home, LayoutDashboard, TrendingUp, FileCheck, MapPin, FileText, DollarSign,
  ShieldCheck, BarChart3, Users, Settings, ShoppingCart, User, TreePine
};

interface PortalPageProps {
  title: string;
  description: string;
  icon: string;
  features?: string[];
}

export const PortalPage: React.FC<PortalPageProps> = ({ 
  title, 
  description, 
  icon,
  features = []
}) => {
  const location = useLocation();
  const IconComponent = iconMap[icon as keyof typeof iconMap] || Home;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-card backdrop-blur-xl rounded-2xl p-8 border border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {title}
            </h1>
            <p className="text-muted-foreground text-lg">
              {description}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Current path: {location.pathname}
            </p>
          </div>
          <div className="w-20 h-20 bg-gradient-primary rounded-2xl flex items-center justify-center">
            <IconComponent className="h-10 w-10 text-primary-foreground" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-gradient-card backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="text-foreground">Page Information</CardTitle>
            <CardDescription>Details about this portal page</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Route Path:</p>
              <code className="text-sm bg-muted/50 p-2 rounded font-mono block">
                {location.pathname}
              </code>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Page Title:</p>
              <p className="text-sm text-foreground">{title}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Description:</p>
              <p className="text-sm text-foreground">{description}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="text-foreground">Available Actions</CardTitle>
            <CardDescription>Common tasks for this page</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full justify-start bg-gradient-primary hover:bg-gradient-secondary">
              <IconComponent className="h-4 w-4 mr-2" />
              Primary Action
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Settings className="h-4 w-4 mr-2" />
              Configure Settings
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Analytics
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Features */}
      {features.length > 0 && (
        <Card className="bg-gradient-card backdrop-blur-xl border-border/50">
          <CardHeader>
            <CardTitle className="text-foreground">Features</CardTitle>
            <CardDescription>Available features for this page</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/20">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-sm text-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};