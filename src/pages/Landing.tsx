import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Tractor, 
  Building2, 
  ShieldCheck, 
  ArrowRight, 
  BarChart3,
  Leaf,
  CloudRain,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { LeafIcon } from '@/components/icons/LeafIcon';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: <BarChart3 size={24} />,
    title: 'AI Risk Analysis',
    description: 'Advanced machine learning models analyze loan and insurance applications for accurate risk assessment.',
  },
  {
    icon: <Leaf size={24} />,
    title: 'Crop Intelligence',
    description: 'Comprehensive crop history and land analysis to optimize insurance coverage.',
  },
  {
    icon: <CloudRain size={24} />,
    title: 'Weather Integration',
    description: 'Real-time weather data integration for precise risk factor calculation.',
  },
  {
    icon: <Sparkles size={24} />,
    title: 'Image Verification',
    description: 'AI-powered crop damage image analysis for faster claim processing.',
  },
];

const benefits = [
  'Quick loan approval decisions',
  'Fair insurance premiums',
  'Transparent risk assessment',
  'Easy claim submission',
  'Mobile-friendly portal',
  '24/7 application tracking',
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="content-container">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <div className="p-2 rounded-xl gradient-primary text-primary-foreground">
                <LeafIcon className="w-6 h-6" />
              </div>
              <span className="font-bold text-xl">AgriFinance</span>
            </Link>

            <Link to="/auth">
              <Button className="btn-primary">
                Get Started
                <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="gradient-hero py-20 lg:py-32 overflow-hidden">
        <div className="content-container">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Sparkles size={16} />
                AI-Powered Financial Solutions for Farmers
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Smart Loans & Insurance
                <br />
                <span className="text-gradient">for Modern Agriculture</span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Get quick loan approvals and customized insurance coverage powered by 
                advanced AI risk analysis. Designed specifically for farmers.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/auth">
                  <Button size="lg" className="btn-primary w-full sm:w-auto">
                    Apply Now
                    <ArrowRight size={20} className="ml-2" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Learn More
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Role Cards */}
      <section className="py-20 bg-background">
        <div className="content-container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Choose Your Portal</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Select your role to access dedicated features and tools
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                role: 'Farmer',
                icon: <Tractor size={40} />,
                description: 'Apply for loans and insurance, track applications, submit claims',
                color: 'gradient-primary',
                href: '/auth',
              },
              {
                role: 'Bank Manager',
                icon: <Building2 size={40} />,
                description: 'Review loan applications, AI risk analysis, approve or reject',
                color: 'bg-secondary',
                href: '/auth',
              },
              {
                role: 'Insurance Officer',
                icon: <ShieldCheck size={40} />,
                description: 'Manage policies, review claims, AI damage verification',
                color: 'gradient-accent',
                href: '/auth',
              },
            ].map((item, index) => (
              <motion.div
                key={item.role}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={item.href} className="block">
                  <div className="card-interactive h-full p-6">
                    <div className={`w-16 h-16 rounded-2xl ${item.color} text-primary-foreground flex items-center justify-center mb-4`}>
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold mb-2">{item.role}</h3>
                    <p className="text-muted-foreground text-sm mb-4">{item.description}</p>
                    <div className="flex items-center text-primary font-medium">
                      Access Portal
                      <ArrowRight size={18} className="ml-2" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-muted/50">
        <div className="content-container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Powered by AI</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Our advanced AI models analyze multiple data points to provide accurate risk assessments
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card-elevated p-6"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-background">
        <div className="content-container">
          <div className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-4">Why Choose AgriFinance?</h2>
                <p className="text-muted-foreground mb-8">
                  We combine traditional agricultural knowledge with cutting-edge AI technology 
                  to provide farmers with fair, fast, and transparent financial services.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {benefits.map((benefit) => (
                    <div key={benefit} className="flex items-center gap-3">
                      <CheckCircle2 size={20} className="text-success flex-shrink-0" />
                      <span className="text-sm">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold">Submit Application</h4>
                      <p className="text-sm text-muted-foreground">Fill out a simple form with your details</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold">AI Analysis</h4>
                      <p className="text-sm text-muted-foreground">Our AI evaluates your application</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold">Get Decision</h4>
                      <p className="text-sm text-muted-foreground">Receive quick approval with fair terms</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 gradient-primary text-primary-foreground">
        <div className="content-container text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="mb-8 opacity-90 max-w-xl mx-auto">
            Join thousands of farmers who are already benefiting from our AI-powered 
            loan and insurance solutions.
          </p>
          <Link to="/auth">
            <Button size="lg" className="btn-accent">
              Create Your Account
              <ArrowRight size={20} className="ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-foreground text-background">
        <div className="content-container">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <LeafIcon className="w-6 h-6" />
              <span className="font-bold">AgriFinance</span>
            </div>
            <p className="text-sm opacity-70">
              © 2024 AgriFinance. AI Loan & Insurance Risk Analyzer for Farmers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
