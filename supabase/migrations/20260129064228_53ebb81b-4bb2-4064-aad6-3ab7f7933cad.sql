-- Create user roles enum
CREATE TYPE public.app_role AS ENUM ('farmer', 'bank_manager', 'insurance_officer');

-- Create loan status enum
CREATE TYPE public.loan_status AS ENUM ('pending', 'approved', 'rejected');

-- Create insurance status enum
CREATE TYPE public.insurance_status AS ENUM ('pending', 'active', 'expired', 'claimed');

-- Create claim status enum
CREATE TYPE public.claim_status AS ENUM ('pending', 'under_review', 'approved', 'rejected');

-- Create risk level enum
CREATE TYPE public.risk_level AS ENUM ('low', 'medium', 'high');

-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (user_id, role)
);

-- Create farmer_details table for farmer-specific info
CREATE TABLE public.farmer_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  farm_location TEXT,
  land_size_acres DECIMAL(10,2),
  primary_crop TEXT,
  farming_experience_years INTEGER,
  annual_income DECIMAL(12,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create loan_applications table
CREATE TABLE public.loan_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  loan_amount DECIMAL(12,2) NOT NULL,
  loan_purpose TEXT NOT NULL,
  crop_type TEXT NOT NULL,
  land_size_acres DECIMAL(10,2) NOT NULL,
  location TEXT NOT NULL,
  repayment_period_months INTEGER NOT NULL,
  previous_loans_count INTEGER DEFAULT 0,
  previous_defaults BOOLEAN DEFAULT false,
  include_insurance BOOLEAN DEFAULT false,
  status loan_status DEFAULT 'pending' NOT NULL,
  ai_risk_score DECIMAL(5,2),
  ai_risk_level risk_level,
  ai_recommendation TEXT,
  reviewer_id UUID REFERENCES auth.users(id),
  reviewer_notes TEXT,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create insurance_applications table
CREATE TABLE public.insurance_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  loan_application_id UUID REFERENCES public.loan_applications(id) ON DELETE SET NULL,
  crop_type TEXT NOT NULL,
  land_size_acres DECIMAL(10,2) NOT NULL,
  location TEXT NOT NULL,
  coverage_amount DECIMAL(12,2) NOT NULL,
  premium_amount DECIMAL(12,2),
  policy_start_date DATE,
  policy_end_date DATE,
  ai_risk_score DECIMAL(5,2),
  ai_risk_level risk_level,
  ai_recommendation TEXT,
  weather_risk_factor TEXT,
  status insurance_status DEFAULT 'pending' NOT NULL,
  reviewer_id UUID REFERENCES auth.users(id),
  reviewer_notes TEXT,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create insurance_claims table
CREATE TABLE public.insurance_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  insurance_id UUID REFERENCES public.insurance_applications(id) ON DELETE CASCADE NOT NULL,
  farmer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  claim_amount DECIMAL(12,2) NOT NULL,
  damage_description TEXT NOT NULL,
  damage_date DATE NOT NULL,
  damage_images TEXT[],
  ai_verification_score DECIMAL(5,2),
  ai_verification_result TEXT,
  ai_needs_manual_review BOOLEAN DEFAULT true,
  status claim_status DEFAULT 'pending' NOT NULL,
  reviewer_id UUID REFERENCES auth.users(id),
  reviewer_notes TEXT,
  approved_amount DECIMAL(12,2),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_claims ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Bank managers can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'bank_manager'));

CREATE POLICY "Insurance officers can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'insurance_officer'));

-- User roles policies
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own role during signup"
  ON public.user_roles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Farmer details policies
CREATE POLICY "Farmers can manage own details"
  ON public.farmer_details FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Bank managers can view farmer details"
  ON public.farmer_details FOR SELECT
  USING (public.has_role(auth.uid(), 'bank_manager'));

CREATE POLICY "Insurance officers can view farmer details"
  ON public.farmer_details FOR SELECT
  USING (public.has_role(auth.uid(), 'insurance_officer'));

-- Loan applications policies
CREATE POLICY "Farmers can view own loan applications"
  ON public.loan_applications FOR SELECT
  USING (auth.uid() = farmer_id);

CREATE POLICY "Farmers can create loan applications"
  ON public.loan_applications FOR INSERT
  WITH CHECK (auth.uid() = farmer_id);

CREATE POLICY "Bank managers can view all loan applications"
  ON public.loan_applications FOR SELECT
  USING (public.has_role(auth.uid(), 'bank_manager'));

CREATE POLICY "Bank managers can update loan applications"
  ON public.loan_applications FOR UPDATE
  USING (public.has_role(auth.uid(), 'bank_manager'));

-- Insurance applications policies
CREATE POLICY "Farmers can view own insurance applications"
  ON public.insurance_applications FOR SELECT
  USING (auth.uid() = farmer_id);

CREATE POLICY "Farmers can create insurance applications"
  ON public.insurance_applications FOR INSERT
  WITH CHECK (auth.uid() = farmer_id);

CREATE POLICY "Insurance officers can view all insurance applications"
  ON public.insurance_applications FOR SELECT
  USING (public.has_role(auth.uid(), 'insurance_officer'));

CREATE POLICY "Insurance officers can update insurance applications"
  ON public.insurance_applications FOR UPDATE
  USING (public.has_role(auth.uid(), 'insurance_officer'));

-- Insurance claims policies
CREATE POLICY "Farmers can view own claims"
  ON public.insurance_claims FOR SELECT
  USING (auth.uid() = farmer_id);

CREATE POLICY "Farmers can create claims"
  ON public.insurance_claims FOR INSERT
  WITH CHECK (auth.uid() = farmer_id);

CREATE POLICY "Insurance officers can view all claims"
  ON public.insurance_claims FOR SELECT
  USING (public.has_role(auth.uid(), 'insurance_officer'));

CREATE POLICY "Insurance officers can update claims"
  ON public.insurance_claims FOR UPDATE
  USING (public.has_role(auth.uid(), 'insurance_officer'));

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_farmer_details_updated_at
  BEFORE UPDATE ON public.farmer_details
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_loan_applications_updated_at
  BEFORE UPDATE ON public.loan_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_insurance_applications_updated_at
  BEFORE UPDATE ON public.insurance_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_insurance_claims_updated_at
  BEFORE UPDATE ON public.insurance_claims
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();