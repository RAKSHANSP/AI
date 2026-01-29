import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Shield, 
  Clock, 
  CheckCircle2, 
  XCircle,
  TrendingUp,
  Plus,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/integrations/supabase/client';

interface LoanApplication {
  id: string;
  loan_amount: number;
  crop_type: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface InsuranceApplication {
  id: string;
  coverage_amount: number;
  crop_type: string;
  status: 'pending' | 'active' | 'expired' | 'claimed';
  created_at: string;
}

export default function FarmerDashboard() {
  const { user, profile } = useAuth();
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [insurance, setInsurance] = useState<InsuranceApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [loansRes, insuranceRes] = await Promise.all([
        supabase
          .from('loan_applications')
          .select('id, loan_amount, crop_type, status, created_at')
          .eq('farmer_id', user?.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('insurance_applications')
          .select('id, coverage_amount, crop_type, status, created_at')
          .eq('farmer_id', user?.id)
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      if (loansRes.data) setLoans(loansRes.data);
      if (insuranceRes.data) setInsurance(insuranceRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const pendingLoans = loans.filter(l => l.status === 'pending').length;
  const approvedLoans = loans.filter(l => l.status === 'approved').length;
  const activeInsurance = insurance.filter(i => i.status === 'active').length;
  const totalLoanAmount = loans
    .filter(l => l.status === 'approved')
    .reduce((sum, l) => sum + Number(l.loan_amount), 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <DashboardLayout role="farmer">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold mb-2"
          >
            Welcome back, {profile?.full_name?.split(' ')[0] || 'Farmer'}! 👋
          </motion.h1>
          <p className="text-muted-foreground">
            Manage your loan and insurance applications from your dashboard
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-4">
          <Link to="/farmer/apply">
            <Button className="btn-primary">
              <Plus size={18} className="mr-2" />
              New Application
            </Button>
          </Link>
          <Link to="/farmer/loans">
            <Button variant="outline">
              View All Loans
            </Button>
          </Link>
          <Link to="/farmer/insurance">
            <Button variant="outline">
              View Insurance
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Pending Applications"
            value={pendingLoans}
            icon={<Clock size={24} />}
          />
          <StatCard
            title="Approved Loans"
            value={approvedLoans}
            icon={<CheckCircle2 size={24} />}
          />
          <StatCard
            title="Active Insurance"
            value={activeInsurance}
            icon={<Shield size={24} />}
          />
          <StatCard
            title="Total Loan Amount"
            value={formatCurrency(totalLoanAmount)}
            icon={<TrendingUp size={24} />}
          />
        </div>

        {/* Recent Applications */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Loans */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-elevated p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <FileText size={20} className="text-primary" />
                Recent Loan Applications
              </h2>
              <Link to="/farmer/loans" className="text-sm text-primary hover:underline">
                View All
              </Link>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : loans.length === 0 ? (
              <div className="text-center py-8">
                <FileText size={40} className="mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground mb-4">No loan applications yet</p>
                <Link to="/farmer/apply">
                  <Button variant="outline" size="sm">
                    Apply for a Loan
                    <ArrowRight size={16} className="ml-2" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {loans.map((loan) => (
                  <div
                    key={loan.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div>
                      <p className="font-medium">{formatCurrency(Number(loan.loan_amount))}</p>
                      <p className="text-sm text-muted-foreground">
                        {loan.crop_type} • {formatDate(loan.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={loan.status} />
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Recent Insurance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card-elevated p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Shield size={20} className="text-primary" />
                Insurance Policies
              </h2>
              <Link to="/farmer/insurance" className="text-sm text-primary hover:underline">
                View All
              </Link>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : insurance.length === 0 ? (
              <div className="text-center py-8">
                <Shield size={40} className="mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground mb-4">No insurance policies yet</p>
                <Link to="/farmer/apply">
                  <Button variant="outline" size="sm">
                    Get Insurance
                    <ArrowRight size={16} className="ml-2" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {insurance.map((ins) => (
                  <div
                    key={ins.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div>
                      <p className="font-medium">{formatCurrency(Number(ins.coverage_amount))}</p>
                      <p className="text-sm text-muted-foreground">
                        {ins.crop_type} • {formatDate(ins.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={ins.status} />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Tips Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card-elevated p-6 bg-gradient-to-r from-primary/5 to-accent/5"
        >
          <h3 className="font-semibold mb-4">💡 Tips for Better Approval Chances</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex gap-3">
              <CheckCircle2 size={20} className="text-success flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                Keep your farm records updated for accurate risk assessment
              </p>
            </div>
            <div className="flex gap-3">
              <CheckCircle2 size={20} className="text-success flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                Apply for crop insurance to reduce loan risk
              </p>
            </div>
            <div className="flex gap-3">
              <CheckCircle2 size={20} className="text-success flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                Maintain a good repayment history for future applications
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
