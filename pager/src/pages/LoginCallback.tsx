import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Loader2 } from 'lucide-react';

export const LoginCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const setUser = useAuthStore(state => state.setUser);

  useEffect(() => {
    const handleLogin = async () => {
      if (token) {
        // We set cookie via backend, but we also got token in URL, set it to document cookie just in case
        document.cookie = `auth_token=${token}; path=/;`;
        try {
          const res = await fetch('http://127.0.0.1:8787/auth/me', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
            navigate('/dashboard');
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }
      navigate('/');
    };
    
    handleLogin();
  }, [token, navigate, setUser]);

  return (
    <div className="flex-1 flex items-center justify-center min-h-[80vh]">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-12 h-12 text-[var(--color-brand-cyan)] animate-spin" />
        <h2 className="text-2xl font-bold animate-pulse text-glow">Authenticating...</h2>
      </div>
    </div>
  );
};
