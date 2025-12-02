import React, { useRef } from 'react';
import { Flame, Megaphone, Upload, Trash2, FileText, Download } from 'lucide-react';
import { Project, ProjectFile } from '../types';

interface AssetsManagerProps {
  project: Project;
  onUpload: (file: File, type: 'firebase' | 'admob') => void;
  onDelete: (fileId: string) => void;
}

export const AssetsManager: React.FC<AssetsManagerProps> = ({ project, onUpload, onDelete }) => {
  const firebaseInputRef = useRef<HTMLInputElement>(null);
  const admobInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'firebase' | 'admob') => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files[0], type);
      // Reset input
      e.target.value = '';
    }
  };

  const firebaseFiles = project.files.filter(f => f.type === 'firebase');
  const admobFiles = project.files.filter(f => f.type === 'admob');

  return (
    <div className="flex-1 bg-slate-900 p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Secure Assets Management</h2>
            <p className="text-slate-400">Manage your project's sensitive SDKs and configuration files securely.</p>
        </div>

        {/* Firebase Section */}
        <div className="bg-slate-850 rounded-xl border border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <Flame className="text-orange-500" size={28} />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Firebase SDK</h3>
                    <p className="text-sm text-slate-400">google-services.json, configuration files</p>
                </div>
            </div>
            <button 
                onClick={() => firebaseInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg transition-colors text-sm font-medium"
            >
                <Upload size={16} /> Upload
            </button>
            <input 
                type="file" 
                ref={firebaseInputRef} 
                onChange={(e) => handleFileChange(e, 'firebase')}
                className="hidden" 
            />
          </div>
          <div className="p-4 bg-slate-900/50 min-h-[100px]">
            {firebaseFiles.length === 0 ? (
                <div className="text-center py-8 text-slate-600 text-sm">
                    No Firebase files uploaded yet.
                </div>
            ) : (
                <div className="space-y-2">
                    {firebaseFiles.map(file => (
                        <FileItem key={file.id} file={file} onDelete={onDelete} />
                    ))}
                </div>
            )}
          </div>
        </div>

        {/* AdMob Section */}
        <div className="bg-slate-850 rounded-xl border border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center">
                    <Megaphone className="text-red-500" size={28} />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">AdMob Files</h3>
                    <p className="text-sm text-slate-400">Ads SDKs, txt files, configs</p>
                </div>
            </div>
            <button 
                onClick={() => admobInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors text-sm font-medium"
            >
                <Upload size={16} /> Upload
            </button>
            <input 
                type="file" 
                ref={admobInputRef} 
                onChange={(e) => handleFileChange(e, 'admob')}
                className="hidden" 
            />
          </div>
          <div className="p-4 bg-slate-900/50 min-h-[100px]">
            {admobFiles.length === 0 ? (
                <div className="text-center py-8 text-slate-600 text-sm">
                    No AdMob files uploaded yet.
                </div>
            ) : (
                <div className="space-y-2">
                    {admobFiles.map(file => (
                        <FileItem key={file.id} file={file} onDelete={onDelete} />
                    ))}
                </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

const FileItem: React.FC<{ file: ProjectFile, onDelete: (id: string) => void }> = ({ file, onDelete }) => {
    return (
        <div className="flex items-center justify-between p-3 rounded bg-slate-800 border border-slate-700/50 hover:border-slate-600 transition-colors">
            <div className="flex items-center gap-3">
                <FileText size={18} className="text-slate-400" />
                <div className="flex flex-col">
                    <span className="text-sm font-medium text-slate-200">{file.name}</span>
                    <span className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
            </div>
            <button 
                onClick={() => onDelete(file.id)}
                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
                title="Delete File"
            >
                <Trash2 size={16} />
            </button>
        </div>
    )
}