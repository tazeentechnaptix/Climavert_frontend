import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PortalProvider } from "@/contexts/PortalContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PortalSelection } from "@/pages/PortalSelection";
import { LoginPage } from "@/pages/auth/LoginPage";
import { IndustryRegister } from "@/pages/auth/IndustryRegister";
import { LandownerRegister } from "@/pages/auth/LandownerRegister";
import { AdminLogin } from "@/pages/auth/AdminLogin";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { IndustryDashboard } from "@/pages/industry/IndustryDashboard";
import { IndustryMarketplace } from "@/pages/industry/IndustryMarketplace";
import IndustryHome from '@/pages/industry/IndustryHome';
import { LandownerDashboard } from "@/pages/landowner/LandownerDashboard";
import { LandownerPlantations } from "@/pages/landowner/LandownerPlantations";
import { LandownerEmissions } from "@/pages/landowner/LandownerEmissions";
import { LandownerMarketplace } from "@/pages/landowner/LandownerMarketplace";
import { GovernmentDashboard } from "@/pages/government/GovernmentDashboard";
import { GovernmentUsers } from "@/pages/government/GovernmentUsers";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeProvider>
        <AuthProvider>
          <PortalProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<AppLayout />}>
                  {/* Portal Selection */}
                  <Route index element={<PortalSelection />} />

                  {/* Auth Routes */}
                  <Route path="login" element={<LoginPage />} />
                  <Route path="reset/:token" element={<ResetPasswordPage />} />
                  <Route path="register/industry" element={<IndustryRegister />} />
                  <Route path="register/landowner" element={<LandownerRegister />} />
                  <Route path="admin/login" element={<AdminLogin />} />

                  {/* Industry Portal Routes */}
                  <Route path="industry" element={<Navigate to="/industry/home" replace />} />
                  <Route path="industry/home" element={<IndustryDashboard />} />
                  <Route path="industry/emissions" element={<IndustryHome />} />
                  <Route path="industry/marketplace" element={<IndustryMarketplace />} />

                  {/* Landowner Portal Routes */}
                  <Route path="landowner" element={<Navigate to="/landowner/home" replace />} />
                  <Route path="landowner/home" element={<LandownerDashboard />} />
                  <Route path="landowner/plantations" element={<LandownerPlantations />} />
                  <Route path="landowner/emissions" element={<LandownerEmissions />} />
                  <Route path="landowner/marketplace" element={<LandownerMarketplace />} />

                  {/* Government Portal Routes */}
                  <Route path="government" element={<Navigate to="/government/home" replace />} />
                  <Route path="government/home" element={<GovernmentDashboard />} />
                  <Route path="government/users" element={<GovernmentUsers />} />

                  {/* Catch-all */}
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </PortalProvider>
        </AuthProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
