import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { RiskIndicator } from '@/components/ui/RiskIndicator';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/integrations/supabase/client';
import { FileText, Calendar, MapPin, Wheat } from 'lucide-react';

interface LoanApplication {
  id: string;
  loan_amount: number;
  loan_purpose: string;
  crop_type: string;
  land_size_acres: number;
  location: string;
  repayment_period_months: number;
  status: 'pending' | 'approved' | 'rejected';
  ai_risk_score: number | null;
  ai_risk_level: 'low' | 'medium' | 'high' | null;
  ai_recommendation: string | null;
  reviewer_notes: string | null;
  created_at: string;
}

export default function FarmerLoans() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(null);

  useEffect(() => {
    if (user) {
      fetchLoans();
    }
  }, [user]);

  const fetchLoans = async () => {
    try {
      const { data, error } = await supabase
        .from('loan_applications')
        .select('*')
        .eq('farmer_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLoans(data || []);
    } catch (error) {
      console.error('Error fetching loans:', error);
    } finally {
      setLoading(false);
    }
  };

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
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <DashboardLayout role="farmer">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Loan Applications</h1>
          <p className="text-muted-foreground">Track all your loan applications and their status</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : loans.length === 0 ? (
          <div className="text-center py-16 card-elevated">
            <FileText size={48} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Loan Applications</h3>
            <p className="text-muted-foreground">You haven't applied for any loans yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {loans.map((loan, index) => (
              <motion.div
                key={loan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedLoan(selectedLoan?.id === loan.id ? null : loan)}
                className="card-interactive p-6 cursor-pointer"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold">{formatCurrency(loan.loan_amount)}</h3>
                      <StatusBadge status={loan.status} />
                    </div>
                    <p className="text-muted-foreground">{loan.loan_purpose}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Wheat size={14} /> {loan.crop_type}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {loan.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={14} /> {formatDate(loan.created_at)}
                      </span>
                    </div>
                  </div>
                  {loan.ai_risk_level && (
                    <RiskIndicator 
                      level={loan.ai_risk_level} 
                      score={loan.ai_risk_score || undefined}
                      showScore
                    />
                  )}
                </div>

                {selectedLoan?.id === loan.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 pt-6 border-t border-border"
                  >
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3">Application Details</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Land Size:</span>
                            <span>{loan.land_size_acres} acres</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Repayment Period:</span>
                            <span>{loan.repayment_period_months} months</span>
                          </div>
                        </div>
                      </div>
                      {loan.ai_recommendation && (
                        <div>
                          <h4 className="font-semibold mb-3">AI Assessment</h4>
                          <p className="text-sm text-muted-foreground">{loan.ai_recommendation}</p>
                        </div>
                      )}
                    </div>
                    {loan.reviewer_notes && (
                      <div className="mt-4 p-4 rounded-lg bg-muted">
                        <h4 className="font-semibold mb-2">Bank Manager Notes</h4>
                        <p className="text-sm">{loan.reviewer_notes}</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
