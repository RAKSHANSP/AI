import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  DollarSign,
  BarChart3,
  Users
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
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface InsuranceApplication {
  id: string;
  farmer_id: string;
  crop_type: string;
  land_size_acres: number;
  location: string;
  coverage_amount: number;
  premium_amount: number | null;
  status: 'pending' | 'active' | 'expired' | 'claimed';
  ai_risk_score: number | null;
  ai_risk_level: 'low' | 'medium' | 'high' | null;
  ai_recommendation: string | null;
  weather_risk_factor: string | null;
  created_at: string;
  profiles?: {
    full_name: string;
    phone: string | null;
  };
}

interface InsuranceClaim {
  id: string;
  insurance_id: string;
  farmer_id: string;
  claim_amount: number;
  damage_description: string;
  damage_date: string;
  ai_verification_score: number | null;
  ai_verification_result: string | null;
  ai_needs_manual_review: boolean;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  approved_amount: number | null;
  created_at: string;
  profiles?: {
    full_name: string;
    phone: string | null;
  };
  insurance_applications?: {
    crop_type: string;
    coverage_amount: number;
  };
}

export default function InsuranceDashboard() {
  const { user, profile } = useAuth();
  const [applications, setApplications] = useState<InsuranceApplication[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<InsuranceApplication | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaim | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [approvedAmount, setApprovedAmount] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appsRes, claimsRes] = await Promise.all([
        supabase.from('insurance_applications').select('*').order('created_at', { ascending: false }),
        supabase.from('insurance_claims').select('*').order('created_at', { ascending: false }),
      ]);

      // Fetch profiles for applications
      const appsWithProfiles = await Promise.all(
        (appsRes.data || []).map(async (app) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name, phone')
            .eq('user_id', app.farmer_id)
            .maybeSingle();
          return { ...app, profiles: profileData };
        })
      );

      // Fetch profiles and insurance for claims
      const claimsWithData = await Promise.all(
        (claimsRes.data || []).map(async (claim) => {
          const [profileRes, insRes] = await Promise.all([
            supabase.from('profiles').select('full_name, phone').eq('user_id', claim.farmer_id).maybeSingle(),
            supabase.from('insurance_applications').select('crop_type, coverage_amount').eq('id', claim.insurance_id).maybeSingle(),
          ]);
          return { ...claim, profiles: profileRes.data, insurance_applications: insRes.data };
        })
      );

      setApplications(appsWithProfiles);
      setClaims(claimsWithData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAppDecision = async (decision: 'active' | 'pending') => {
    if (!selectedApp || !user) return;
    setProcessing(true);

    try {
      const updates: Record<string, unknown> = {
        status: decision,
        reviewer_id: user.id,
        reviewer_notes: reviewNotes,
        reviewed_at: new Date().toISOString(),
      };

      if (decision === 'active') {
        updates.policy_start_date = new Date().toISOString().split('T')[0];
        const endDate = new Date();
        endDate.setFullYear(endDate.getFullYear() + 1);
        updates.policy_end_date = endDate.toISOString().split('T')[0];
      }

      const { error } = await supabase
        .from('insurance_applications')
        .update(updates)
        .eq('id', selectedApp.id);

      if (error) throw error;

      toast.success(`Policy ${decision === 'active' ? 'activated' : 'updated'}!`);
      setSelectedApp(null);
      setReviewNotes('');
      fetchData();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update';
      toast.error(message);
    } finally {
      setProcessing(false);
    }
  };

  const handleClaimDecision = async (decision: 'approved' | 'rejected') => {
    if (!selectedClaim || !user) return;
    setProcessing(true);

    try {
      const { error } = await supabase
        .from('insurance_claims')
        .update({
          status: decision,
          reviewer_id: user.id,
          reviewer_notes: reviewNotes,
          approved_amount: decision === 'approved' ? parseFloat(approvedAmount) : null,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', selectedClaim.id);

      if (error) throw error;

      toast.success(`Claim ${decision}!`);
      setSelectedClaim(null);
      setReviewNotes('');
      setApprovedAmount('');
      fetchData();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update claim';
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
  const activePolicies = applications.filter(a => a.status === 'active');
  const pendingClaims = claims.filter(c => c.status === 'pending' || c.status === 'under_review');
  const totalCoverage = activePolicies.reduce((sum, a) => sum + Number(a.coverage_amount), 0);

  return (
    <DashboardLayout role="insurance_officer">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold mb-2"
          >
            Welcome, {profile?.full_name?.split(' ')[0] || 'Officer'}! 👋
          </motion.h1>
          <p className="text-muted-foreground">
            Manage insurance policies and review claims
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
            title="Active Policies"
            value={activePolicies.length}
            icon={<Shield size={24} />}
          />
          <StatCard
            title="Pending Claims"
            value={pendingClaims.length}
            icon={<AlertTriangle size={24} />}
          />
          <StatCard
            title="Total Coverage"
            value={formatCurrency(totalCoverage)}
            icon={<DollarSign size={24} />}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="applications" className="space-y-6">
          <TabsList>
            <TabsTrigger value="applications">
              Applications ({pendingApps.length})
            </TabsTrigger>
            <TabsTrigger value="claims">
              Claims ({pendingClaims.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="applications">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-elevated overflow-hidden"
            >
              <div className="p-6 border-b border-border">
                <h2 className="text-xl font-semibold">Insurance Applications</h2>
              </div>

              {loading ? (
                <div className="p-8 space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                  ))}
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-16">
                  <Shield size={48} className="mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Applications</h3>
                  <p className="text-muted-foreground">Applications will appear here.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-4 font-medium">Farmer</th>
                        <th className="text-left p-4 font-medium">Coverage</th>
                        <th className="text-left p-4 font-medium">Crop</th>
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
                            <p className="font-medium">{app.profiles?.full_name || 'Unknown'}</p>
                          </td>
                          <td className="p-4 font-medium">{formatCurrency(app.coverage_amount)}</td>
                          <td className="p-4 text-muted-foreground">{app.crop_type}</td>
                          <td className="p-4">
                            {app.ai_risk_level ? (
                              <RiskIndicator level={app.ai_risk_level} />
                            ) : '-'}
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
          </TabsContent>

          <TabsContent value="claims">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-elevated overflow-hidden"
            >
              <div className="p-6 border-b border-border">
                <h2 className="text-xl font-semibold">Insurance Claims</h2>
              </div>

              {claims.length === 0 ? (
                <div className="text-center py-16">
                  <AlertTriangle size={48} className="mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Claims</h3>
                  <p className="text-muted-foreground">Claims will appear here.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-4 font-medium">Farmer</th>
                        <th className="text-left p-4 font-medium">Claim Amount</th>
                        <th className="text-left p-4 font-medium">AI Verification</th>
                        <th className="text-left p-4 font-medium">Status</th>
                        <th className="text-left p-4 font-medium">Date</th>
                        <th className="text-left p-4 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {claims.map((claim) => (
                        <tr key={claim.id} className="border-t border-border hover:bg-muted/30">
                          <td className="p-4">
                            <p className="font-medium">{claim.profiles?.full_name || 'Unknown'}</p>
                          </td>
                          <td className="p-4 font-medium">{formatCurrency(claim.claim_amount)}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm ${
                                (claim.ai_verification_score || 0) > 80 
                                  ? 'text-success' 
                                  : 'text-warning'
                              }`}>
                                {claim.ai_verification_score?.toFixed(0)}%
                              </span>
                              {claim.ai_needs_manual_review && (
                                <span className="text-xs px-2 py-0.5 rounded bg-warning/20 text-warning">
                                  Needs Review
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <StatusBadge status={claim.status} />
                          </td>
                          <td className="p-4 text-muted-foreground">{formatDate(claim.created_at)}</td>
                          <td className="p-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedClaim(claim);
                                setApprovedAmount(claim.claim_amount.toString());
                              }}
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
          </TabsContent>
        </Tabs>

        {/* Application Review Dialog */}
        <Dialog open={!!selectedApp} onOpenChange={() => setSelectedApp(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Review Insurance Application</DialogTitle>
            </DialogHeader>
            
            {selectedApp && (
              <div className="space-y-6 pt-4">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">Farmer Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Name:</span>
                        <span>{selectedApp.profiles?.full_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Location:</span>
                        <span>{selectedApp.location}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">Policy Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Coverage:</span>
                        <span className="font-medium">{formatCurrency(selectedApp.coverage_amount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Premium:</span>
                        <span>{selectedApp.premium_amount ? formatCurrency(selectedApp.premium_amount) : 'TBD'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Crop:</span>
                        <span>{selectedApp.crop_type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Land:</span>
                        <span>{selectedApp.land_size_acres} acres</span>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedApp.ai_risk_score && (
                  <div className="p-4 rounded-lg border border-border">
                    <h4 className="font-semibold mb-4">AI Risk Analysis</h4>
                    <RiskMeter score={selectedApp.ai_risk_score} className="mb-4" />
                    {selectedApp.weather_risk_factor && (
                      <p className="text-sm text-muted-foreground">
                        <strong>Weather Risk:</strong> {selectedApp.weather_risk_factor}
                      </p>
                    )}
                  </div>
                )}

                {selectedApp.status === 'pending' && (
                  <>
                    <div>
                      <Label htmlFor="notes">Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Add notes..."
                        className="mt-1"
                      />
                    </div>

                    <div className="flex gap-4">
                      <Button
                        onClick={() => handleAppDecision('active')}
                        disabled={processing}
                        className="flex-1 bg-success hover:bg-success/90 text-success-foreground"
                      >
                        <CheckCircle2 size={18} className="mr-2" />
                        Activate Policy
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Claim Review Dialog */}
        <Dialog open={!!selectedClaim} onOpenChange={() => setSelectedClaim(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Review Insurance Claim</DialogTitle>
            </DialogHeader>
            
            {selectedClaim && (
              <div className="space-y-6 pt-4">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">Claim Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Farmer:</span>
                        <span>{selectedClaim.profiles?.full_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Claim Amount:</span>
                        <span className="font-medium">{formatCurrency(selectedClaim.claim_amount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Damage Date:</span>
                        <span>{formatDate(selectedClaim.damage_date)}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">AI Verification</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-lg font-bold ${
                          (selectedClaim.ai_verification_score || 0) > 80 
                            ? 'text-success' 
                            : 'text-warning'
                        }`}>
                          {selectedClaim.ai_verification_score?.toFixed(0)}%
                        </span>
                        <span className="text-sm text-muted-foreground">confidence</span>
                      </div>
                      <p className="text-sm">{selectedClaim.ai_verification_result}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted">
                  <h4 className="font-semibold mb-2">Damage Description</h4>
                  <p className="text-sm">{selectedClaim.damage_description}</p>
                </div>

                {selectedClaim.status === 'pending' || selectedClaim.status === 'under_review' ? (
                  <>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="approvedAmount">Approved Amount (₹)</Label>
                        <Input
                          id="approvedAmount"
                          type="number"
                          value={approvedAmount}
                          onChange={(e) => setApprovedAmount(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="claimNotes">Review Notes</Label>
                        <Textarea
                          id="claimNotes"
                          value={reviewNotes}
                          onChange={(e) => setReviewNotes(e.target.value)}
                          className="mt-1"
                          rows={2}
                        />
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Button
                        onClick={() => handleClaimDecision('approved')}
                        disabled={processing || !approvedAmount}
                        className="flex-1 bg-success hover:bg-success/90 text-success-foreground"
                      >
                        <CheckCircle2 size={18} className="mr-2" />
                        Approve Claim
                      </Button>
                      <Button
                        onClick={() => handleClaimDecision('rejected')}
                        disabled={processing}
                        variant="destructive"
                        className="flex-1"
                      >
                        Reject
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center p-4 rounded-lg bg-muted">
                    <StatusBadge status={selectedClaim.status} />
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
