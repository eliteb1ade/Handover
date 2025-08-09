import { AuthProvider, useAuth } from '@/lib/auth-context';
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from '@/components/navbar';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from '@/pages/Landing';
import { Signup } from '@/pages/Signup';
import { Home } from '@/pages/Home';
import { Settings } from '@/pages/Settings';
import { LoginForm } from '@/components/login-form';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"></div>;
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<LoginForm />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={user ? <Home /> : <Navigate to="/" replace />}
          />
          <Route
            path="/settings"
            element={user ? <Settings /> : <Navigate to="/" replace />}
          />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false as unknown as any}
        disableTransitionOnChange
        storageKey="handover-theme"
      >
        <Router>
          <AppContent />
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
