

export const Hero = () => {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center animate-fade-in relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[var(--color-brand-cyan)]/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
      
      <div className="animate-float mb-8">
        <img src="/logo.png" alt="Dari AI Logo" className="w-48 h-48 md:w-64 md:h-64 rounded-xl object-contain shadow-[0_0_35px_rgba(234,179,8,0.5)]" />
      </div>
      
      <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight bg-gradient-to-r from-white via-[var(--color-brand-cyan)] to-[var(--color-brand-blue)] text-transparent bg-clip-text text-glow">
        Dari AI
      </h1>
      
      <p className="text-xl md:text-3xl font-light text-yellow-100/70 tracking-widest mt-2">
        <span className="text-[var(--color-brand-cyan)] font-medium drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">D</span>reams{' '}
        <span className="text-[var(--color-brand-cyan)] font-medium drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">A</span>re{' '}
        <span className="text-[var(--color-brand-cyan)] font-medium drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">R</span>eal{' '}
        <span className="text-[var(--color-brand-cyan)] font-medium drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">I</span>ntelligence
      </p>
    </div>
  );
};
