import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Droplets, Thermometer, Wind, Activity, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

const API_BASE_URL = "'https://iot.ihi.my.id/api/v1/water-data";

const StatCard = ({ title, value, unit, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ scale: 1.02 }}
    className="relative overflow-hidden bg-white p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100"
  >
    <div className={`absolute -right-6 -top-6 w-32 h-32 blur-3xl opacity-10 rounded-full ${color}`} />

    <div className="flex items-center justify-between mb-4 relative z-10">
      <div className={`p-4 rounded-2xl shadow-sm ${color} text-white`}>
        <Icon size={24} strokeWidth={2.5} />
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{title}</span>
    </div>

    <div className="flex items-baseline gap-2 relative z-10">
      <AnimatePresence mode="wait">
        <motion.h2
          key={value}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-4xl font-black text-slate-800"
        >
          {value !== undefined && value !== null ? value : '--'}
        </motion.h2>
      </AnimatePresence>
      <span className="text-slate-400 font-bold text-sm">{unit}</span>
    </div>
  </motion.div>
);

function App() {
  const [latestData, setLatestData] = useState(null);
  const [history, setHistory] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const [showSplash, setShowSplash] = useState(true);

  const fetchData = async () => {
    setIsSyncing(true);
    try {
      const response = await axios.get(API_BASE_URL);
      const rawData = response.data?.data || response.data;

      if (Array.isArray(rawData) && rawData.length > 0) {
        const latest = rawData[rawData.length - 1];

        if (!latest.status) {
           const isNormal = latest.ph >= 6.5 && latest.ph <= 8.5 && latest.tds <= 500;
           latest.status = isNormal ? 'Normal' : 'Tidak Normal';
        }

        setLatestData(latest);
        setHistory(rawData.slice(-15));
      }
    } catch (error) {
      console.error("Gagal mengambil data dari API:", error);
    } finally {
      setTimeout(() => setIsSyncing(false), 1000);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
    const interval = setInterval(fetchData, 10000);

    // WAKTU DIPERCEPAT MENJADI 1.5 DETIK (1500 ms)
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 1500);

    return () => {
      clearInterval(interval);
      clearTimeout(splashTimer);
    };
  }, []);

  const primaryColor = "bg-[#0d8a74]";

  return (
    <div className="relative min-h-screen bg-[#fafcfa] font-sans selection:bg-[#0d8a74]/20 overflow-hidden">

      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            // BACKGROUND DIUBAH KE PUTIH (#fafcfa)
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fafcfa]"
          >
            <motion.img
              // GANTI EXTENSION JADI .png JIKA ANDA SUDAH PUNYA LOGO TRANSPARAN
              src="/gambar.png"
              alt="TANGKAL Super Team"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-[280px] md:max-w-[400px] object-contain"
            />

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className="absolute bottom-16 flex flex-col items-center gap-3"
            >
              <div className="w-6 h-6 border-2 border-[#0d8a74] border-t-transparent rounded-full animate-spin" />
              <span className="text-[#0d8a74] font-bold tracking-[0.2em] text-xs uppercase shadow-sm">
                Memuat Sistem
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-6 lg:p-12 relative z-10">
        <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-[#0d8a74] blur-[150px] opacity-[0.03] -z-10 rounded-full" />
        <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-[#0d8a74] blur-[150px] opacity-[0.03] -z-10 rounded-full" />

        <header className="max-w-7xl mx-auto mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 mb-2">
              <div className={`w-12 h-12 ${primaryColor} rounded-2xl flex items-center justify-center shadow-md shadow-[#0d8a74]/20`}>
                <Droplets className="text-white" size={24} />
              </div>
              <h1 className="text-3xl font-black text-slate-800 tracking-tight">HydroMonitor<span className="text-[#0d8a74]">.</span></h1>
            </motion.div>
            <p className="text-slate-500 font-medium ml-1">Sistem Monitoring Kualitas Air Real-time</p>
          </div>

          <div className="flex items-center gap-4">
            <motion.div animate={{ rotate: isSyncing ? 360 : 0 }} transition={{ repeat: isSyncing ? Infinity : 0, duration: 2, ease: "linear" }} className="text-slate-300">
              <RefreshCw size={20} />
            </motion.div>

            {latestData && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold shadow-sm border ${latestData.status === 'Normal' ? 'bg-[#f0fdfa] text-[#0d8a74] border-[#ccfbf1]' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                {latestData.status === 'Normal' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                {latestData.status}
              </motion.div>
            )}
          </div>
        </header>

        <main className="max-w-7xl mx-auto space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="pH Level" value={latestData?.ph} unit="pH" icon={Activity} color={primaryColor} delay={0.1} />
            <StatCard title="Turbidity" value={latestData?.turbidity ?? latestData?.kekeruhan} unit="NTU" icon={Wind} color={primaryColor} delay={0.2} />
            <StatCard title="Temperature" value={latestData?.temperature ?? latestData?.suhu} unit="°C" icon={Thermometer} color={primaryColor} delay={0.3} />
            <StatCard title="TDS (PPM)" value={latestData?.tds} unit="ppm" icon={Droplets} color={primaryColor} delay={0.4} />
          </div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-xl font-black text-slate-800">Visualisasi Tren Parameter</h3>
              <div className="flex gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><div className="w-3 h-3 rounded-full bg-[#0d8a74]" /> pH</div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><div className="w-3 h-3 rounded-full bg-[#024b40]" /> Suhu</div>
              </div>
            </div>

            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="colorPh" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d8a74" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#0d8a74" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#024b40" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#024b40" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="created_at" hide />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} />
                  <Tooltip
                    contentStyle={{ borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.05)', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="ph" stroke="#0d8a74" strokeWidth={3} fillOpacity={1} fill="url(#colorPh)" name="pH Level" />
                  <Area type="monotone" dataKey={history[0]?.temperature !== undefined ? "temperature" : "suhu"} stroke="#024b40" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" name="Suhu (°C)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export default App;
