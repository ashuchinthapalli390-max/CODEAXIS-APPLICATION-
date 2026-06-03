/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  Search, Filter, ArrowUpDown, Download, Trash2, 
  ChevronRight, RefreshCw, AlertTriangle, CheckSquare, 
  Square, Copy, Check, FileText, Sparkles, LogOut, ArrowLeft, ArrowUpRight
} from 'lucide-react';
import { Application, DashboardStats } from '../../types';
import { generateAdminApplicationsPDF, generateAdminSingleDetailedPDF } from '../../lib/pdf-generator';

interface AdminDashboardProps {
  onLogout: () => void;
  onGoToApply: () => void;
}

export default function AdminDashboard({ onLogout, onGoToApply }: AdminDashboardProps) {
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    autoSelected: 0,
    strongShortlist: 0,
    pendingReview: 0,
    lowPriorityReview: 0,
    rejected: 0,
    duplicates: 0
  });

  // Query state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest_first');

  // Interactive selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeApplication, setActiveApplication] = useState<Application | null>(null);

  // Note/Status update states
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Fetch applications list
  const fetchApplications = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        search,
        status: statusFilter,
        sort: sortBy
      }).toString();

      const res = await fetch(`/api/applications/list?${qs}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setApplications(data.applications || []);
        if (data.stats) {
          setStats(data.stats);
        }
      }
    } catch (err) {
      console.error('Failed to load apps:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchApplications();
  };

  // Status updating trigger
  const handleUpdateStatusAndNotes = async (id: string, newStatus: string, notes: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch('/api/applications/update-status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          manual_status: newStatus,
          admin_notes: notes
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Update local list
        setApplications(prev => prev.map(a => a.id === id ? data.application : a));
        setStats(data.stats);
        if (activeApplication?.id === id) {
          setActiveApplication(data.application);
        }
      }
    } catch (err) {
      console.error('Update failed:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Bulk deletion
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you absolutely sure you want to delete ${selectedIds.length} candidate record(s) forever?`)) return;

    try {
      const res = await fetch('/api/applications/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setApplications(prev => prev.filter(app => !selectedIds.includes(app.id)));
        setStats(data.stats);
        setSelectedIds([]);
        if (activeApplication && selectedIds.includes(activeApplication.id)) {
          setActiveApplication(null);
        }
        alert('Credentials and data purged.');
      }
    } catch (err) {
      console.error('Purge error:', err);
    }
  };

  // Select all helper
  const toggleSelectAll = () => {
    if (selectedIds.length === applications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(applications.map(app => app.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(x => x !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  // Export CSV helper
  const handleExportCSV = () => {
    const qs = new URLSearchParams({
      search,
      status: statusFilter,
      sort: sortBy
    }).toString();
    window.open(`/api/applications/export?${qs}`, '_blank');
  };

  // Export JSON helper
  const handleExportJSON = () => {
    const listToExport = selectedIds.length > 0 
      ? applications.filter(a => selectedIds.includes(a.id)) 
      : applications;
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(listToExport, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `codeaxis-applications-export-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export PDF helper
  const handleExportPDF = (mode: 'all' | 'selected') => {
    const listToExport = mode === 'selected' 
      ? applications.filter(a => selectedIds.includes(a.id)) 
      : applications;
    
    if (listToExport.length === 0) {
      alert('No applications selected to export.');
      return;
    }
    generateAdminApplicationsPDF(listToExport, stats, mode === 'selected' ? 'Selected Submissions' : 'All Submissions');
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(label);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  const openAppDetails = (app: Application) => {
    setActiveApplication(app);
    setEditNotes(app.admin_notes || '');
    setEditStatus(app.manual_status);
  };

  return (
    <div className="min-h-screen bg-[#030308] text-gray-200 p-4 sm:p-6 md:p-8 font-sans">
      
      {/* Top Banner Control bar */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2 py-0.5 text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 font-mono rounded tracking-widest uppercase">Admin Mode</span>
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-lg shadow-green-500/50 animate-ping"></div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-sans text-white tracking-tight flex items-center gap-2">
            Codexa Matrix Control <Sparkles className="w-5 h-5 text-blue-500 neon-text-blue" />
          </h1>
          <p className="text-xs text-gray-400 mt-1">Screen internship checkpoints, review candidate mindsets, and override selection modules.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={onGoToApply}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 text-xs transition-all font-semibold font-mono cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Apply Interface
          </button>
          
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-red-950/20 border border-red-500/30 text-red-400 hover:bg-red-500/25 text-xs transition-all font-semibold font-mono cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Terminate Auth
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Statistics Widgets */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between border-t border-t-blue-500">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Total Apps</span>
            <span className="text-2xl font-bold text-white mt-1.5 font-mono">{stats.total}</span>
          </div>
          
          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between border-t border-t-green-500">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Selected</span>
            <span className="text-2xl font-bold text-green-400 mt-1.5 font-mono">{stats.autoSelected}</span>
          </div>

          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between border-t border-t-emerald-500">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Shortlists</span>
            <span className="text-2xl font-bold text-emerald-400 mt-1.5 font-mono">{stats.strongShortlist}</span>
          </div>

          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between border-t border-t-yellow-500">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Pending Review</span>
            <span className="text-2xl font-bold text-yellow-400 mt-1.5 font-mono">{stats.pendingReview}</span>
          </div>

          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between border-t border-t-orange-500">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Low Priority</span>
            <span className="text-2xl font-bold text-orange-400 mt-1.5 font-mono">{stats.lowPriorityReview}</span>
          </div>

          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between border-t border-t-red-600">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Rejected</span>
            <span className="text-2xl font-bold text-red-500 mt-1.5 font-mono">{stats.rejected}</span>
          </div>

          <div className="glass-panel p-4 rounded-xl flex flex-col justify-between border-t border-t-purple-600">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Duplicates</span>
            <span className="text-2xl font-bold text-purple-400 mt-1.5 font-mono flex items-center gap-1">
              {stats.duplicates} {stats.duplicates > 0 && <AlertTriangle className="w-4 h-4 text-purple-400 animate-pulse" />}
            </span>
          </div>
        </div>

        {/* Filter and Control Bar */}
        <div className="glass-panel p-4 rounded-2xl flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
          
          {/* Query Filter and Searches */}
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            <form onSubmit={handleSearchSubmit} className="flex-1 relative">
              <input 
                type="text"
                placeholder="Search by name, email, college, roll number, discord..."
                className="w-full pl-9 pr-4 py-2 bg-black/40 border border-gray-800 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            </form>

            <button 
              onClick={fetchApplications}
              className="px-4 py-2 bg-blue-900/40 border border-blue-500/30 text-blue-300 hover:bg-blue-500/20 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Scan Records
            </button>
          </div>

          {/* Export and Actions */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Sort Selection */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 whitespace-nowrap"><ArrowUpDown className="w-3.5 h-3.5 inline mr-1" /> Sort</span>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 bg-black/60 border border-gray-800 text-xs text-gray-300 focus:outline-none focus:border-blue-500 rounded-xl"
              >
                <option value="newest_first">Newest Submission</option>
                <option value="oldest_first">Oldest Submission</option>
                <option value="highest_score">Highest Total Score</option>
                <option value="lowest_score">Lowest Total Score</option>
              </select>
            </div>

            {/* CSV Download Trigger */}
            <button 
              onClick={handleExportCSV}
              className="px-4 py-2 bg-emerald-950/30 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
              title="Export filtered records in CSV layout"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>

            {/* JSON Download Trigger */}
            <button 
              onClick={handleExportJSON}
              className="px-4 py-2 bg-amber-950/30 border border-amber-500/30 text-amber-400 hover:bg-amber-500/10 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
              title="Download selected or all application payloads as structured JSON"
            >
              <Download className="w-3.5 h-3.5" /> JSON
            </button>

            {/* PDF All Report Trigger */}
            <button 
              onClick={() => handleExportPDF('all')}
              className="px-4 py-2 bg-cyan-950/30 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
              title="Generate a master administrative PDF screening registry report of all applicants"
            >
              <Download className="w-3.5 h-3.5" /> All PDF
            </button>

            {/* Selected PDF Download Trigger */}
            {selectedIds.length > 0 && (
              <button 
                onClick={() => handleExportPDF('selected')}
                className="px-4 py-2 bg-blue-950/50 border border-blue-500/40 text-blue-300 hover:bg-blue-500/20 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer animate-pulse"
                title="Generate an administrative PDF report of checked applicants only"
              >
                <Download className="w-3.5 h-3.5" /> Selected PDF ({selectedIds.length})
              </button>
            )}

            {/* Bulk deletion Trigger */}
            {selectedIds.length > 0 && (
              <button 
                onClick={handleDeleteSelected}
                className="px-4 py-2 bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Purge ({selectedIds.length})
              </button>
            )}
          </div>
        </div>

        {/* Categories filters */}
        <div className="flex flex-wrap gap-2">
          {['All', 'Selected', 'Strong Shortlist', 'Pending Review', 'Low Priority Review', 'Rejected', 'Duplicates Only'].map((cat) => (
            <button
              key={cat}
              onClick={() => setStatusFilter(cat)}
              className={`px-3 py-1 text-xs font-mono rounded-lg border transition-all cursor-pointer ${
                statusFilter === cat
                  ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                  : 'bg-black/40 border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main Applicants List Panel */}
        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
          {loading ? (
            <div className="p-16 flex flex-col items-center justify-center text-gray-400">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mb-2" />
              <p className="text-xs font-mono">Syncing database node...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="p-16 text-center text-gray-400">
              <Sparkles className="w-8 h-8 mx-auto text-blue-500/40 mb-2" />
              <p className="text-sm font-sans font-semibold">No registration nodes detected</p>
              <p className="text-xs text-gray-500 mt-1">Adjust your filters or submit a new test application from the main journey portal.</p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 bg-black/30 text-gray-400 uppercase font-mono text-[10px] tracking-widest">
                    <th className="px-4 py-3.5 w-10 text-center">
                      <button onClick={toggleSelectAll} className="cursor-pointer text-gray-500 hover:text-white">
                        {selectedIds.length === applications.length ? (
                          <CheckSquare className="w-4 h-4 text-blue-500" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Candidate Details</th>
                    <th className="px-4 py-3.5">Location & College</th>
                    <th className="px-4 py-3.5 text-center">Total Score (100)</th>
                    <th className="px-4 py-3.5">Automated Scan Status</th>
                    <th className="px-4 py-3.5">Staff Status Override</th>
                    <th className="px-4 py-3.5 text-right pr-6">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  {applications.map((app) => {
                    const hasDup = app.duplicate_warning;
                    return (
                      <tr key={app.id} className={`hover:bg-blue-950/10 transition-colors ${hasDup ? 'bg-purple-950/5' : ''}`}>
                        
                        {/* Selected cell check */}
                        <td className="px-4 py-4 text-center">
                          <button onClick={() => toggleSelectRow(app.id)} className="cursor-pointer text-gray-500 hover:text-white inline-block">
                            {selectedIds.includes(app.id) ? (
                              <CheckSquare className="w-4 h-4 text-blue-500" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </td>

                        {/* Details */}
                        <td className="px-4 py-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-white tracking-tight flex items-center gap-1.5">
                              {app.full_name}
                              {hasDup && (
                                <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[9px] px-1.5 py-0.2 rounded font-mono font-bold animate-pulse">DUP</span>
                              )}
                            </span>
                            <span className="text-xs text-gray-400 font-mono mt-0.5">{app.email}</span>
                            <span className="text-[10px] text-gray-500 font-mono">Discord: {app.discord_username || 'Not Provided'} | Phone: {app.phone_number}</span>
                          </div>
                        </td>

                        {/* Location */}
                        <td className="px-4 py-4">
                          <div className="flex flex-col text-xs text-gray-300">
                            <span className="truncate max-w-[180px] font-medium">{app.college_name}</span>
                            <span className="text-gray-400 text-[10px] font-mono capitalize">{app.course} ({app.branch}) | Year: {app.academic_year}</span>
                            <span className="text-[10px] text-gray-500 font-mono">Loc: {app.city_state}</span>
                          </div>
                        </td>

                        {/* Score breakdown indicator */}
                        <td className="px-4 py-4 text-center">
                          <div className="inline-flex flex-col align-middle justify-center">
                            <span className="text-lg font-bold font-mono text-blue-400 neon-text-blue">{app.total_score}</span>
                            <span className="text-[9px] text-gray-500 font-mono tracking-tight">M:{app.mindset_score} | C:{app.coding_awareness_score} | P:{app.profile_completion_score} | W:{app.written_quality_score}</span>
                          </div>
                        </td>

                        {/* Auto Status Badge */}
                        <td className="px-4 py-4">
                          <span className={`px-2 py-0.5 font-mono text-[10px] uppercase font-bold border rounded ${
                            app.auto_status === 'Auto Selected' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                            app.auto_status === 'Strong Shortlist' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                            app.auto_status === 'Pending Review' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                            'bg-orange-500/10 border-orange-500/20 text-orange-400'
                          }`}>
                            {app.auto_status}
                          </span>
                        </td>

                        {/* Manual Status Overrides Badge */}
                        <td className="px-4 py-4">
                          <span className={`px-2.5 py-0.8 font-mono text-[11px] uppercase font-extrabold border-l-2 rounded-r ${
                            app.manual_status === 'Selected' ? 'bg-blue-500/10 border-blue-500 text-blue-400' :
                            app.manual_status === 'Strong Shortlist' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' :
                            app.manual_status === 'Pending Review' ? 'bg-yellow-500/10 border-yellow-500 text-yellow-400' :
                            app.manual_status === 'Rejected' ? 'bg-red-500/10 border-red-500 text-red-500' :
                            'bg-orange-500/10 border-orange-500 text-orange-400'
                          }`}>
                            {app.manual_status === 'Selected' ? 'Selected' : app.manual_status}
                          </span>
                          {app.admin_notes && (
                            <span className="block text-[9px] text-gray-500 font-mono mt-1 italic max-w-[140px] truncate">Note: {app.admin_notes}</span>
                          )}
                        </td>

                        {/* Action buttons */}
                        <td className="px-4 py-4 text-right pr-6 whitespace-nowrap">
                          <button 
                            onClick={() => openAppDetails(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-all shadow cursor-pointer uppercase font-mono tracking-wider"
                          >
                            Review <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* DETAILED APPLICANT REVIEW DRAWER MODAL */}
      {activeApplication && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-end z-50">
          
          <div className="w-full max-w-3xl h-full bg-[#05060b] border-l border-l-gray-800 flex flex-col relative shadow-2xl pl-1 pr-1">
            
            {/* Header control */}
            <div className="p-6 border-b border-gray-800 bg-black/30 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-mono text-blue-500 font-bold uppercase tracking-widest flex items-center gap-1">
                  Candidate screening console <Sparkles className="w-3 h-3 text-blue-500" />
                </p>
                <h3 className="text-xl font-bold font-sans text-white">{activeApplication.full_name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">Applied: {new Date(activeApplication.created_at).toLocaleString()}</p>
              </div>
              <button 
                onClick={() => setActiveApplication(null)}
                className="px-3 py-1.5 bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl text-xs text-white cursor-pointer uppercase font-mono transition-all"
              >
                Close Portal
              </button>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Duplicate danger box */}
              {activeApplication.duplicate_warning && (
                <div className="p-4 bg-purple-500/15 border border-purple-500/25 text-purple-400 text-xs rounded-xl flex items-start gap-2 animate-pulse">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-sm mb-0.5">Duplicate Warning Triggered!</span>
                    This applicant shares matching registry values with another record: <strong>{activeApplication.duplicate_reason}</strong>
                  </div>
                </div>
              )}

              {/* Grid block info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Score panel */}
                <div className="glass-panel p-4 rounded-xl border-l-2 border-l-blue-500">
                  <h4 className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest mb-3">Integrity Score Index</h4>
                  
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-4xl font-black text-white font-mono">{activeApplication.total_score}</span>
                    <span className="text-sm text-gray-400">/ 100 max</span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between border-b border-gray-800/40 pb-1 text-gray-400">
                      <span>Mindset (best matching):</span>
                      <span className="font-mono text-white">{activeApplication.mindset_score} / 45</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-800/40 pb-1 text-gray-400">
                      <span>Coding Awareness Scan:</span>
                      <span className="font-mono text-white">{activeApplication.coding_awareness_score} / 35</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-800/40 pb-1 text-gray-400">
                      <span>Profile Completeness Index:</span>
                      <span className="font-mono text-white">{activeApplication.profile_completion_score} / 10</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Written Answers Quality:</span>
                      <span className="font-mono text-white">{activeApplication.written_quality_score} / 10</span>
                    </div>
                  </div>
                </div>

                {/* Status Overrides controls */}
                <div className="glass-panel p-4 rounded-xl border-l-2 border-l-yellow-500">
                  <h4 className="text-xs font-mono font-bold text-yellow-500 uppercase tracking-widest mb-3">Decision Matrix</h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase font-mono tracking-wider mb-1">Set Review Status</label>
                      <select
                        className="w-full px-3 py-1.5 bg-black border border-gray-800 text-xs text-white focus:outline-none focus:border-yellow-500 rounded-lg"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                      >
                        <option value="Selected">Selected</option>
                        <option value="Strong Shortlist">Strong Shortlist</option>
                        <option value="Pending Review">Pending Review</option>
                        <option value="Low Priority Review">Low Priority Review</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase font-mono tracking-wider mb-1">Write Staff Notes</label>
                      <textarea
                        className="w-full px-3 py-1.5 bg-black border border-gray-800 text-xs text-white placeholder:text-gray-600 focus:outline-none focus:border-yellow-500 rounded-lg h-14 resize-none"
                        placeholder="Add candidate notes here (visible to staff only)..."
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                      />
                    </div>

                    <button
                      onClick={() => handleUpdateStatusAndNotes(activeApplication.id, editStatus, editNotes)}
                      className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-500 text-black text-xs font-mono font-bold rounded-lg uppercase cursor-pointer transition-colors"
                      disabled={updatingId === activeApplication.id}
                    >
                      {updatingId === activeApplication.id ? 'Securing updates...' : 'Commit Status Overrides'}
                    </button>
                  </div>
                </div>

              </div>

              {/* Personal Contact Details banner */}
              <div className="glass-panel p-4 rounded-xl">
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-800 pb-2 flex items-center justify-between">
                  Identity Registry
                  {copyFeedback === 'all' ? (
                    <span className="text-[10px] text-green-400 font-bold lowercase">Copied contact!</span>
                  ) : (
                    <button 
                      onClick={() => copyToClipboard(`Name: ${activeApplication.full_name}\nEmail: ${activeApplication.email}\nPhone: ${activeApplication.phone_number}\nWhatsApp: ${activeApplication.whatsapp_number}\nDiscord: ${activeApplication.discord_username}`, 'all')}
                      className="px-2 py-0.5 bg-gray-900 border border-gray-800 text-[10px] text-gray-400 rounded hover:text-white cursor-pointer"
                    >
                      Copy Contacts
                    </button>
                  )}
                </h4>

                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs font-sans text-gray-300">
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Email Address</span>
                    <span className="font-semibold">{activeApplication.email}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Discord Handle</span>
                    <span className={activeApplication.discord_username ? "font-semibold text-blue-400" : "text-gray-500 italic"}>
                      {activeApplication.discord_username || 'Not Provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Phone number</span>
                    <span className="font-mono">{activeApplication.phone_number}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">WhatsApp Number</span>
                    <span className={activeApplication.whatsapp_number ? "font-mono text-green-400" : "text-gray-500 italic"}>
                      {activeApplication.whatsapp_number || 'Not Provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Date of Birth</span>
                    <span>{activeApplication.date_of_birth}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">City / state</span>
                    <span>{activeApplication.city_state}</span>
                  </div>
                </div>
              </div>

              {/* Academics module registry */}
              <div className="glass-panel p-4 rounded-xl">
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-800 pb-2">Academic Record File</h4>
                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs font-sans text-gray-300">
                  <div className="col-span-2">
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">University / College name</span>
                    <span className="font-semibold text-white">{activeApplication.college_name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Course</span>
                    <span>{activeApplication.course}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Branch specialization</span>
                    <span>{activeApplication.branch}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Year of study</span>
                    <span className="font-semibold">{activeApplication.academic_year}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Active Semester</span>
                    <span className="font-semibold">{activeApplication.semester}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">University Roll Number</span>
                    <span className="font-mono font-bold">{activeApplication.roll_number}</span>
                  </div>
                </div>
              </div>

              {/* Online Developer Presence links */}
              <div className="glass-panel p-4 rounded-xl">
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-800 pb-2">Network Terminals</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider mb-0.5">GitHub Terminal</span>
                    {activeApplication.github_link ? (
                      <a 
                        href={activeApplication.github_link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-blue-400 hover:underline font-mono truncate block hover:text-blue-300 flex items-center gap-1"
                      >
                        github_endpoint <ArrowUpRight className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-gray-600 font-mono italic">Not Provided</span>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider mb-0.5">Custom Portfolio</span>
                    {activeApplication.portfolio_link ? (
                      <a 
                        href={activeApplication.portfolio_link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-blue-400 hover:underline font-mono truncate block hover:text-blue-300 flex items-center gap-1"
                      >
                        portfolio_endpoint <ArrowUpRight className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-gray-600 font-mono italic">Not Provided</span>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider mb-0.5">LinkedIn Profile</span>
                    {activeApplication.linkedin_link ? (
                      <a 
                        href={activeApplication.linkedin_link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-blue-400 hover:underline font-mono truncate block hover:text-blue-300 flex items-center gap-1"
                      >
                        linkedin_endpoint <ArrowUpRight className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-gray-600 font-mono italic">Not Provided</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Learning Readiness modules info */}
              <div className="glass-panel p-4 rounded-xl">
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-800 pb-2">System Readiness Diagnostic</h4>
                <div className="grid grid-cols-2 gap-4 text-xs text-gray-300">
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Assigned coding level</span>
                    <span className="font-semibold">{activeApplication.coding_level}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Personal Device access</span>
                    <span className="font-semibold">{activeApplication.device_status}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Time dedication index</span>
                    <span className="font-semibold">{activeApplication.daily_availability}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider">Commitment to step modules</span>
                    <span className="font-semibold text-green-400">{activeApplication.module_readiness}</span>
                  </div>
                </div>
              </div>

              {/* MINDSET DETAILED SCENARIO ASSESSMENTS */}
              <div className="glass-panel p-4 rounded-xl">
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-800 pb-2">Mindset Check answers</h4>
                
                <div className="space-y-3.5 text-xs">
                  {[
                    { q: 'Q1: After 3 days tasks feel difficult', key: 'q1', best: 'ask for help, understand mistakes, and try again' },
                    { q: 'Q2: Access to AI engines', key: 'q2', best: 'use AI to learn, debug, and improve own work' },
                    { q: 'Q3: Slower task teammate', key: 'q3', best: 'help them if possible and keep team progress smooth' },
                    { q: 'Q4: Finished project task with AI help', key: 'q4', best: 'test it, understand it, and mention if AI helped' },
                    { q: 'Q5: Client deadline is urgent', key: 'q5', best: 'inform the team early and ask for support' },
                    { q: 'Q6: Don’t understand coding concepts', key: 'q6', best: 'search, try, ask doubts, and practice' },
                    { q: 'Q7: Which describes you best', key: 'q7', best: 'I want to learn seriously and build real projects' },
                    { q: 'Q8: Found bug in shared repo', key: 'q8', best: 'report it clearly and try to fix it' },
                    { q: 'Q9: Selected but peer is rejected', key: 'q9', best: 'stay humble and focus on learning' },
                    { q: 'Q10: Handed strict project file access', key: 'q10', best: 'use it only for assigned learning/work' }
                  ].map((item, idx) => {
                    const ans = (activeApplication.mindset_answers as any)[item.key];
                    const isPerfect = ans && ans.toLowerCase().includes(item.best.toLowerCase().slice(0, 10));
                    return (
                      <div key={idx} className="border-b border-gray-900 pb-2.5 last:border-0 last:pb-0">
                        <span className="font-semibold block text-gray-300">{item.q}</span>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1 font-mono text-[10px]">
                          <span className={`px-1.5 py-0.2 rounded font-bold ${isPerfect ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                            {isPerfect ? '+4.5 PTS' : '0 PTS'}
                          </span>
                          <span className="text-gray-400">Response:</span>
                          <span className={isPerfect ? 'text-gray-300' : 'text-orange-400 font-semibold'}>{ans || 'Omit'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* CODING AWARENESS SUMMARY */}
              <div className="glass-panel p-4 rounded-xl">
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-800 pb-2">Coding Awareness scan breakdown</h4>
                <div className="space-y-4 text-xs font-sans text-gray-300">
                  {['python', 'java', 'js_ts', 'webstack', 'vibe_coding', 'ai_prompting', 'github_projects'].map((topicKey) => {
                    const data = (activeApplication.coding_awareness_answers as any)[topicKey];
                    if (!data) return null;
                    return (
                      <div key={topicKey} className="border-b border-gray-900 pb-3 last:border-0 last:pb-0">
                        <div className="flex justify-between items-center bg-black/40 px-2 py-1.5 rounded-lg border border-gray-800/50">
                          <span className="font-semibold uppercase text-xs text-blue-400 font-mono">{topicKey.replace('_', ' ')}</span>
                          <span className="text-[10px] text-gray-400 font-mono">Expertise signal: <strong className="text-white">{data.awareness}</strong></span>
                        </div>
                        
                        {(data.awareness === 'Yes' || data.awareness === 'Little bit') && (
                          <div className="pl-3 mt-2 space-y-1.5 border-l border-blue-500/25">
                            <div>
                              <span className="text-[10px] text-gray-500 block">Q1 Verification Query</span>
                              <span className="italic block text-gray-300">"{data.q1 || 'Skipped'}"</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-gray-500 block">Q2 Verification Query</span>
                              <span className="italic block text-gray-300">"{data.q2 || 'Skipped'}"</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* WRITTEN PARAGRAPHS - THOUGHT PROCESS */}
              <div className="glass-panel p-4 rounded-xl">
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-800 pb-2">Deep Thought Process Essay Files</h4>
                
                <div className="space-y-4 text-xs font-sans">
                  
                  <div>
                    <span className="font-semibold block text-gray-400 mb-1">1. Failed or got stuck story:</span>
                    <div className="p-3 bg-black/50 border border-gray-900 text-gray-300 rounded-lg whitespace-pre-line leading-relaxed italic">
                      "{activeApplication.written_answers.failure_experience_answer}"
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold block text-gray-400 mb-1">2. Why should Codexa trust with tools & APIs:</span>
                    <div className="p-3 bg-black/50 border border-gray-900 text-gray-300 rounded-lg whitespace-pre-line leading-relaxed italic">
                      "{activeApplication.written_answers.trust_with_tools_answer}"
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold block text-gray-400 mb-1">3. Priority level (learning/certificates/earning):</span>
                    <div className="p-3 bg-black/50 border border-gray-900 text-gray-300 rounded-lg whitespace-pre-line leading-relaxed italic">
                      "{activeApplication.written_answers.priority_answer}"
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold block text-gray-400 mb-1">4. Action plan if not selected:</span>
                    <div className="p-3 bg-black/50 border border-gray-900 text-gray-300 rounded-lg whitespace-pre-line leading-relaxed italic">
                      "{activeApplication.written_answers.not_selected_answer}"
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold block text-gray-400 mb-1">5. Code works but you don't understand conflict:</span>
                    <div className="p-3 bg-black/50 border border-gray-900 text-gray-300 rounded-lg whitespace-pre-line leading-relaxed italic">
                      "{activeApplication.written_answers.code_understanding_answer}"
                    </div>
                  </div>

                </div>
              </div>

            </div>

            {/* Sticky footer actions */}
            <div className="p-4 border-t border-gray-800 bg-black/50 flex justify-between items-center">
              <button
                onClick={() => {
                  if (activeApplication) {
                    generateAdminSingleDetailedPDF(activeApplication);
                  }
                }}
                className="px-4 py-2 bg-gradient-to-b from-emerald-600 to-emerald-800 hover:from-emerald-500 hover:to-emerald-750 text-white border-b-2 border-emerald-950 active:translate-y-0.5 text-xs font-bold font-mono tracking-wide rounded-xl shadow cursor-pointer transition-all flex items-center gap-2"
                id="audit-single-pdf-btn"
              >
                <Download className="w-3.5 h-3.5" /> Download Dossier PDF
              </button>
              
              <button 
                onClick={() => setActiveApplication(null)}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase font-mono tracking-wide rounded-xl shadow cursor-pointer transition-colors"
                id="drawer-done-btn"
              >
                Screening Completed
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
