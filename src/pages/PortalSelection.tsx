import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Shield, TreePine, Leaf, TrendingDown, Globe,
  BadgeCheck, Users, CheckCircle, BarChart3, ShoppingCart,
  Lock, Zap, Blocks, RefreshCw, Activity, ChevronRight, LogIn,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePortalContext } from '@/contexts/PortalContext';
import { useAuth } from '@/contexts/AuthContext';
import { LoginDialog } from '@/components/auth/LoginDialog';

type LoginTab = 'industry' | 'landowner' | 'government';

export const PortalSelection: React.FC = () => {
  const { setCurrentPortal } = usePortalContext();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [loginOpen, setLoginOpen] = useState(false);
  const [loginTab, setLoginTab] = useState<LoginTab>('industry');

  React.useEffect(() => {
    logout();
    setCurrentPortal(null);
  }, []);

  const openLogin = (tab: LoginTab = 'industry') => {
    setLoginTab(tab);
    setLoginOpen(true);
  };

  // ── Data ──────────────────────────────────────────────────────────────────

  const stats = [
    { icon: TrendingDown, label: 'CO₂ Tracked',     value: '2.4M+',  unit: 'tonnes' },
    { icon: Globe,        label: 'Active Projects',  value: '1,200+', unit: 'projects' },
    { icon: BadgeCheck,   label: 'Verified Credits', value: '850K+',  unit: 'credits' },
    { icon: Users,        label: 'Registered Users', value: '3,400+', unit: 'users' },
  ];

  const portals = [
    {
      key: 'industry' as LoginTab,
      label: 'Industry Portal',
      subtitle: 'For industrial companies',
      description:
        'Industries track their daily CO₂ emissions against government-set limits, purchase verified carbon credits to offset excess emissions, and maintain environmental compliance — all from a single dashboard.',
      icon: Building2,
      gradient: 'from-teal-500 to-teal-700',
      lightBg: 'bg-teal-50 dark:bg-teal-900/20',
      iconColor: 'text-teal-600 dark:text-teal-400',
      borderColor: 'border-teal-200 dark:border-teal-800',
      hoverBorder: 'hover:border-teal-400',
      badgeCls: 'bg-teal-100 text-teal-700 border-teal-200',
      features: [
        'Daily CO₂ emission reporting',
        'Real-time compliance dashboard',
        'Carbon credit marketplace',
        'Emission offset portfolio',
        'Government approval workflow',
      ],
    },
    {
      key: 'landowner' as LoginTab,
      label: 'Landowner Portal',
      subtitle: 'For green land owners',
      description:
        'Landowners register conservation and reforestation projects, mint blockchain-verified carbon credit tokens from their plantations, and earn revenue by listing those credits for industries on the marketplace.',
      icon: TreePine,
      gradient: 'from-green-500 to-emerald-700',
      lightBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600 dark:text-green-400',
      borderColor: 'border-green-200 dark:border-green-800',
      hoverBorder: 'hover:border-green-400',
      badgeCls: 'bg-green-100 text-green-700 border-green-200',
      features: [
        'Plantation project registration',
        'Carbon credit token minting',
        'Marketplace listing & sales',
        'Land emission tracking',
        'Revenue analytics',
      ],
    },
    {
      key: 'government' as LoginTab,
      label: 'Government Portal',
      subtitle: 'For regulatory authorities',
      description:
        'Government authorities review and approve industry and landowner registrations, set emission limits, monitor platform-wide compliance statistics, and ensure the integrity of the entire carbon credit ecosystem.',
      icon: Shield,
      gradient: 'from-blue-500 to-blue-700',
      lightBg: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600 dark:text-blue-400',
      borderColor: 'border-blue-200 dark:border-blue-800',
      hoverBorder: 'hover:border-blue-400',
      badgeCls: 'bg-blue-100 text-blue-700 border-blue-200',
      features: [
        'User registration approvals',
        'Platform-wide compliance stats',
        'Industry & landowner management',
        'Emission limit configuration',
        'Audit trail & oversight',
      ],
    },
  ];

  const howItWorks = [
    {
      step: '01', icon: Building2, title: 'Register & Get Verified',
      desc: 'Industries and landowners register on the platform. The government authority reviews and approves each applicant to ensure legitimacy.',
      color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-900/20', border: 'border-teal-200 dark:border-teal-800',
    },
    {
      step: '02', icon: Activity, title: 'Report Emissions',
      desc: 'Industries log their daily CO₂ emissions against allowed limits. Landowners track green land offsets and conservation projects.',
      color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-200 dark:border-orange-800',
    },
    {
      step: '03', icon: Blocks, title: 'Mint Carbon Credits',
      desc: 'Verified landowners mint blockchain-based carbon credit tokens from their plantation and conservation projects.',
      color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800',
    },
    {
      step: '04', icon: ShoppingCart, title: 'Trade on Marketplace',
      desc: 'Industries purchase carbon credits to offset excess emissions. Landowners earn revenue by listing verified credits on the marketplace.',
      color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800',
    },
  ];

  const features = [
    { icon: Blocks,    title: 'Blockchain Transparency', desc: 'Every credit minting, transfer, and retirement is recorded on Ethereum Sepolia — tamper-proof and publicly verifiable.', color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { icon: BadgeCheck,title: 'Government Oversight',    desc: 'All registrations and plantation verifications go through a government authority, ensuring only legitimate actors participate.', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { icon: Zap,       title: 'Real-time Compliance',   desc: 'Industries see live dashboards showing emission status, offset requirements, and compliance deadlines.', color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { icon: TreePine,  title: 'Carbon Offset Projects', desc: 'Landowners register verified reforestation and conservation projects that generate tradeable carbon credit tokens.', color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { icon: BarChart3, title: 'Emission Analytics',     desc: 'Visual dashboards and charts help all parties understand carbon balances, offset coverage, and marketplace trends.', color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-900/20' },
    { icon: Lock,      title: 'Secure & Private',       desc: 'JWT-authenticated APIs, role-based access control, and wallet-based signing keep your data and assets secure.', color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/20' },
  ];

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* Login Dialog */}
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} defaultTab={loginTab} />

      {/* ── SECTION 1: HERO ─────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center px-6 py-24 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-teal-500/8 dark:bg-teal-500/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-green-500/8 dark:bg-green-500/5 blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-64 h-64 rounded-full bg-blue-500/5 dark:bg-blue-500/4 blur-3xl" />
        </div>

        <div className="relative max-w-4xl w-full text-center space-y-8">
          <Badge className="bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-700 px-4 py-1.5 rounded-full text-sm font-medium gap-2">
            <Blocks className="h-3.5 w-3.5" />
            Powered by Ethereum Blockchain
          </Badge>

          <div className="flex justify-center">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-teal-400 via-teal-600 to-green-700 shadow-2xl flex items-center justify-center">
              <Leaf className="h-12 w-12 text-white" />
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-none">
              Carbon Credit
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 via-teal-600 to-green-500">
                Platform
              </span>
            </h1>
            <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
              A transparent, blockchain-powered marketplace connecting industries, landowners,
              and government authorities to drive measurable environmental change.
            </p>
          </div>

          {/* Single CTA */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => openLogin('industry')}
              className="h-13 px-10 py-3.5 rounded-xl font-bold text-base bg-gradient-to-r from-teal-500 to-teal-700 text-white hover:opacity-90 shadow-xl shadow-teal-500/20 gap-2"
            >
              <LogIn className="h-5 w-5" />
              Sign In to Platform
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                document.getElementById('portals-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="h-13 px-8 py-3.5 rounded-xl font-semibold text-base border-2 gap-2"
            >
              Explore Portals
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Quick portal access links */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap text-sm text-gray-500 pt-2">
            <span>Quick access:</span>
            {portals.map((p) => (
              <button
                key={p.key}
                onClick={() => openLogin(p.key)}
                className={`inline-flex items-center gap-1 font-semibold hover:underline ${
                  p.key === 'industry' ? 'text-teal-600' :
                  p.key === 'landowner' ? 'text-green-600' : 'text-blue-600'
                }`}
              >
                {p.label.replace(' Portal', '')}
              </button>
            )).reduce((acc: React.ReactNode[], el, i, arr) => [
              ...acc, el,
              ...(i < arr.length - 1 ? [<span key={`sep-${i}`} className="text-gray-300">·</span>] : []),
            ], [])}
          </div>

          {/* Scroll hint */}
          <div className="flex justify-center pt-2">
            <div className="flex flex-col items-center gap-1 text-gray-400 text-xs animate-bounce">
              <span>Scroll to explore</span>
              <ChevronRight className="h-4 w-4 rotate-90" />
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: STATS ────────────────────────────────────────────────── */}
      <section className="py-16 px-6 bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ icon: Icon, label, value, unit }) => (
              <div key={label} className="text-center space-y-2">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-900/20 mb-1">
                  <Icon className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                </div>
                <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{value}</p>
                <div>
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">{unit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 3: PORTALS ──────────────────────────────────────────────── */}
      <section id="portals-section" className="py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <Badge className="bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-700 px-4 py-1 rounded-full text-sm font-medium">
              Platform Portals
            </Badge>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
              Three portals,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-green-500">
                one ecosystem
              </span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Each portal is tailored to its users — industries manage compliance, landowners monetize conservation, and government maintains oversight.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {portals.map((portal) => {
              const Icon = portal.icon;
              return (
                <div
                  key={portal.key}
                  className={`group bg-white dark:bg-gray-900 rounded-2xl border-2 ${portal.borderColor} ${portal.hoverBorder} hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5 overflow-hidden flex flex-col`}
                >
                  {/* Gradient top accent */}
                  <div className={`h-2 bg-gradient-to-r ${portal.gradient}`} />

                  <div className="p-6 flex flex-col flex-1 space-y-4">
                    {/* Header */}
                    <div className="flex items-start gap-3">
                      <div className={`w-14 h-14 rounded-2xl ${portal.lightBg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className={`h-7 w-7 ${portal.iconColor}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{portal.label}</h3>
                        </div>
                        <Badge className={`text-xs ${portal.badgeCls} rounded-full px-2 py-0 font-medium mt-1`}>
                          {portal.subtitle}
                        </Badge>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                      {portal.description}
                    </p>

                    {/* Features */}
                    <ul className="space-y-2 flex-1">
                      {portal.features.map((f) => (
                        <li key={f} className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle className={`h-4 w-4 flex-shrink-0 ${portal.iconColor}`} />
                          {f}
                        </li>
                      ))}
                    </ul>

                    {/* Login Button */}
                    <Button
                      onClick={() => openLogin(portal.key)}
                      className={`w-full h-11 bg-gradient-to-r ${portal.gradient} text-white hover:opacity-90 rounded-xl font-semibold gap-2 shadow-md mt-2`}
                    >
                      <LogIn className="h-4 w-4" />
                      Login to {portal.label.replace(' Portal', '')} Portal
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Register links */}
          <div className="text-center space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              New to the platform? Register as{' '}
              <button onClick={() => navigate('/register/industry')} className="text-teal-600 font-semibold hover:underline">
                Industry
              </button>
              {' '}or{' '}
              <button onClick={() => navigate('/register/landowner')} className="text-green-600 font-semibold hover:underline">
                Landowner
              </button>
              {' '}— subject to government approval.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: HOW IT WORKS ─────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <Badge className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700 px-4 py-1 rounded-full text-sm font-medium">
              How It Works
            </Badge>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
              From emissions to offsets in{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-green-500">
                4 simple steps
              </span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Our platform creates a complete carbon credit lifecycle — from emission reporting to verified offset trading.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {howItWorks.map(({ step, icon: Icon, title, desc, color, bg, border }) => (
              <div key={step} className={`bg-background rounded-2xl border ${border} p-6 hover:shadow-lg transition-shadow duration-300`}>
                <div className="flex items-start gap-4">
                  <div className={`${bg} rounded-xl p-3 flex-shrink-0`}>
                    <Icon className={`h-6 w-6 ${color}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`text-xs font-bold ${color} opacity-60 tracking-widest`}>{step}</span>
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">{title}</h3>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 5: FEATURES ─────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <Badge className="bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-700 px-4 py-1 rounded-full text-sm font-medium">
              Platform Features
            </Badge>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
              Everything you need for{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-green-500">
                carbon compliance
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, desc, color, bg }) => (
              <div
                key={title}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className={`inline-flex items-center justify-center w-11 h-11 rounded-xl ${bg} mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-2">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 6: CTA BAND ─────────────────────────────────────────────── */}
      <section className="py-16 px-6 bg-gradient-to-r from-teal-600 to-teal-800">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">
            Ready to get started?
          </h2>
          <p className="text-teal-100 text-lg">
            Join thousands of industries and landowners already trading carbon credits on our blockchain-verified marketplace.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => openLogin('industry')}
              className="h-12 px-8 rounded-xl font-bold text-base bg-white text-teal-700 hover:bg-teal-50 shadow-lg gap-2"
            >
              <LogIn className="h-5 w-5" />
              Sign In Now
            </Button>
            <Button
              onClick={() => navigate('/register/industry')}
              variant="outline"
              className="h-12 px-8 rounded-xl font-semibold text-base border-2 border-white/40 text-white hover:bg-white/10 gap-2"
            >
              Create an Account
            </Button>
          </div>
        </div>
      </section>

      {/* ── SECTION 7: FOOTER ───────────────────────────────────────────────── */}
      <footer className="py-12 px-6 bg-gray-900 dark:bg-black text-white">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-white">CarbonCredit Platform</p>
                <p className="text-xs text-gray-400">Blockchain-verified environmental compliance</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-5">
              {[
                { icon: Lock,       label: 'Secure & Encrypted' },
                { icon: Blocks,     label: 'Blockchain Verified' },
                { icon: RefreshCw,  label: 'Real-time Sync' },
                { icon: BadgeCheck, label: 'Government Approved' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Icon className="h-3.5 w-3.5 text-teal-400" />
                  {label}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <p>© 2026 CarbonCredit Platform. Final Year Project.</p>
            <p>Built on Ethereum Sepolia · ethers.js · Node.js · React</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
