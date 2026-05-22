import { Calendar, Download } from 'lucide-react';

export interface Agent {
  id: string;
  agent_name: string;
  description: string;
  image_url: string;
  file_url: string;
  created_at: string;
}

export const AgentCard = ({ agent }: { agent: Agent }) => {
  const baseUrl = 'http://127.0.0.1:8787'; // Worker URL
  
  return (
    <div className="glassmorphism rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-2 group flex flex-col h-full">
      <div className="h-48 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
        <img 
          src={`${baseUrl}${agent.image_url}`} 
          alt={agent.agent_name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${agent.agent_name}&size=400&background=141414&color=eab308`;
          }}
        />
        <h3 className="absolute bottom-4 left-4 z-20 text-2xl font-bold text-white text-glow">
          {agent.agent_name}
        </h3>
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <p className="text-gray-300 line-clamp-3 mb-4 flex-1">
          {agent.description}
        </p>
        <div className="flex justify-between items-center text-sm text-gray-500 border-t border-white/10 pt-4 mt-auto">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{new Date(agent.created_at).toLocaleDateString()}</span>
          </div>
          <a 
            href={`${baseUrl}${agent.file_url}`} 
            download
            className="flex items-center gap-1 text-[var(--color-brand-cyan)] hover:text-white transition-colors"
            title="Download Agent File"
          >
            <Download className="w-5 h-5" />
          </a>
        </div>
      </div>
    </div>
  );
};
