import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Upload, Trash2, FileText, Loader2, LogOut } from 'lucide-react';

interface Document {
  _id: string;
  filename: string;
  originalName: string;
  status: string;
  chunkCount: number;
  createdAt: string;
}

export default function Dashboard() {
  const { token, logout } = useContext(AuthContext);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploading, setUploading] = useState(false);

  const fetchDocs = async () => {
    try {
      const res = await fetch('http://localhost:5000/admin/documents', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setDocuments(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDocs();
    const interval = setInterval(fetchDocs, 10000);
    return () => clearInterval(interval);
  }, [token]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      await fetch('http://localhost:5000/admin/documents/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      fetchDocs();
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await fetch(`http://localhost:5000/admin/documents/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchDocs();
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'completed': return <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">Ready</span>;
      case 'processing': return <span className="px-3 py-1 bg-blue-500/20 text-blue-400 flex items-center gap-1 rounded-full text-xs font-semibold"><Loader2 className="w-3 h-3 animate-spin"/> Processing</span>;
      case 'failed': return <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-semibold">Failed</span>;
      default: return <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-semibold">Pending Cron</span>;
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
        <header className="flex justify-between items-center glass-dark p-6 rounded-2xl">
          <div className="flex items-center gap-4">
            <button onClick={logout} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors text-slate-300" title="Logout">
              <LogOut className="w-5 h-5" />
            </button>
            <h1 className="text-3xl font-bold text-white tracking-wide">Admin Dashboard</h1>
          </div>
          <div className="relative group cursor-pointer inline-block">
            <input 
              type="file" 
              accept="application/pdf"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              onChange={handleFileUpload}
              disabled={uploading}
            />
            <div className={`flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-6 py-3 rounded-lg text-white font-semibold transition-all shadow-lg shadow-indigo-500/30 ${uploading ? 'opacity-50' : ''}`}>
              {uploading ? <Loader2 className="w-5 h-5 animate-spin"/> : <Upload className="w-5 h-5"/>}
              {uploading ? 'Uploading...' : 'Upload PDF'}
            </div>
          </div>
        </header>

        <main className="glass-dark rounded-2xl overflow-hidden p-6 border border-white/5">
          <h2 className="text-xl text-slate-200 font-semibold mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" /> Document Library
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-slate-400 border-b border-slate-700/50">
                  <th className="py-4 px-4 font-medium">Filename</th>
                  <th className="py-4 px-4 font-medium">Upload Date</th>
                  <th className="py-4 px-4 font-medium">Status</th>
                  <th className="py-4 px-4 font-medium">Chunks Indexed</th>
                  <th className="py-4 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc._id} className="border-b border-slate-800/50 hover:bg-white/5 transition-colors">
                    <td className="py-4 px-4 text-slate-200 font-medium">{doc.originalName}</td>
                    <td className="py-4 px-4 text-slate-400 text-sm whitespace-nowrap">{new Date(doc.createdAt).toLocaleString()}</td>
                    <td className="py-4 px-4">{getStatusBadge(doc.status)}</td>
                    <td className="py-4 px-4 text-slate-300">{doc.chunkCount || 0}</td>
                    <td className="py-4 px-4 text-right">
                      <button onClick={() => handleDelete(doc._id)} className="p-2 text-slate-500 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {documents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500 text-lg">No documents found. Upload a PDF securely to get started.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
