import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LeafIcon } from '@/components/icons/LeafIcon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Tractor, Building2, ShieldCheck, ArrowLeft, Eye, EyeOff } from 'lucide-react';

type UserRole = 'farmer' | 'bank_manager' | 'insurance_officer';

const roleInfo = {
  farmer: {
    title: 'Farmer',
    description: 'Apply for loans and insurance, track your applications',
    icon: <Tractor size={32} />,
    color: 'bg-primary',
  },
  bank_manager: {
    title: 'Bank Manager',
    description: 'Review loan applications, manage approvals',
    icon: <Building2 size={32} />,
    color: 'bg-secondary',
  },
  insurance_officer: {
    title: 'Insurance Officer',
    description: 'Manage policies, review claims',
    icon: <ShieldCheck size={32} />,
    color: 'bg-accent',
  },
};

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'register') {
        if (!selectedRole) {
          toast.error('Please select a role');
          setLoading(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) throw error;

        if (data.user) {
          // Create profile
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              user_id: data.user.id,
              full_name: formData.fullName,
              phone: formData.phone,
            });

          if (profileError) throw profileError;

          // Create role
          const { error: roleError } = await supabase
            .from('user_roles')
            .insert({
              user_id: data.user.id,
              role: selectedRole,
            });

          if (roleError) throw roleError;

          // Create farmer details if farmer
          if (selectedRole === 'farmer') {
            await supabase
              .from('farmer_details')
              .insert({
                user_id: data.user.id,
              });
          }

          toast.success('Account created successfully!');
          navigateToRole(selectedRole);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (error) throw error;

        // Get user role
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', data.user.id)
          .single();

        if (roleData) {
          toast.success('Welcome back!');
          navigateToRole(roleData.role as UserRole);
        }
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const navigateToRole = (role: UserRole) => {
    switch (role) {
      case 'farmer':
        navigate('/farmer');
        break;
      case 'bank_manager':
        navigate('/bank');
        break;
      case 'insurance_officer':
        navigate('/insurance');
        break;
    }
  };

  return (
    <div className="min-h-screen gradient-hero">
      <div className="content-container py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8">
          <ArrowLeft size={20} />
          Back to Home
        </Link>

        <div className="max-w-lg mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-elevated p-8"
          >
            {/* Logo */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="p-3 rounded-xl gradient-primary text-primary-foreground">
                <LeafIcon className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">AgriFinance</h1>
                <p className="text-sm text-muted-foreground">AI Risk Analyzer</p>
              </div>
            </div>

            {/* Mode toggle */}
            <div className="flex gap-2 p-1 bg-muted rounded-lg mb-6">
              <button
                onClick={() => setMode('login')}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                  mode === 'login'
                    ? 'bg-background shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setMode('register')}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                  mode === 'register'
                    ? 'bg-background shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Role selection for registration */}
            {mode === 'register' && (
              <div className="mb-6">
                <Label className="mb-3 block">Select your role</Label>
                <div className="grid grid-cols-1 gap-3">
                  {(Object.keys(roleInfo) as UserRole[]).map((role) => {
                    const info = roleInfo[role];
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setSelectedRole(role)}
                        className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all text-left ${
                          selectedRole === role
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <div className={`p-3 rounded-lg ${info.color} text-primary-foreground`}>
                          {info.icon}
                        </div>
                        <div>
                          <p className="font-medium">{info.title}</p>
                          <p className="text-sm text-muted-foreground">{info.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="Enter your full name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter your phone number"
                      className="mt-1"
                    />
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@example.com"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative mt-1">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter your password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full btn-primary"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
