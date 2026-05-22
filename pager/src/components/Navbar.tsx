import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { LogOut, Upload } from 'lucide-react';
import { UploadModal } from './UploadModal';

export const Navbar = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLogin = () => {
    window.location.href = 'http://127.0.0.1:8787/auth/google';
  };

  const handleLogout = async () => {
    // Clear cookies logic typically happens backend or we just reset state
    await fetch('http://127.0.0.1:8787/auth/logout', { method: 'POST', credentials: 'omit' });
    useAuthStore.getState().logout();
  };

  return (
    <>
      <nav className="glassmorphism sticky top-0 z-50 px-6 py-4 flex justify-between items-center transition-all">
        <Link to="/" className="flex items-center gap-3 group">
          <img src="/logo.png" alt="Dari AI Logo" className="w-10 h-10 rounded-full object-cover group-hover:shadow-[0_0_20px_rgba(234,179,8,0.6)] transition-all" />
          <span className="text-2xl font-bold tracking-wider text-glow">Dari AI</span>
        </Link>
        
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-[var(--color-brand-cyan)] text-black px-4 py-2 rounded-full font-semibold hover:bg-white transition-colors"
              >
                <Upload className="w-4 h-4" />
                Upload Agent
              </button>
              <div className="flex items-center gap-3 ml-4 border-l border-white/20 pl-4">
                <span className="font-medium">{user?.name}</span>
                <button onClick={handleLogout} className="text-gray-400 hover:text-white transition-colors ml-2">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex gap-4">
              <button onClick={handleLogin} className="text-white hover:text-[var(--color-brand-cyan)] transition-colors px-4 py-2 font-medium">
                Log In
              </button>
              <button onClick={handleLogin} className="bg-[var(--color-brand-blue)] text-white px-6 py-2 rounded-full font-semibold hover:bg-[var(--color-brand-cyan)] hover:text-black transition-all shadow-[0_0_15px_rgba(153,27,27,0.6)] hover:shadow-[0_0_20px_rgba(234,179,8,0.8)]">
                Sign In
              </button>
            </div>
          )}
        </div>
      </nav>
      {isModalOpen && <UploadModal onClose={() => setIsModalOpen(false)} />}
    </>
  );
};
