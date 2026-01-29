import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { RiskIndicator } from '@/components/ui/RiskIndicator';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Shield, Calendar, MapPin, Wheat, AlertTriangle, Upload } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

interface InsuranceApplication {
  id: string;
  crop_type: string;
  land_size_acres: number;
  location: string;
  coverage_amount: number;
  premium_amount: number | null;
  status: 'pending' | 'active' | 'expired' | 'claimed';
  ai_risk_score: number | null;
  ai_risk_level: 'low' | 'medium' | 'high' | null;
  weather_risk_factor: string | null;
  policy_start_date: string | null;
  policy_end_date: string | null;
  created_at: string;
}

export default function FarmerInsurance() {
  const { user } = useAuth();
  const [policies, setPolicies] = useState<InsuranceApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPolicy, setSelectedPolicy] = useState<InsuranceApplication | null>(null);
  const [claimDialogOpen, setClaimDialogOpen] = useState(false);
  const [claimData, setClaimData] = useState({
    amount: '',
    description: '',
    damageDate: '',
  });
  const [submittingClaim, setSubmittingClaim] = useState(false);

  useEffect(() => {
    if (user) {
      fetchPolicies();
    }
  }, [user]);

  const fetchPolicies = async () => {
    try {
      const { data, error } = await supabase
        .from('insurance_applications')
        .select('*')
        .eq('farmer_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPolicies(data || []);
    } catch (error) {
      console.error('Error fetching policies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitClaim = async () => {
    if (!selectedPolicy || !user) return;
    setSubmittingClaim(true);

    try {
      // Simulated AI verification
      const verificationScore = 70 + Math.random() * 25;
      const verificationResult = verificationScore > 80 
        ? 'Verified - Damage appears genuine'
        : 'Needs manual verification';

      const { error } = await supabase
        .from('insurance_claims')
        .insert({
          insurance_id: selectedPolicy.id,
          farmer_id: user.id,
          claim_amount: parseFloat(claimData.amount),
          damage_description: claimData.description,
          damage_date: claimData.damageDate,
          ai_verification_score: verificationScore,
          ai_verification_result: verificationResult,
          ai_needs_manual_review: verificationScore <= 80,
        });

      if (error) throw error;

      toast.success('Claim submitted successfully!');
      setClaimDialogOpen(false);
      setClaimData({ amount: '', description: '', damageDate: '' });
      fetchPolicies();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to submit claim';
      toast.error(message);
    } finally {
      setSubmittingClaim(false);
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
          <h1 className="text-3xl font-bold mb-2">My Insurance Policies</h1>
          <p className="text-muted-foreground">View your insurance policies and submit claims</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : policies.length === 0 ? (
          <div className="text-center py-16 card-elevated">
            <Shield size={48} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Insurance Policies</h3>
            <p className="text-muted-foreground">You don't have any insurance policies yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {policies.map((policy, index) => (
              <motion.div
                key={policy.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card-elevated p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold">{formatCurrency(policy.coverage_amount)}</h3>
                      <StatusBadge status={policy.status} />
                    </div>
                    <p className="text-muted-foreground">
                      Coverage for {policy.crop_type} cultivation
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Wheat size={14} /> {policy.crop_type}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {policy.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={14} /> {formatDate(policy.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {policy.ai_risk_level && (
                      <RiskIndicator level={policy.ai_risk_level} />
                    )}
                    {policy.status === 'active' && (
                      <Dialog open={claimDialogOpen} onOpenChange={setClaimDialogOpen}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedPolicy(policy)}
                            className="text-destructive border-destructive/30 hover:bg-destructive/10"
                          >
                            <AlertTriangle size={16} className="mr-2" />
                            File Claim
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Submit Insurance Claim</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 pt-4">
                            <div>
                              <Label htmlFor="claimAmount">Claim Amount (₹)</Label>
                              <Input
                                id="claimAmount"
                                type="number"
                                value={claimData.amount}
                                onChange={(e) => setClaimData({ ...claimData, amount: e.target.value })}
                                placeholder="e.g., 50000"
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label htmlFor="damageDate">Date of Damage</Label>
                              <Input
                                id="damageDate"
                                type="date"
                                value={claimData.damageDate}
                                onChange={(e) => setClaimData({ ...claimData, damageDate: e.target.value })}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label htmlFor="description">Damage Description</Label>
                              <Textarea
                                id="description"
                                value={claimData.description}
                                onChange={(e) => setClaimData({ ...claimData, description: e.target.value })}
                                placeholder="Describe the damage to your crops..."
                                className="mt-1"
                                rows={4}
                              />
                            </div>
                            <div className="p-4 rounded-lg bg-muted">
                              <div className="flex items-center gap-2 text-sm">
                                <Upload size={16} />
                                <span>Image upload feature coming soon</span>
                              </div>
                            </div>
                            <Button
                              onClick={handleSubmitClaim}
                              disabled={submittingClaim || !claimData.amount || !claimData.description}
                              className="w-full btn-primary"
                            >
                              {submittingClaim ? 'Submitting...' : 'Submit Claim'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>

                {policy.premium_amount && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="grid sm:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Premium:</span>{' '}
                        <span className="font-medium">{formatCurrency(policy.premium_amount)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Land Size:</span>{' '}
                        <span className="font-medium">{policy.land_size_acres} acres</span>
                      </div>
                      {policy.weather_risk_factor && (
                        <div>
                          <span className="text-muted-foreground">Weather Risk:</span>{' '}
                          <span className="font-medium">{policy.weather_risk_factor}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
