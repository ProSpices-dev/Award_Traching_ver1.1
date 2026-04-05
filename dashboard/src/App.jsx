import React, { useState } from 'react';
import { 
  Trophy, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Github, 
  Search,
  LayoutDashboard,
  Cpu,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from './components/GlassCard';
import AwardTable from './components/AwardTable';
import { useAwards } from './hooks/useAwards';
import heroImg from './assets/hero.png';
import reactLogo from './assets/react.svg';
import viteLogo from './assets/vite.svg';

const App = () => {
  const { awards, loading, error, refresh, syncGitHub } = useAwards();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'automation'

  const stats = [
    { 
      label: 'Total Awards', 
      value: awards.length, 
      icon: Trophy, 
      color: 'text-blue-400', 
      bg: 'bg-blue-500/10' 
    },
    { 
      label: 'Submitted', 
      value: awards.filter(a => a.status?.toLowerCase().includes('submit')).length, 
      icon: Clock, 
      color: 'text-cyan-400', 
      bg: 'bg-cyan-500/10' 
    },
    { 
      label: 'Approved', 
      value: awards.filter(a => a.status?.toLowerCase().includes('approve')).length, 
      icon: CheckCircle2, 
      color: 'text-green-400', 
      bg: 'bg-green-500/10' 
    },
    { 
      label: 'Urgent', 
      value: awards.filter(a => a.status?.toLowerCase().includes('urgent')).length, 
      icon: AlertCircle, 
      color: 'text-rose-400', 
      bg: 'bg-rose-500/10' 
    },
  ];

  const filteredAwards = awards.filter(award => 
    award.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    award.github_issue?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 mb-12 bg-slate-900/50 p-1.5 rounded-2xl border border-white/5 w-fit">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </button>
        <button 
          onClick={() => setActiveTab('automation')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all ${activeTab === 'automation' ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
        >
          <Cpu className="w-4 h-4" />
          Automation Designer
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'dashboard' ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Hero Section */}
            <motion.section 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8 bg-gradient-to-br from-blue-600/10 to-violet-600/10 p-8 rounded-3xl border border-white/5"
            >
              <div className="flex-1 space-y-4 text-center md:text-left">
                <h1 className="text-5xl font-bold tracking-tight">
                  Best-in-Class <span className="text-gradient">Award Tracking</span>
                </h1>
                <p className="text-slate-400 text-lg max-w-xl">
                  Streamline your PR award submission workflow with our automated tracking and synchronization engine. 
                  Now powered by React and Vite for lightning-fast performance.
                </p>
                <div className="flex items-center justify-center md:justify-start gap-4 pt-4">
                  <button 
                    onClick={syncGitHub}
                    disabled={loading}
                    className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl font-semibold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Github className="w-5 h-5" />
                    <span>Sync GitHub Issues</span>
                  </button>
                  <button 
                    onClick={refresh}
                    className="p-3 rounded-xl glass-card hover:bg-slate-800 transition-all"
                  >
                    <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              <div className="relative group perspective-1000">
                <motion.div
                  animate={{ 
                    y: [0, -10, 0],
                    rotateZ: [0, 2, 0]
                  }}
                  transition={{ 
                    duration: 5, 
                    repeat: Infinity,
                    ease: "easeInOut" 
                  }}
                  className="relative z-10"
                >
                  <img src={heroImg} className="w-48 h-auto drop-shadow-2xl" alt="Awards Hero" />
                  
                  {/* Tech Badges */}
                  <motion.img 
                    src={reactLogo} 
                    className="absolute -top-4 -right-4 w-10 h-10 bg-slate-900 p-2 rounded-lg border border-white/10 shadow-xl"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    alt="React" 
                  />
                  <motion.img 
                    src={viteLogo} 
                    className="absolute -bottom-4 -left-4 w-10 h-10 bg-slate-900 p-2 rounded-lg border border-white/10 shadow-xl"
                    whileHover={{ scale: 1.2 }}
                    alt="Vite" 
                  />
                </motion.div>
                <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full -z-10 group-hover:bg-blue-500/30 transition-all duration-500"></div>
              </div>
            </motion.section>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <GlassCard className="flex items-center gap-4 hover:translate-y-[-4px]">
                    <div className={`p-3 rounded-xl ${stat.bg}`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            {/* Main Content Area */}
            <GlassCard className="p-0 overflow-hidden shadow-2xl border-white/10">
              <div className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/2">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    Awards Database
                    <span className="text-xs font-medium px-2 py-1 bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">
                      {filteredAwards.length} TRACKING
                    </span>
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">Manage and monitor all your award submissions in one place.</p>
                </div>
                
                <div className="relative group w-full md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Filter by title or issue #..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 pr-4 py-3 bg-slate-900/80 border border-white/10 rounded-xl outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all w-full text-sm"
                  />
                </div>
              </div>

              <AwardTable 
                loading={loading} 
                awards={awards} 
                filteredAwards={filteredAwards} 
              />
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="automation"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="h-[80vh] w-full"
          >
            <GlassCard className="h-full p-0 overflow-hidden shadow-2xl border-violet-500/20">
              <div className="absolute inset-0 flex items-center justify-center -z-10">
                <RefreshCw className="w-12 h-12 animate-spin text-violet-500/20" />
              </div>
              <iframe 
                src="http://localhost:5678" 
                className="w-full h-full border-none rounded-2xl bg-white"
                title="n8n-automation-designer"
              />
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {error && activeTab === 'dashboard' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-8 p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-4 text-rose-400 shadow-xl shadow-rose-900/10"
        >
          <AlertCircle className="w-6 h-6 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-1">Connection Error</h3>
            <p className="opacity-90 leading-relaxed">
              Unable to communicate with the MCP server. Please ensure the server is running on port 3001 and that the Docker containers are active.
            </p>
          </div>
          <button onClick={refresh} className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 rounded-xl text-sm font-bold transition-all">
            Retry Connection
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default App;
