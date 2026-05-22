import { useEffect, useState } from 'react';
import { AgentGrid } from '../components/AgentGrid';
import type { Agent } from '../components/AgentCard';
import { useAuthStore } from '../store/useAuthStore';
import { Navigate } from 'react-router-dom';

export const Dashboard = () => {
  const { isAuthenticated, user } = useAuthStore();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8787/agents');
        const data = await res.json();
        // Since it's a dashboard, we might want to filter only user's agents, 
        // but for now let's just display all or we can filter frontend side
        setAgents(data);
      } catch (err) {
        console.error('Failed to fetch agents:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAgents();
  }, []);

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex flex-col min-h-[80vh] py-12 px-6">
      <div className="max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-6 mb-12 bg-white/5 p-8 rounded-2xl border border-yellow-500/10 glassmorphism">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-white">Welcome back, {user?.name}</h1>
            <p className="text-gray-400 text-lg">Manage your agents and explore new intelligence.</p>
          </div>
        </div>

        <h2 className="text-3xl font-bold mb-2 text-white">Dashboard Agents</h2>
        <div className="w-24 h-1 bg-gradient-to-r from-[var(--color-brand-cyan)] to-[var(--color-brand-blue)] rounded-full mb-8"></div>
        <AgentGrid agents={agents} loading={loading} />
      </div>
    </div>
  );
};
