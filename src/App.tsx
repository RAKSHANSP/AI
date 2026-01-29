import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import FarmerDashboard from "./pages/farmer/Dashboard";
import FarmerLoans from "./pages/farmer/Loans";
import FarmerInsurance from "./pages/farmer/Insurance";
import ApplicationForm from "./pages/farmer/ApplicationForm";
import BankDashboard from "./pages/bank/Dashboard";
import InsuranceDashboard from "./pages/insurance/Dashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children, allowedRole }: { children: React.ReactNode; allowedRole: string }) {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      
      {/* Farmer Routes */}
      <Route path="/farmer" element={<ProtectedRoute allowedRole="farmer"><FarmerDashboard /></ProtectedRoute>} />
      <Route path="/farmer/loans" element={<ProtectedRoute allowedRole="farmer"><FarmerLoans /></ProtectedRoute>} />
      <Route path="/farmer/insurance" element={<ProtectedRoute allowedRole="farmer"><FarmerInsurance /></ProtectedRoute>} />
      <Route path="/farmer/apply" element={<ProtectedRoute allowedRole="farmer"><ApplicationForm /></ProtectedRoute>} />
      
      {/* Bank Manager Routes */}
      <Route path="/bank" element={<ProtectedRoute allowedRole="bank_manager"><BankDashboard /></ProtectedRoute>} />
      <Route path="/bank/applications" element={<ProtectedRoute allowedRole="bank_manager"><BankDashboard /></ProtectedRoute>} />
      
      {/* Insurance Officer Routes */}
      <Route path="/insurance" element={<ProtectedRoute allowedRole="insurance_officer"><InsuranceDashboard /></ProtectedRoute>} />
      <Route path="/insurance/applications" element={<ProtectedRoute allowedRole="insurance_officer"><InsuranceDashboard /></ProtectedRoute>} />
      <Route path="/insurance/claims" element={<ProtectedRoute allowedRole="insurance_officer"><InsuranceDashboard /></ProtectedRoute>} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
