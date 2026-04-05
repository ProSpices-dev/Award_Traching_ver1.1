import React, { useState } from 'react';
import {
  Trophy,
  Clock,
  RefreshCw,
  Github,
  ExternalLink,
  ChevronRight,
  DollarSign,
  Layers,
  FileText,
  Video,
  Activity,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AwardTable = ({ loading, awards, filteredAwards }) => {
  const [selectedAward, setSelectedAward] = useState(null);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value || 0);
  };

  return (
    <div className="relative overflow-x-auto min-h-[400px]">
      <table className="w-full text-left">
        <thead>
          <tr className="text-slate-500 text-xs border-b border-white/5 uppercase tracking-widest font-bold">
            <th className="px-8 py-5 text-slate-400">Award Name</th>
            <th className="px-8 py-5 text-slate-400">Status</th>
            <th className="px-8 py-5 text-slate-400">Category</th>
            <th className="px-8 py-5 text-slate-400 font-mono">Budget</th>
            <th className="px-8 py-5 text-slate-400">Deadline</th>
            <th className="px-8 py-5 text-right text-slate-400">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          <AnimatePresence mode="popLayout">
            {loading && awards.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-8 py-20 text-center text-slate-500">
                  <div className="relative w-16 h-16 mx-auto mb-4">
                    <RefreshCw className="w-16 h-16 animate-spin opacity-20 text-blue-400" />
                    <Trophy className="absolute inset-0 w-8 h-8 m-auto text-blue-500/50" />
                  </div>
                  <p className="text-lg font-medium text-slate-300">Fetching award intelligence...</p>
                </td>
              </tr>
            ) : filteredAwards.map((award) => (
              <motion.tr
                key={award.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="hover:bg-white/5 transition-colors group cursor-pointer"
                onClick={() => setSelectedAward(award)}
              >
                <td className="px-8 py-5">
                  <div className="flex flex-col">
                    <div className="font-semibold text-slate-200 group-hover:text-blue-400 transition-colors">
                      {award.title}
                    </div>
                    {award.github_issue && (
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-1 uppercase tracking-tighter">
                        <Github className="w-2.5 h-2.5" />
                        {award.github_issue}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className={`status-badge status-${award.status?.toLowerCase().replace(/[^a-z]/g, '') || 'unknown'}`}>
                    {award.status}
                  </span>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2 text-slate-400 text-sm italic">
                    <Layers className="w-3.5 h-3.5 opacity-40" />
                    {award.category || 'TBD'}
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="text-slate-300 font-medium">
                    {award.budget > 0 ? formatCurrency(award.budget) : 'FREE'}
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2 text-slate-300 text-sm">
                    {award.deadline ? (
                      <>
                        <Clock className="w-3.5 h-3.5 text-blue-500/50" />
                        {new Date(award.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </>
                    ) : (
                      <span className="text-slate-600 italic opacity-40 italic">--</span>
                    )}
                  </div>
                </td>
                <td className="px-8 py-5 text-right">
                  <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-blue-400 transition-all opacity-0 group-hover:opacity-100">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>

      {/* Details Side Panel - V2 Feature */}
      <AnimatePresence>
        {selectedAward && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedAward(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-[500px] bg-slate-900 border-l border-white/10 shadow-2xl z-[101] p-8 overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-start mb-8">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`status-badge status-${selectedAward.status?.toLowerCase().replace(/[^a-z]/g, '') || 'unknown'} text-[10px]`}>
                      {selectedAward.status}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-white pr-8 leading-tight">{selectedAward.title}</h2>
                </div>
                <button 
                  onClick={() => setSelectedAward(null)} 
                  className="bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white p-2 rounded-full transition-colors"
                >
                  ✕
                </button>
              </div>
              
              <div className="flex-1 space-y-8 overflow-y-auto custom-scrollbar pr-2 pb-32">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1 flex items-center gap-2">
                      <Activity className="w-3 h-3 text-blue-500" /> Competitor Activity
                    </p>
                    <p className="text-slate-200 text-sm leading-relaxed">
                      {selectedAward.competitorActivity || "Scanning competitor nomination history..."}
                    </p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1 flex items-center gap-2">
                      <History className="w-3 h-3 text-purple-500" /> Historical Context
                    </p>
                    <p className="text-slate-200 text-sm leading-relaxed">
                      {selectedAward.history || "Reviewing past category winners and trends..."}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-500" /> Client Intelligence Sheet
                    </h3>
                  </div>
                  <div className="bg-slate-950/80 p-5 rounded-xl border border-white/5 text-slate-300 text-sm leading-relaxed min-h-[150px] font-light">
                    {selectedAward.factSheet ? (
                      <div className="whitespace-pre-wrap">{selectedAward.factSheet}</div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full py-10 opacity-40">
                         <RefreshCw className="w-8 h-8 animate-spin mb-3 text-slate-600" />
                         <p>Preparing deep intelligence report...</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Video className="w-4 h-4 text-red-500" /> Related Media & Evidence
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedAward.relatedLinks ? (
                       <a 
                        href={selectedAward.relatedLinks} 
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-blue-500/10 hover:bg-blue-500/20 px-3 py-2 rounded-lg border border-blue-500/20 text-blue-400 text-xs cursor-pointer transition-colors flex items-center gap-2"
                       >
                        <ExternalLink className="w-3 h-3" /> External Reference
                       </a>
                    ) : (
                      <p className="text-slate-600 text-xs italic">No media links matched currently.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-slate-900 via-slate-900 to-transparent pt-12">
                <div className="flex gap-4">
                  <button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20">
                    <RefreshCw className="w-4 h-4" /> Trigger Intelligence Scan
                  </button>
                  <button 
                    onClick={() => setSelectedAward(null)}
                    className="px-6 bg-white/5 hover:bg-white/10 text-slate-300 py-3.5 rounded-xl font-medium transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AwardTable;