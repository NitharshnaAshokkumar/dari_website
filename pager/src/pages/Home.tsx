import { useEffect, useState } from 'react';
import { Hero } from '../components/Hero';
import { AgentGrid } from '../components/AgentGrid';
import type { Agent } from '../components/AgentCard';

export const Home = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8787/agents');
        const data = await res.json();
        setAgents(data);
      } catch (err) {
        console.error('Failed to fetch agents:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAgents();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Hero />
      <div className="flex-1 w-full flex flex-col items-center">
        <h2 className="text-3xl font-bold mb-2 text-white">Explore Agents</h2>
        <div className="w-24 h-1 bg-gradient-to-r from-[var(--color-brand-cyan)] to-[var(--color-brand-blue)] rounded-full mb-8"></div>
        <AgentGrid agents={agents} loading={loading} />
      </div>
    </div>
  );
};
