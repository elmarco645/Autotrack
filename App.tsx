
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Car, 
  Plus, 
  ShieldAlert, 
  History, 
  User, 
  LogOut,
  Trash2,
  Edit2,
  ChevronRight,
  Info,
  Database,
  Loader2,
  RefreshCw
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
  Cell 
} from 'recharts';
import { VehicleRecord, VehicleType } from './types';
import { getVehicleInsight } from './services/geminiService';
import { DbService } from './services/dbService';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex items-center w-full px-4 py-3 text-sm font-medium transition-colors ${
      active 
        ? 'bg-blue-600 text-white shadow-lg' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    } rounded-lg mb-2`}
  >
    <Icon className="w-5 h-5 mr-3" />
    {label}
  </button>
);

const Badge = ({ type }: { type: VehicleType }) => {
  const styles = {
    [VehicleType.CAR]: 'bg-blue-100 text-blue-700 border-blue-200',
    [VehicleType.MOTORCYCLE]: 'bg-purple-100 text-purple-700 border-purple-200',
    [VehicleType.BICYCLE]: 'bg-green-100 text-green-700 border-green-200',
    [VehicleType.SHIP]: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  };
  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${styles[type]}`}>
      {type}
    </span>
  );
};

// --- Main App ---

export default function App() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'lookup' | 'manage'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleRecord | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Database Fetch on Mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await DbService.getVehicles();
      setVehicles(data);
    } catch (err) {
      console.error("Failed to load database records:", err);
    } finally {
      setLoading(false);
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    const byType = Object.values(VehicleType).map(type => ({
      name: type,
      value: vehicles.filter(v => v.type === type).length
    }));
    return {
      total: vehicles.length,
      byType
    };
  }, [vehicles]);

  const COLORS = ['#2563eb', '#9333ea', '#16a34a', '#0891b2'];

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => 
      v.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.vin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.ownerName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [vehicles, searchQuery]);

  const handleLookup = async (v: VehicleRecord) => {
    setSelectedVehicle(v);
    setAiInsight(null);
    setIsAiLoading(true);
    const insight = await getVehicleInsight(v);
    setAiInsight(insight);
    setIsAiLoading(false);
  };

  const deleteVehicle = async (id: string) => {
    if (confirm('Permanently remove this vehicle from the database?')) {
      setIsSyncing(true);
      try {
        await DbService.deleteVehicle(id);
        setVehicles(prev => prev.filter(v => v.id !== id));
        if (selectedVehicle?.id === id) setSelectedVehicle(null);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleAddVehicle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newV: VehicleRecord = {
      id: Math.random().toString(36).substr(2, 9),
      plateNumber: formData.get('plate') as string,
      vin: formData.get('vin') as string,
      type: formData.get('type') as VehicleType,
      model: formData.get('model') as string,
      year: parseInt(formData.get('year') as string),
      color: formData.get('color') as string,
      ownerName: formData.get('owner') as string,
      history: { damages: [], fixes: [], legalIssues: [] },
      registrationDate: new Date().toISOString().split('T')[0]
    };

    setIsSyncing(true);
    try {
      await DbService.saveVehicle(newV);
      setVehicles(prev => [...prev, newV]);
      setShowAddModal(false);
    } finally {
      setIsSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-900 text-white">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-xl font-bold tracking-tight">Connecting to Database...</h2>
        <p className="text-slate-400 text-sm mt-2">Initializing AutoTrack Secure Storage</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 flex flex-col p-4">
        <div className="flex items-center px-4 py-6 mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mr-3 shadow-xl shadow-blue-500/20">
            <Car className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl tracking-tight">AutoTrack</h1>
            <p className="text-slate-500 text-xs flex items-center">
              <Database className="w-3 h-3 mr-1" /> SQL Integrated
            </p>
          </div>
        </div>

        <nav className="flex-1">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={Search} 
            label="Quick Lookup" 
            active={activeTab === 'lookup'} 
            onClick={() => setActiveTab('lookup')} 
          />
          <SidebarItem 
            icon={Car} 
            label="Manage Fleet" 
            active={activeTab === 'manage'} 
            onClick={() => setActiveTab('manage')} 
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <div className="px-4 py-3">
             <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">DB Status</span>
                <span className="flex items-center text-[10px] text-green-500 font-bold uppercase">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1 animate-pulse" /> Connected
                </span>
             </div>
             {isSyncing && (
                <div className="flex items-center text-[10px] text-blue-400 font-medium">
                  <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> Writing to MySQL...
                </div>
             )}
          </div>
          <button className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-950/30 rounded-lg">
            <LogOut className="w-4 h-4 mr-3" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 capitalize">{activeTab}</h2>
            <p className="text-slate-500">Secure Database Management Active.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Query Plate/VIN..." 
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64 shadow-sm transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {activeTab === 'manage' && (
              <button 
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center shadow-md transition-all active:scale-95"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Record
              </button>
            )}
          </div>
        </header>

        {/* --- Dashboard View --- */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold mb-4">Database Composition</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.byType}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold mb-4">Query Statistics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">Total Entries</p>
                    <p className="text-2xl font-black text-blue-900">{stats.total}</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                    <p className="text-green-600 text-xs font-bold uppercase tracking-wider mb-1">Integrity Status</p>
                    <p className="text-2xl font-black text-green-900">100%</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full">
                <h3 className="font-bold mb-4 text-center">Category Split</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.byType}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.byType.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-4">
                  {stats.byType.map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full mr-2" style={{backgroundColor: COLORS[i]}}></div>
                        <span className="text-slate-600">{item.name}</span>
                      </div>
                      <span className="font-semibold text-slate-900">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- Lookup View --- */}
        {activeTab === 'lookup' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-blue-600 p-8 rounded-3xl shadow-xl text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2">Secure Record Retrieval</h3>
                <p className="text-blue-100 mb-6">Access encrypted history and AI forensic analysis.</p>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-300 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Search Plate/VIN..." 
                    className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-lg placeholder:text-blue-200 outline-none focus:bg-white focus:text-slate-900 transition-all shadow-inner"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-slate-700 flex items-center">
                  <History className="w-4 h-4 mr-2" /> Database Hits
                </h4>
                {filteredVehicles.length > 0 ? filteredVehicles.map(v => (
                  <button 
                    key={v.id}
                    onClick={() => handleLookup(v)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      selectedVehicle?.id === v.id 
                        ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-500/10 shadow-md' 
                        : 'bg-white border-slate-100 hover:border-blue-200 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-black text-slate-900 text-lg uppercase leading-none mb-1">{v.plateNumber}</p>
                        <p className="text-slate-400 text-[10px] font-mono mb-2 uppercase tracking-widest">{v.vin}</p>
                        <Badge type={v.type} />
                      </div>
                      <ChevronRight className={`w-5 h-5 transition-transform ${selectedVehicle?.id === v.id ? 'rotate-90 text-blue-500' : 'text-slate-300'}`} />
                    </div>
                  </button>
                )) : (
                  <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-200 text-center">
                    <Database className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-400">Query returned zero results</p>
                  </div>
                )}
              </div>

              <div>
                {selectedVehicle ? (
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-8 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="font-bold text-lg">Detailed Profile</h4>
                      <div className="flex gap-2">
                         <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                         <button 
                            onClick={() => deleteVehicle(selectedVehicle.id)}
                            className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm mb-6">
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-slate-400 text-xs mb-1 uppercase font-bold tracking-tighter">Legal Owner</p>
                        <p className="font-semibold text-slate-900">{selectedVehicle.ownerName}</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-slate-400 text-xs mb-1 uppercase font-bold tracking-tighter">Specification</p>
                        <p className="font-semibold text-slate-900">{selectedVehicle.model} ({selectedVehicle.year})</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-slate-400 text-xs mb-1 uppercase font-bold tracking-tighter">Colorway</p>
                        <p className="font-semibold text-slate-900">{selectedVehicle.color}</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-slate-400 text-xs mb-1 uppercase font-bold tracking-tighter">Entry Date</p>
                        <p className="font-semibold text-slate-900">{selectedVehicle.registrationDate}</p>
                      </div>
                    </div>

                    <div className="space-y-4 mb-6">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                          <ShieldAlert className="w-4 h-4 text-orange-600" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-orange-600 uppercase">Maintenance & Legal Registry</p>
                          <ul className="text-sm text-slate-600 list-disc list-inside mt-1 space-y-1">
                            {selectedVehicle.history.damages.length > 0 ? selectedVehicle.history.damages.map((d, i) => <li key={i}>{d}</li>) : <li className="text-slate-400">No damage history</li>}
                            {selectedVehicle.history.legalIssues.length > 0 ? selectedVehicle.history.legalIssues.map((l, i) => <li key={i} className="text-red-500 font-bold">{l}</li>) : <li className="text-slate-400">Clean legal record</li>}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                          <Info className="w-3 h-3 text-white" />
                        </div>
                        <h5 className="font-bold text-sm text-slate-900">AI Risk Assessment</h5>
                      </div>
                      
                      {isAiLoading ? (
                        <div className="flex flex-col items-center py-6">
                          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
                          <p className="text-xs text-slate-400">Processing database metrics...</p>
                        </div>
                      ) : (
                        <div className="bg-blue-50/50 p-4 rounded-xl text-xs text-slate-600 leading-relaxed border border-blue-100">
                          {aiInsight || "Select a verified entry to generate forensic insights."}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white p-12 rounded-2xl border border-slate-100 text-center flex flex-col items-center">
                    <Database className="w-16 h-16 text-slate-100 mb-4" />
                    <p className="text-slate-400 font-medium max-w-[200px]">Query the database to see detailed vehicle records</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- Manage View --- */}
        {activeTab === 'manage' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Database ID / VIN</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Profile</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Class</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Legal Owner</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {vehicles.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-black text-slate-900 uppercase">{v.plateNumber}</p>
                          <p className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{v.vin}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-slate-700">{v.model}</p>
                          <p className="text-xs text-slate-400">{v.year}</p>
                        </td>
                        <td className="px-6 py-4">
                          <Badge type={v.type} />
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-900">{v.ownerName}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                            <button 
                              onClick={() => {
                                handleLookup(v);
                                setActiveTab('lookup');
                              }}
                              className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-blue-600 transition-all"
                            >
                              <Search className="w-4 h-4" />
                            </button>
                            <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => deleteVehicle(v.id)}
                              className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-red-600 transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
             <div className="p-4 bg-slate-50 border-t border-slate-100 text-center flex items-center justify-center gap-2">
               <Database className="w-3 h-3 text-slate-400" />
               <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Synchronized: {vehicles.length} active database entries</p>
             </div>
          </div>
        )}
      </main>

      {/* --- Add Vehicle Modal --- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-lg">Commit to Database</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-2">&times;</button>
            </div>
            <form className="p-8 space-y-4" onSubmit={handleAddVehicle}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Plate Number</label>
                  <input required name="plate" type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="e.g. KAB 123X" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">VIN Number</label>
                  <input required name="vin" type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="17-chars" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</label>
                  <select name="type" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm">
                    {Object.values(VehicleType).map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Manuf. Year</label>
                  <input required name="year" type="number" defaultValue={2024} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Make & Model</label>
                <input required name="model" type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="e.g. Honda Civic" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Primary Owner</label>
                <input required name="owner" type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="Full Legal Name" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors text-sm">Discard</button>
                <button 
                  type="submit" 
                  disabled={isSyncing}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center text-sm"
                >
                  {isSyncing ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                  {isSyncing ? "Syncing..." : "Commit Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Acknowledgement */}
      <footer className="fixed bottom-0 right-0 p-4 text-[9px] text-slate-300 font-bold uppercase tracking-widest pointer-events-none flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
        DB Persistent System | Curtis Wekullo & Ruth Atieno | 2024
      </footer>
    </div>
  );
}
