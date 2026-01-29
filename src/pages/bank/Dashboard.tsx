import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  XCircle,
  TrendingUp,
  Users,
  DollarSign,
  BarChart3
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { RiskIndicator, RiskMeter } from '@/components/ui/RiskIndicator';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface LoanApplication {
  id: string;
  farmer_id: string;
  loan_amount: number;
  loan_purpose: string;
  crop_type: string;
  land_size_acres: number;
  location: string;
  repayment_period_months: number;
  previous_loans_count: number;
  previous_defaults: boolean;
  status: 'pending' | 'approved' | 'rejected';
  ai_risk_score: number | null;
  ai_risk_level: 'low' | 'medium' | 'high' | null;
  ai_recommendation: string | null;
  created_at: string;
  profiles?: {
    full_name: string;
    phone: string | null;
  };
}

export default function BankDashboard() {
  const { user, profile } = useAuth();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('loan_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Fetch profiles for each application
      const appsWithProfiles = await Promise.all(
        (data || []).map(async (app) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name, phone')
            .eq('user_id', app.farmer_id)
            .maybeSingle();
          return { ...app, profiles: profileData };
        })
      );
      
      setApplications(appsWithProfiles);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (decision: 'approved' | 'rejected') => {
    if (!selectedApp || !user) return;
    setProcessing(true);

    try {
      const { error } = await supabase
        .from('loan_applications')
        .update({
          status: decision,
          reviewer_id: user.id,
          reviewer_notes: reviewNotes,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', selectedApp.id);

      if (error) throw error;

      toast.success(`Application ${decision}!`);
      setSelectedApp(null);
      setReviewNotes('');
      fetchApplications();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update application';
      toast.error(message);
    } finally {
      setProcessing(false);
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
      month: 'short',
      year: 'numeric',
    });
  };

  const pendingApps = applications.filter(a => a.status === 'pending');
  const approvedApps = applications.filter(a => a.status === 'approved');
  const totalLoanAmount = approvedApps.reduce((sum, a) => sum + Number(a.loan_amount), 0);
  const avgRiskScore = applications
    .filter(a => a.ai_risk_score)
    .reduce((sum, a, _, arr) => sum + (a.ai_risk_score || 0) / arr.length, 0);

  return (
    <DashboardLayout role="bank_manager">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold mb-2"
          >
            Welcome, {profile?.full_name?.split(' ')[0] || 'Manager'}! 👋
          </motion.h1>
          <p className="text-muted-foreground">
            Review loan applications and manage approvals
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Pending Applications"
            value={pendingApps.length}
            icon={<Clock size={24} />}
          />
          <StatCard
            title="Approved Loans"
            value={approvedApps.length}
            icon={<CheckCircle2 size={24} />}
          />
          <StatCard
            title="Total Disbursed"
            value={formatCurrency(totalLoanAmount)}
            icon={<DollarSign size={24} />}
          />
          <StatCard
            title="Avg Risk Score"
            value={`${avgRiskScore.toFixed(0)}%`}
            icon={<BarChart3 size={24} />}
          />
        </div>

        {/* Applications Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-elevated overflow-hidden"
        >
          <div className="p-6 border-b border-border">
            <h2 className="text-xl font-semibold">Loan Applications</h2>
          </div>

          {loading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
              ))}
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-16">
              <FileText size={48} className="mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Applications Yet</h3>
              <p className="text-muted-foreground">Applications will appear here when farmers apply.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-4 font-medium">Farmer</th>
                    <th className="text-left p-4 font-medium">Amount</th>
                    <th className="text-left p-4 font-medium">Purpose</th>
                    <th className="text-left p-4 font-medium">Risk Level</th>
                    <th className="text-left p-4 font-medium">Status</th>
                    <th className="text-left p-4 font-medium">Date</th>
                    <th className="text-left p-4 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id} className="border-t border-border hover:bg-muted/30">
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{app.profiles?.full_name || 'Unknown'}</p>
                          <p className="text-sm text-muted-foreground">{app.crop_type}</p>
                        </div>
                      </td>
                      <td className="p-4 font-medium">{formatCurrency(app.loan_amount)}</td>
                      <td className="p-4 text-muted-foreground">{app.loan_purpose}</td>
                      <td className="p-4">
                        {app.ai_risk_level ? (
                          <RiskIndicator level={app.ai_risk_level} />
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="p-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="p-4 text-muted-foreground">{formatDate(app.created_at)}</td>
                      <td className="p-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedApp(app)}
                        >
                          Review
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* Review Dialog */}
        <Dialog open={!!selectedApp} onOpenChange={() => setSelectedApp(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Review Loan Application</DialogTitle>
            </DialogHeader>
            
            {selectedApp && (
              <div className="space-y-6 pt-4">
                {/* Farmer Info */}
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">Farmer Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Name:</span>
                        <span>{selectedApp.profiles?.full_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Phone:</span>
                        <span>{selectedApp.profiles?.phone || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Location:</span>
                        <span>{selectedApp.location}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3">Loan Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount:</span>
                        <span className="font-medium">{formatCurrency(selectedApp.loan_amount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Purpose:</span>
                        <span>{selectedApp.loan_purpose}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Crop:</span>
                        <span>{selectedApp.crop_type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Land Size:</span>
                        <span>{selectedApp.land_size_acres} acres</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Repayment:</span>
                        <span>{selectedApp.repayment_period_months} months</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Credit History */}
                <div className="p-4 rounded-lg bg-muted/50">
                  <h4 className="font-semibold mb-3">Credit History</h4>
                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Previous Loans:</span>
                      <span>{selectedApp.previous_loans_count}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Past Defaults:</span>
                      <span className={selectedApp.previous_defaults ? 'text-destructive' : 'text-success'}>
                        {selectedApp.previous_defaults ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* AI Analysis */}
                {selectedApp.ai_risk_score && (
                  <div className="p-4 rounded-lg border border-border">
                    <h4 className="font-semibold mb-4 flex items-center gap-2">
                      <BarChart3 size={18} className="text-primary" />
                      AI Risk Analysis
                    </h4>
                    <RiskMeter score={selectedApp.ai_risk_score} className="mb-4" />
                    {selectedApp.ai_recommendation && (
                      <div className="p-3 rounded-lg bg-muted">
                        <p className="text-sm font-medium mb-1">AI Recommendation:</p>
                        <p className="text-sm text-muted-foreground">{selectedApp.ai_recommendation}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Review Notes */}
                {selectedApp.status === 'pending' && (
                  <>
                    <div>
                      <Label htmlFor="notes">Review Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Add notes for your decision..."
                        className="mt-1"
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-4">
                      <Button
                        onClick={() => handleDecision('approved')}
                        disabled={processing}
                        className="flex-1 bg-success hover:bg-success/90 text-success-foreground"
                      >
                        <CheckCircle2 size={18} className="mr-2" />
                        Approve Loan
                      </Button>
                      <Button
                        onClick={() => handleDecision('rejected')}
                        disabled={processing}
                        variant="destructive"
                        className="flex-1"
                      >
                        <XCircle size={18} className="mr-2" />
                        Reject
                      </Button>
                    </div>
                  </>
                )}

                {selectedApp.status !== 'pending' && (
                  <div className="flex items-center justify-center p-4 rounded-lg bg-muted">
                    <StatusBadge status={selectedApp.status} />
                    <span className="ml-2 text-muted-foreground">
                      - Decision already made
                    </span>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
