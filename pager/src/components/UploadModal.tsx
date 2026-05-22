import React, { useState, useRef } from 'react';
import { X, UploadCloud, FileJson, Loader2 } from 'lucide-react';

export const UploadModal = ({ onClose }: { onClose: () => void }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !image || !file) return;

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('agent_name', name);
    formData.append('description', description);
    formData.append('image', image);
    formData.append('file', file);

    try {
      const res = await fetch('http://127.0.0.1:8787/agents/upload', {
        method: 'POST',
        body: formData,
        // credentials: 'omit' - In a real scenario we'd use included cookies or bearer token
        headers: {
          'Authorization': `Bearer ${document.cookie.replace(/(?:(?:^|.*;\s*)auth_token\s*\=\s*([^;]*).*$)|^.*$/, "$1")}`
        }
      });
      if (res.ok) {
        window.location.reload(); // Quick refresh to show new agent
      } else {
        alert('Upload failed');
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[var(--color-bg-dark)] border border-yellow-500/20 rounded-2xl w-full max-w-lg shadow-[0_0_40px_rgba(234,179,8,0.2)] relative overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <UploadCloud className="w-6 h-6 text-[var(--color-brand-cyan)]" />
            Upload Agent
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Agent Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[var(--color-brand-cyan)] transition-colors"
              placeholder="e.g. Nexus Code Assistant"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
            <textarea 
              required
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[var(--color-brand-cyan)] transition-colors min-h-[100px] resize-none"
              placeholder="What does this agent do?"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div 
              className="border-2 border-dashed border-white/20 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[var(--color-brand-cyan)] hover:bg-[var(--color-brand-cyan)]/5 transition-all text-center h-32"
              onClick={() => imageInputRef.current?.click()}
            >
              <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={e => setImage(e.target.files?.[0] || null)} />
              {image ? (
                <span className="text-sm text-[var(--color-brand-cyan)] font-medium truncate w-full">{image.name}</span>
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-gray-400" />
                  <span className="text-xs text-gray-400">Upload Image</span>
                </>
              )}
            </div>

            <div 
              className="border-2 border-dashed border-white/20 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[var(--color-brand-cyan)] hover:bg-[var(--color-brand-cyan)]/5 transition-all text-center h-32"
              onClick={() => fileInputRef.current?.click()}
            >
              <input type="file" ref={fileInputRef} className="hidden" accept=".zip" onChange={e => setFile(e.target.files?.[0] || null)} />
              {file ? (
                <span className="text-sm text-[var(--color-brand-cyan)] font-medium truncate w-full">{file.name}</span>
              ) : (
                <>
                  <FileJson className="w-8 h-8 text-gray-400" />
                  <span className="text-xs text-gray-400">Upload Agent File (.zip)</span>
                </>
              )}
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-5 py-2 rounded-lg text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSubmitting || !name || !image || !file}
              className="bg-[var(--color-brand-cyan)] text-black font-semibold px-6 py-2 rounded-lg hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Upload Agent'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
