import React, { useState, useEffect } from 'react';
import { Copy, Eye, Code2, Save } from 'lucide-react';

interface EditorProps {
  initialHtml: string;
  onSave: (html: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ initialHtml, onSave }) => {
  const [code, setCode] = useState(initialHtml);
  const [showPreview, setShowPreview] = useState(true);

  // Sync internal state if prop changes (e.g. switching projects)
  useEffect(() => {
    setCode(initialHtml);
  }, [initialHtml]);

  // Auto-save debounce could be here, but for now we rely on manual save or blur
  // We'll expose a 'save' effect or just trigger onSave on change with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (code !== initialHtml) {
        onSave(code);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [code, onSave, initialHtml]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    // Could show toast here
  };

  return (
    <div className="flex flex-col h-full bg-slate-900">
      <div className="flex items-center justify-between p-2 bg-slate-850 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setShowPreview(!showPreview)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors ${showPreview ? 'bg-brand-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
          >
            {showPreview ? <><Eye size={16}/> Preview & Code</> : <><Code2 size={16}/> Code Only</>}
          </button>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-1.5 rounded text-sm bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white transition-colors"
          >
            <Copy size={16} />
            <span className="hidden sm:inline">Copy HTML</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Code Input */}
        <div className={`flex-1 flex flex-col min-h-[50%] md:min-h-full border-r border-slate-800 relative group ${showPreview ? 'md:w-1/2' : 'w-full'}`}>
            <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-full bg-slate-950 text-slate-300 font-mono text-sm p-4 resize-none focus:outline-none focus:ring-1 focus:ring-slate-700"
                spellCheck={false}
                placeholder="<html>...</html>"
            />
            <div className="absolute bottom-4 right-4 text-xs text-slate-500 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                Editing HTML
            </div>
        </div>

        {/* Live Preview */}
        {showPreview && (
          <div className="flex-1 bg-white min-h-[50%] md:min-h-full flex flex-col border-t md:border-t-0 md:border-l border-slate-800">
            <div className="bg-slate-200 text-slate-600 text-xs px-2 py-1 flex justify-between items-center border-b border-slate-300">
                <span>Live Preview</span>
                <div className="flex space-x-1">
                    <div className="w-2 h-2 rounded-full bg-red-400"></div>
                    <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                    <div className="w-2 h-2 rounded-full bg-green-400"></div>
                </div>
            </div>
            <iframe 
                title="preview"
                srcDoc={code}
                className="w-full h-full bg-white"
                sandbox="allow-scripts"
            />
          </div>
        )}
      </div>
    </div>
  );
};