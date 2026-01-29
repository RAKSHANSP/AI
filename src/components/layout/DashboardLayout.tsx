import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  FileText,
  Shield,
  ClipboardList,
  LogOut,
  Menu,
  X,
  User,
  Bell,
  ChevronRight,
} from 'lucide-react';
import { LeafIcon } from '@/components/icons/LeafIcon';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
}

const farmerNav: NavItem[] = [
  { label: 'Dashboard', href: '/farmer', icon: <Home size={20} /> },
  { label: 'My Loans', href: '/farmer/loans', icon: <FileText size={20} /> },
  { label: 'My Insurance', href: '/farmer/insurance', icon: <Shield size={20} /> },
  { label: 'Apply Now', href: '/farmer/apply', icon: <ClipboardList size={20} /> },
];

const bankManagerNav: NavItem[] = [
  { label: 'Dashboard', href: '/bank', icon: <Home size={20} /> },
  { label: 'Loan Applications', href: '/bank/applications', icon: <FileText size={20} /> },
];

const insuranceNav: NavItem[] = [
  { label: 'Dashboard', href: '/insurance', icon: <Home size={20} /> },
  { label: 'Applications', href: '/insurance/applications', icon: <Shield size={20} /> },
  { label: 'Claims', href: '/insurance/claims', icon: <ClipboardList size={20} /> },
];

interface DashboardLayoutProps {
  children: ReactNode;
  role: 'farmer' | 'bank_manager' | 'insurance_officer';
}

export function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();

  const navItems = role === 'farmer' 
    ? farmerNav 
    : role === 'bank_manager' 
      ? bankManagerNav 
      : insuranceNav;

  const roleTitle = role === 'farmer' 
    ? 'Farmer Portal' 
    : role === 'bank_manager' 
      ? 'Bank Manager Portal' 
      : 'Insurance Officer Portal';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile sidebar backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 h-screen w-64 flex-shrink-0',
          'bg-sidebar text-sidebar-foreground',
          'transform transition-transform duration-300 ease-in-out lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <Link to="/" className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
                <LeafIcon className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-lg">AgriFinance</h1>
                <p className="text-xs text-sidebar-foreground/70">{roleTitle}</p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                    'hover:bg-sidebar-accent',
                    isActive && 'bg-sidebar-accent text-sidebar-primary'
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {isActive && <ChevronRight size={16} className="ml-auto" />}
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-sidebar-accent flex items-center justify-center">
                <User size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{profile?.full_name || 'User'}</p>
                <p className="text-xs text-sidebar-foreground/70 capitalize">
                  {role.replace('_', ' ')}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <LogOut size={18} className="mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top header */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
          <div className="flex items-center justify-between px-4 lg:px-8 h-16">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-muted"
            >
              <Menu size={24} />
            </button>

            <div className="flex-1 lg:flex-initial" />

            <div className="flex items-center gap-4">
              <button className="p-2 rounded-lg hover:bg-muted relative">
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
              </button>
              <div className="hidden sm:block w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <User size={20} />
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
