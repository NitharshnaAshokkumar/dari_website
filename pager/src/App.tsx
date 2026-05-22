import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Dashboard } from './pages/Dashboard';
import { LoginCallback } from './pages/LoginCallback';
import { useAuthStore } from './store/useAuthStore';

function App() {
  const { setUser } = useAuthStore();

  useEffect(() => {
    // Try to get token from cookie or local storage if it was persisted
    const token = document.cookie.split('; ').find(row => row.startsWith('auth_token='))?.split('=')[1];
    if (token) {
      fetch('http://127.0.0.1:8787/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
      })
      .catch(console.error);
    }
  }, [setUser]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        {/* Global animated background */}
        <div className="fixed inset-0 z-[-1] bg-black">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[var(--color-brand-blue)]/10 rounded-full blur-[120px] mix-blend-screen animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-[var(--color-brand-cyan)]/10 rounded-full blur-[150px] mix-blend-screen" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <Navbar />
        
        <main className="flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/auth/callback" element={<LoginCallback />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
