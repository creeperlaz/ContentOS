import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { ChevronLeft, ChevronRight, Trash2, Zap, Youtube, Instagram } from 'lucide-react';

const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const PLATFORM_COLOR = { youtube:'text-red-400', instagram:'text-pink-400', both:'text-red-400' };
const PLATFORM_ICON = { youtube: Youtube, instagram: Instagram, both: Youtube };

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split('T')[0];
}

function addDays(dateStr, n) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

function fmtDay(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function WeeklyPlan() {
  const [weekOf, setWeekOf] = useState(getMonday(new Date()));
  const [plan, setPlan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const load = () => {
    setLoading(true);
    api.getPlan(weekOf).then(d => setPlan(d.items || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [weekOf]);

  const prevWeek = () => setWeekOf(addDays(weekOf, -7));
  const nextWeek = () => setWeekOf(addDays(weekOf, 7));

  const remove = async (id) => {
    await api.deletePlan(id);
    load();
  };

  const updateStatus = async (id, status) => {
    await api.updatePlan(id, { status });
    load();
  };

  const generateWeek = async () => {
    setGenerating(true);
    try {
      await api.generateWeek({ week_of: weekOf });
      load();
    } catch (e) {
      alert('Generation failed: ' + e.message);
    } finally {
      setGenerating(false);
    }
  };

  const days = Array.from({ length: 7 }, (_, i) => ({
    label: DAY_LABELS[i],
    date: addDays(weekOf, i),
    items: plan.filter(p => p.scheduled_date?.split('T')[0] === addDays(weekOf, i)),
  }));

  const isCurrentWeek = weekOf === getMonday(new Date());
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="px-8 py-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white">This Week</h1>
          <p className="text-sm text-white/30 mt-0.5">{fmtDay(weekOf)} — {fmtDay(addDays(weekOf, 6))}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button onClick={prevWeek} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
            {!isCurrentWeek && (
              <button onClick={() => setWeekOf(getMonday(new Date()))} className="px-3 py-1.5 text-xs text-white/40 hover:text-white transition-colors">Today</button>
            )}
            <button onClick={nextWeek} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"><ChevronRight className="w-4 h-4" /></button>
          </div>
          <button onClick={generateWeek} disabled={generating}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 disabled:opacity-50 transition-colors">
            <Zap className="w-4 h-4" />
            {generating ? 'Generating…' : 'Auto-Generate Week'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-3">
          {days.map(({ label, date, items }) => {
            const isToday = date === todayStr;
            return (
              <div key={date} className={`min-h-[160px] rounded-2xl border p-3 ${isToday ? 'border-brand-500/30 bg-brand-500/5' : 'border-white/5 bg-[#111111]'}`}>
                <div className="mb-3">
                  <p className={`text-xs font-bold uppercase tracking-widest ${isToday ? 'text-brand-400' : 'text-white/30'}`}>{label}</p>
                  <p className="text-[10px] text-white/20 mt-0.5">{fmtDay(date)}</p>
                </div>
                <div className="space-y-2">
                  {items.map(item => {
                    const Icon = PLATFORM_ICON[item.platform] || Youtube;
                    const done = item.status === 'filmed' || item.status === 'posted';
                    return (
                      <div key={item.id} className={`rounded-xl p-2.5 border group relative ${done ? 'border-white/5 bg-white/2' : 'border-white/10 bg-white/5'}`}>
                        <Icon className={`w-3 h-3 mb-1 ${PLATFORM_COLOR[item.platform]}`} />
                        <p className={`text-xs font-semibold leading-tight ${done ? 'text-white/25 line-through' : 'text-white/80'}`}>{item.topic}</p>
                        <div className="flex items-center gap-1 mt-2">
                          <select value={item.status} onChange={e => updateStatus(item.id, e.target.value)}
                            className="text-[9px] bg-transparent text-white/30 focus:outline-none capitalize flex-1">
                            {['pending','filmed','posted'].map(s => <option key={s} value={s} className="bg-[#111]">{s}</option>)}
                          </select>
                          <button onClick={() => remove(item.id)} className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {items.length === 0 && (
                    <div className="h-12 rounded-xl border border-dashed border-white/5 flex items-center justify-center">
                      <p className="text-[10px] text-white/15">empty</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
