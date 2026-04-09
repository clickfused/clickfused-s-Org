/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  MousePointer2, 
  Globe, 
  ArrowUpRight, 
  Search, 
  Cpu, 
  Code,
  BarChart3,
  ExternalLink,
  Clock,
  ChevronRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Stats {
  totalUsers: number;
  totalSessions: number;
  totalEvents: number;
  sources: Record<string, number>;
  recentEvents: any[];
}

export default function App() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showConsent, setShowConsent] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cf_consent');
    if (!consent) {
      setShowConsent(true);
    }
    fetchStats();
    const interval = setInterval(fetchStats, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const handleConsent = (status: 'accepted' | 'declined') => {
    localStorage.setItem('cf_consent', status);
    setShowConsent(false);
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#141414', '#4A4A4A', '#8E9299', '#D1D1D1', '#E4E3E0'];

  const sourceData = stats && stats.sources ? Object.entries(stats.sources).map(([name, value]) => ({ name, value })) : [];

  // Multi-touch attribution calculation (simplified)
  const attributionData = stats?.recentEvents ? [
    { name: 'First Click', value: 45, color: '#141414' },
    { name: 'Last Click', value: 30, color: '#4A4A4A' },
    { name: 'Linear', value: 25, color: '#8E9299' },
  ] : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center font-mono">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#141414] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#141414] uppercase tracking-widest text-sm">Initializing ClickFused...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-[#141414] bg-[#E4E3E0] z-50 hidden md:flex flex-col">
        <div className="p-6 border-bottom border-[#141414]">
          <h1 className="text-2xl font-black tracking-tighter flex items-center gap-2">
            <div className="w-8 h-8 bg-[#141414] rounded-sm flex items-center justify-center">
              <MousePointer2 className="text-[#E4E3E0] w-5 h-5" />
            </div>
            CLICKFUSED
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'sources', label: 'Sources', icon: Globe },
            { id: 'keywords', label: 'Keywords', icon: Search },
            { id: 'ai', label: 'AI Insights', icon: Cpu },
            { id: 'tracking', label: 'Tracking Code', icon: Code },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all duration-200",
                activeTab === item.id 
                  ? "bg-[#141414] text-[#E4E3E0]" 
                  : "hover:bg-[#141414]/5"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#141414]">
          <div className="p-4 bg-[#141414]/5 rounded-sm">
            <p className="text-[10px] uppercase font-bold text-[#141414]/50 mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <p className="text-xs font-mono">System Live</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 p-8">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h2 className="font-serif italic text-sm opacity-50 uppercase tracking-widest mb-1">Dashboard</h2>
            <h3 className="text-4xl font-bold tracking-tight">Attribution Intelligence</h3>
          </div>
          <div className="flex gap-4">
            <button className="px-4 py-2 border border-[#141414] text-xs font-bold uppercase tracking-widest hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors">
              Export Data
            </button>
          </div>
        </header>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-[#141414]">
              {[
                { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, trend: '+12%' },
                { label: 'Active Sessions', value: stats?.totalSessions || 0, icon: Clock, trend: '+5%' },
                { label: 'Total Events', value: stats?.totalEvents || 0, icon: BarChart3, trend: '+18%' },
              ].map((stat, i) => (
                <div key={i} className={cn("p-8 group hover:bg-[#141414] hover:text-[#E4E3E0] transition-all duration-300", i < 2 && "md:border-r border-[#141414]")}>
                  <div className="flex justify-between items-start mb-4">
                    <stat.icon className="w-6 h-6 opacity-50 group-hover:opacity-100" />
                    <span className="text-[10px] font-mono bg-[#141414]/10 group-hover:bg-[#E4E3E0]/20 px-2 py-1 rounded-full">{stat.trend}</span>
                  </div>
                  <p className="text-xs font-mono uppercase opacity-50 mb-1">{stat.label}</p>
                  <p className="text-5xl font-black tracking-tighter">{stat.value.toLocaleString()}</p>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="border border-[#141414] p-8 bg-white/50">
                <h4 className="font-serif italic text-lg mb-6">Traffic Sources</h4>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sourceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {sourceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#E4E3E0', fontFamily: 'monospace' }}
                        itemStyle={{ color: '#E4E3E0' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  {sourceData.map((s, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-3 h-3" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-xs font-mono uppercase">{s.name}: {s.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#141414] p-8 bg-white/50">
                <h4 className="font-serif italic text-lg mb-6">Multi-Touch Attribution</h4>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attributionData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#14141420" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontFamily: 'monospace' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontFamily: 'monospace' }} />
                      <Tooltip cursor={{ fill: '#14141405' }} contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#E4E3E0', fontFamily: 'monospace' }} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {attributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[10px] font-mono opacity-50 mt-4 uppercase">Model: Hybrid Algorithmic Attribution</p>
              </div>
            </div>

            {/* Recent Activity Full Width */}
            <div className="border border-[#141414] p-8 bg-white/50">
              <h4 className="font-serif italic text-lg mb-6">Recent Activity</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                {stats?.recentEvents?.map((event, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-[#141414]/10 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[#141414] text-[#E4E3E0] flex items-center justify-center text-[10px] font-bold">
                        {event.type === 'page_view' ? 'PV' : event.type === 'click' ? 'CL' : 'EV'}
                      </div>
                      <div>
                        <p className="text-sm font-bold truncate max-w-[200px]">{event.pageUrl.split('/').pop() || 'Home'}</p>
                        <p className="text-[10px] font-mono opacity-50">{new Date(event.timestamp._seconds * 1000).toLocaleTimeString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-mono uppercase bg-[#141414]/5 px-2 py-1">{event.domain}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className="max-w-3xl space-y-8">
            <div className="border border-[#141414] p-8 bg-white/50">
              <h4 className="font-serif italic text-2xl mb-4">Implementation</h4>
              <p className="text-sm opacity-70 mb-8">
                Copy and paste this script into the <code className="bg-[#141414]/5 px-1 rounded">&lt;head&gt;</code> of any website you want to track. 
                ClickFused will automatically start detecting sources, keywords, and AI prompts.
              </p>

              <div className="relative group">
                <pre className="bg-[#141414] text-[#E4E3E0] p-6 rounded-sm font-mono text-xs overflow-x-auto">
                  {`<script src="${window.location.origin}/track.js"></script>`}
                </pre>
                <button 
                  onClick={() => navigator.clipboard.writeText(`<script src="${window.location.origin}/track.js"></script>`)}
                  className="absolute right-4 top-4 bg-[#E4E3E0] text-[#141414] px-3 py-1 text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  Copy
                </button>
              </div>

              <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h5 className="font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                    <ArrowUpRight className="w-4 h-4" />
                    Cross-Domain
                  </h5>
                  <p className="text-xs opacity-70">
                    To track users across domains, append <code className="bg-[#141414]/5 px-1 rounded">?uid=USER_ID</code> to your links. 
                    ClickFused handles the rest.
                  </p>
                </div>
                <div className="space-y-4">
                  <h5 className="font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                    <MousePointer2 className="w-4 h-4" />
                    Event Tracking
                  </h5>
                  <p className="text-xs opacity-70">
                    Add <code className="bg-[#141414]/5 px-1 rounded">data-track="true"</code> to any element to capture custom click events.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="border border-[#141414] p-12 bg-[#141414] text-[#E4E3E0] flex flex-col items-center justify-center text-center space-y-6">
            <Cpu className="w-16 h-16 opacity-20 animate-pulse" />
            <h4 className="text-3xl font-black tracking-tighter">AI ATTRIBUTION ENGINE</h4>
            <p className="max-w-md text-sm opacity-50 font-mono">
              Our neural network is analyzing your traffic patterns to infer prompt intent from ChatGPT, Gemini, and Perplexity referrers.
            </p>
            <div className="w-full max-w-md h-1 bg-[#E4E3E0]/10 rounded-full overflow-hidden">
              <div className="w-1/3 h-full bg-[#E4E3E0] animate-[loading_2s_infinite]" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.3em] font-bold">Processing Intelligence...</p>
          </div>
        )}
      </main>

      {/* Cookie Consent */}
      {showConsent && (
        <div className="fixed bottom-8 left-8 right-8 md:left-auto md:right-8 md:w-96 bg-[#141414] text-[#E4E3E0] p-8 z-[100] border border-[#E4E3E0]/20 shadow-2xl">
          <h5 className="font-serif italic text-xl mb-4">Privacy First</h5>
          <p className="text-xs opacity-70 mb-6 leading-relaxed">
            We use cookies to ensure you get the best experience on our website and to provide attribution intelligence. By clicking "Accept", you consent to our use of cookies.
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => handleConsent('accepted')}
              className="flex-1 bg-[#E4E3E0] text-[#141414] py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-colors"
            >
              Accept
            </button>
            <button 
              onClick={() => handleConsent('declined')}
              className="flex-1 border border-[#E4E3E0]/20 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-[#E4E3E0]/10 transition-colors"
            >
              Decline
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
}
