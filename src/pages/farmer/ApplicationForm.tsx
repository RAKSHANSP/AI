import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Shield, 
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type ApplicationType = 'loan' | 'insurance' | 'both';

const cropTypes = [
  'Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Maize', 
  'Soybean', 'Groundnut', 'Pulses', 'Vegetables', 'Fruits'
];

const loanPurposes = [
  'Crop Production',
  'Farm Equipment',
  'Land Development',
  'Irrigation',
  'Storage Facility',
  'Other'
];

export default function ApplicationForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [applicationType, setApplicationType] = useState<ApplicationType | null>(null);

  const [loanData, setLoanData] = useState({
    loanAmount: '',
    loanPurpose: '',
    cropType: '',
    landSizeAcres: '',
    location: '',
    repaymentPeriod: '12',
    previousLoansCount: '0',
    previousDefaults: false,
  });

  const [insuranceData, setInsuranceData] = useState({
    cropType: '',
    landSizeAcres: '',
    location: '',
    coverageAmount: '',
  });

  const [includeInsurance, setIncludeInsurance] = useState(false);

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);

    try {
      if (applicationType === 'loan' || applicationType === 'both') {
        // Calculate AI risk score (simulated)
        const riskScore = calculateLoanRiskScore(loanData);
        const riskLevel = riskScore < 35 ? 'low' : riskScore < 70 ? 'medium' : 'high';
        const recommendation = generateLoanRecommendation(riskScore, riskLevel);

        const { data: loanApp, error: loanError } = await supabase
          .from('loan_applications')
          .insert({
            farmer_id: user.id,
            loan_amount: parseFloat(loanData.loanAmount),
            loan_purpose: loanData.loanPurpose,
            crop_type: loanData.cropType,
            land_size_acres: parseFloat(loanData.landSizeAcres),
            location: loanData.location,
            repayment_period_months: parseInt(loanData.repaymentPeriod),
            previous_loans_count: parseInt(loanData.previousLoansCount),
            previous_defaults: loanData.previousDefaults,
            include_insurance: includeInsurance || applicationType === 'both',
            ai_risk_score: riskScore,
            ai_risk_level: riskLevel,
            ai_recommendation: recommendation,
          })
          .select()
          .single();

        if (loanError) throw loanError;

        // If both or include insurance, create insurance application linked to loan
        if ((applicationType === 'both' || includeInsurance) && loanApp) {
          await createInsuranceApplication(loanApp.id);
        }
      }

      if (applicationType === 'insurance') {
        await createInsuranceApplication(null);
      }

      toast.success('Application submitted successfully!');
      navigate('/farmer');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to submit application';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const createInsuranceApplication = async (loanApplicationId: string | null) => {
    if (!user) return;

    const data = applicationType === 'insurance' ? insuranceData : {
      cropType: loanData.cropType,
      landSizeAcres: loanData.landSizeAcres,
      location: loanData.location,
      coverageAmount: insuranceData.coverageAmount || loanData.loanAmount,
    };

    // Calculate insurance risk
    const riskScore = calculateInsuranceRiskScore(data);
    const riskLevel = riskScore < 35 ? 'low' : riskScore < 70 ? 'medium' : 'high';
    const premium = calculatePremium(parseFloat(data.coverageAmount), riskScore);
    const weatherRisk = getWeatherRiskFactor(data.location);

    const { error } = await supabase
      .from('insurance_applications')
      .insert({
        farmer_id: user.id,
        loan_application_id: loanApplicationId,
        crop_type: data.cropType,
        land_size_acres: parseFloat(data.landSizeAcres),
        location: data.location,
        coverage_amount: parseFloat(data.coverageAmount),
        premium_amount: premium,
        ai_risk_score: riskScore,
        ai_risk_level: riskLevel,
        ai_recommendation: generateInsuranceRecommendation(riskScore, riskLevel),
        weather_risk_factor: weatherRisk,
      });

    if (error) throw error;
  };

  // Simulated AI calculations
  const calculateLoanRiskScore = (data: typeof loanData): number => {
    let score = 50;
    
    const amount = parseFloat(data.loanAmount);
    if (amount > 500000) score += 15;
    else if (amount > 200000) score += 8;
    
    const landSize = parseFloat(data.landSizeAcres);
    if (landSize > 10) score -= 10;
    else if (landSize < 2) score += 10;
    
    const previousLoans = parseInt(data.previousLoansCount);
    if (previousLoans > 3) score += 12;
    else if (previousLoans === 0) score -= 5;
    
    if (data.previousDefaults) score += 25;
    
    const repayment = parseInt(data.repaymentPeriod);
    if (repayment > 36) score += 8;
    
    return Math.max(10, Math.min(95, score + (Math.random() * 10 - 5)));
  };

  const calculateInsuranceRiskScore = (data: { cropType: string; location: string }): number => {
    let score = 40;
    
    const highRiskCrops = ['Cotton', 'Sugarcane'];
    const lowRiskCrops = ['Rice', 'Wheat'];
    
    if (highRiskCrops.includes(data.cropType)) score += 15;
    if (lowRiskCrops.includes(data.cropType)) score -= 10;
    
    // Simulated weather risk based on location
    score += Math.random() * 20;
    
    return Math.max(15, Math.min(90, score));
  };

  const calculatePremium = (coverageAmount: number, riskScore: number): number => {
    const baseRate = 0.02; // 2%
    const riskMultiplier = 1 + (riskScore / 100);
    return coverageAmount * baseRate * riskMultiplier;
  };

  const getWeatherRiskFactor = (location: string): string => {
    const factors = ['Low - Normal rainfall expected', 'Medium - Slight drought risk', 'Medium - Flood prone area', 'Low - Favorable conditions'];
    return factors[Math.floor(Math.random() * factors.length)];
  };

  const generateLoanRecommendation = (score: number, level: string): string => {
    if (level === 'low') return 'This application shows strong creditworthiness. Recommend approval with standard terms.';
    if (level === 'medium') return 'Moderate risk detected. Consider requiring additional collateral or shorter repayment period.';
    return 'High risk factors detected. Recommend careful manual review before approval. Consider partial approval or rejection.';
  };

  const generateInsuranceRecommendation = (score: number, level: string): string => {
    if (level === 'low') return 'Low risk profile. Standard premium rates apply. Recommend approval.';
    if (level === 'medium') return 'Moderate crop/weather risks. Suggest standard coverage with regular monitoring.';
    return 'High risk factors including weather patterns. Consider premium adjustment or limited coverage.';
  };

  return (
    <DashboardLayout role="farmer">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-elevated p-8"
        >
          {/* Progress indicator */}
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                    step >= s
                      ? 'gradient-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {step > s ? <CheckCircle2 size={20} /> : s}
                </div>
                {s < 3 && (
                  <div
                    className={`w-24 h-1 mx-2 rounded ${
                      step > s ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Choose Type */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">What would you like to apply for?</h2>
                <p className="text-muted-foreground">Choose the type of application</p>
              </div>

              <div className="grid gap-4">
                {[
                  {
                    type: 'loan' as ApplicationType,
                    icon: <FileText size={32} />,
                    title: 'Loan Only',
                    description: 'Apply for a farm loan without insurance',
                  },
                  {
                    type: 'insurance' as ApplicationType,
                    icon: <Shield size={32} />,
                    title: 'Insurance Only',
                    description: 'Get crop insurance coverage',
                  },
                  {
                    type: 'both' as ApplicationType,
                    icon: (
                      <div className="flex">
                        <FileText size={24} />
                        <Shield size={24} className="-ml-2" />
                      </div>
                    ),
                    title: 'Loan + Insurance',
                    description: 'Apply for both loan and insurance together',
                  },
                ].map((option) => (
                  <button
                    key={option.type}
                    onClick={() => setApplicationType(option.type)}
                    className={`flex items-center gap-4 p-6 rounded-xl border-2 transition-all text-left ${
                      applicationType === option.type
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                      {option.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{option.title}</h3>
                      <p className="text-muted-foreground">{option.description}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  onClick={() => setStep(2)}
                  disabled={!applicationType}
                  className="btn-primary"
                >
                  Continue
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Form Details */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-2">Application Details</h2>
                <p className="text-muted-foreground">
                  {applicationType === 'insurance'
                    ? 'Enter your insurance details'
                    : 'Enter your loan application details'}
                </p>
              </div>

              {(applicationType === 'loan' || applicationType === 'both') && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="loanAmount">Loan Amount (₹)</Label>
                      <Input
                        id="loanAmount"
                        type="number"
                        value={loanData.loanAmount}
                        onChange={(e) => setLoanData({ ...loanData, loanAmount: e.target.value })}
                        placeholder="e.g., 100000"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="loanPurpose">Loan Purpose</Label>
                      <Select
                        value={loanData.loanPurpose}
                        onValueChange={(value) => setLoanData({ ...loanData, loanPurpose: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select purpose" />
                        </SelectTrigger>
                        <SelectContent>
                          {loanPurposes.map((purpose) => (
                            <SelectItem key={purpose} value={purpose}>
                              {purpose}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cropType">Crop Type</Label>
                      <Select
                        value={loanData.cropType}
                        onValueChange={(value) => setLoanData({ ...loanData, cropType: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select crop" />
                        </SelectTrigger>
                        <SelectContent>
                          {cropTypes.map((crop) => (
                            <SelectItem key={crop} value={crop}>
                              {crop}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="landSize">Land Size (Acres)</Label>
                      <Input
                        id="landSize"
                        type="number"
                        step="0.1"
                        value={loanData.landSizeAcres}
                        onChange={(e) => setLoanData({ ...loanData, landSizeAcres: e.target.value })}
                        placeholder="e.g., 5"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="location">Farm Location</Label>
                    <Input
                      id="location"
                      value={loanData.location}
                      onChange={(e) => setLoanData({ ...loanData, location: e.target.value })}
                      placeholder="Village, District, State"
                      className="mt-1"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="repayment">Repayment Period (Months)</Label>
                      <Select
                        value={loanData.repaymentPeriod}
                        onValueChange={(value) => setLoanData({ ...loanData, repaymentPeriod: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="6">6 months</SelectItem>
                          <SelectItem value="12">12 months</SelectItem>
                          <SelectItem value="24">24 months</SelectItem>
                          <SelectItem value="36">36 months</SelectItem>
                          <SelectItem value="48">48 months</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="previousLoans">Previous Loans Count</Label>
                      <Input
                        id="previousLoans"
                        type="number"
                        value={loanData.previousLoansCount}
                        onChange={(e) => setLoanData({ ...loanData, previousLoansCount: e.target.value })}
                        placeholder="0"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="defaults"
                      checked={loanData.previousDefaults}
                      onCheckedChange={(checked) =>
                        setLoanData({ ...loanData, previousDefaults: checked as boolean })
                      }
                    />
                    <Label htmlFor="defaults" className="text-sm">
                      I have had previous loan defaults
                    </Label>
                  </div>

                  {applicationType === 'loan' && (
                    <div className="p-4 rounded-lg bg-accent/20 border border-accent/30">
                      <div className="flex items-start gap-3">
                        <Checkbox
                          id="includeInsurance"
                          checked={includeInsurance}
                          onCheckedChange={(checked) => setIncludeInsurance(checked as boolean)}
                        />
                        <div>
                          <Label htmlFor="includeInsurance" className="font-medium">
                            Add Crop Insurance (Recommended)
                          </Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            Protect your crops and improve loan approval chances
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {applicationType === 'insurance' && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="insCropType">Crop Type</Label>
                      <Select
                        value={insuranceData.cropType}
                        onValueChange={(value) => setInsuranceData({ ...insuranceData, cropType: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select crop" />
                        </SelectTrigger>
                        <SelectContent>
                          {cropTypes.map((crop) => (
                            <SelectItem key={crop} value={crop}>
                              {crop}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="insLandSize">Land Size (Acres)</Label>
                      <Input
                        id="insLandSize"
                        type="number"
                        step="0.1"
                        value={insuranceData.landSizeAcres}
                        onChange={(e) => setInsuranceData({ ...insuranceData, landSizeAcres: e.target.value })}
                        placeholder="e.g., 5"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="insLocation">Farm Location</Label>
                    <Input
                      id="insLocation"
                      value={insuranceData.location}
                      onChange={(e) => setInsuranceData({ ...insuranceData, location: e.target.value })}
                      placeholder="Village, District, State"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="coverage">Coverage Amount (₹)</Label>
                    <Input
                      id="coverage"
                      type="number"
                      value={insuranceData.coverageAmount}
                      onChange={(e) => setInsuranceData({ ...insuranceData, coverageAmount: e.target.value })}
                      placeholder="e.g., 200000"
                      className="mt-1"
                    />
                  </div>
                </div>
              )}

              {(applicationType === 'both' || includeInsurance) && applicationType !== 'insurance' && (
                <div className="p-4 rounded-lg bg-muted">
                  <h4 className="font-medium mb-3">Insurance Coverage Details</h4>
                  <div>
                    <Label htmlFor="coverageAmount">Coverage Amount (₹)</Label>
                    <Input
                      id="coverageAmount"
                      type="number"
                      value={insuranceData.coverageAmount || loanData.loanAmount}
                      onChange={(e) => setInsuranceData({ ...insuranceData, coverageAmount: e.target.value })}
                      placeholder="Same as loan amount"
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Leave empty to use loan amount as coverage
                    </p>
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft size={18} className="mr-2" />
                  Back
                </Button>
                <Button onClick={() => setStep(3)} className="btn-primary">
                  Review Application
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review & Submit */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-2">Review Your Application</h2>
                <p className="text-muted-foreground">Please review your details before submitting</p>
              </div>

              <div className="space-y-4">
                {(applicationType === 'loan' || applicationType === 'both') && (
                  <div className="p-4 rounded-lg bg-muted">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <FileText size={18} className="text-primary" />
                      Loan Application
                    </h4>
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Amount:</span>{' '}
                        <span className="font-medium">₹{Number(loanData.loanAmount).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Purpose:</span>{' '}
                        <span className="font-medium">{loanData.loanPurpose}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Crop:</span>{' '}
                        <span className="font-medium">{loanData.cropType}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Land:</span>{' '}
                        <span className="font-medium">{loanData.landSizeAcres} acres</span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-muted-foreground">Location:</span>{' '}
                        <span className="font-medium">{loanData.location}</span>
                      </div>
                    </div>
                  </div>
                )}

                {(applicationType === 'insurance' || applicationType === 'both' || includeInsurance) && (
                  <div className="p-4 rounded-lg bg-muted">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Shield size={18} className="text-primary" />
                      Insurance Application
                    </h4>
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Coverage:</span>{' '}
                        <span className="font-medium">
                          ₹{Number(insuranceData.coverageAmount || loanData.loanAmount).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Crop:</span>{' '}
                        <span className="font-medium">
                          {applicationType === 'insurance' ? insuranceData.cropType : loanData.cropType}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-lg border border-accent/30 bg-accent/10">
                  <p className="text-sm">
                    <strong>Note:</strong> Your application will be analyzed by our AI system to 
                    calculate risk scores and provide recommendations. Final approval is subject 
                    to manual review by our officers.
                  </p>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(2)}>
                  <ArrowLeft size={18} className="mr-2" />
                  Back
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Application
                      <CheckCircle2 size={18} className="ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
