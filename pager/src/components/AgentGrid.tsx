import { AgentCard } from './AgentCard';
import type { Agent } from './AgentCard';

export const AgentGrid = ({ agents, loading }: { agents: Agent[], loading: boolean }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="w-12 h-12 border-4 border-[var(--color-brand-cyan)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (agents.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500">
        <p className="text-xl">No agents uploaded yet.</p>
        <p>Be the first to share your intelligence!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-6 md:px-12 py-12 max-w-7xl mx-auto w-full">
      {agents.map(agent => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  );
};
