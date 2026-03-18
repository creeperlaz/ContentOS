import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Youtube, Instagram, Check, ChevronDown, ChevronUp } from 'lucide-react';

const PLATFORM_ICON = { youtube: Youtube, instagram: Instagram, both: Youtube };
const PLATFORM_COLOR = { youtube: 'text-red-400', instagram: 'text-pink-400', both: 'text-red-400' };

const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function todayDate() {
  return new Date().toISOString().split('T')[0];
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Today() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const today = todayDate();
  const dayName = DAY_NAMES[new Date().getDay()];
  const dateLabel = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  const load = () => {
    api.getPlan()
      .then(d => {
        const todayItems = d.items.filter(i => i.scheduled_date?.split('T')[0] === today);
        setItems(todayItems);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markFilmed = async (planId) => {
    await api.updatePlan(planId, { status: 'filmed' });
    load();
  };

  const markPosted = async (planId) => {
    await api.updatePlan(planId, { status: 'posted' });
    load();
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="px-8 py-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-white/30 text-sm font-medium">{dayName}, {dateLabel}</p>
        <h1 className="text-3xl font-extrabold text-white mt-1">{greeting()}, Jake.</h1>
        {items.length === 0
          ? <p className="text-white/40 mt-2 text-sm">Nothing scheduled to film today. Check the weekly plan to add something.</p>
          : <p className="text-white/40 mt-2 text-sm">You have <span className="text-brand-400 font-semibold">{items.length} piece{items.length !== 1 ? 's' : ''}</span> to film today.</p>
        }
      </div>

      {/* Today's filming list */}
      <div className="space-y-4">
        {items.map((item, i) => {
          const Icon = PLATFORM_ICON[item.platform] || Youtube;
          const isExpanded = expanded === i;
          const isFilmed = item.status === 'filmed';
          const isPosted = item.status === 'posted';
          const done = isFilmed || isPosted;

          return (
            <div key={item.id}
              className={`rounded-2xl border transition-all ${done ? 'border-white/5 bg-white/[0.02]' : 'border-white/10 bg-[#111111]'}`}>
              {/* Card header */}
              <button
                onClick={() => setExpanded(isExpanded ? null : i)}
                className="w-full px-6 py-5 flex items-start gap-4 text-left"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${done ? 'bg-brand-500/20' : 'bg-white/5'}`}>
                  <Icon className={`w-4 h-4 ${done ? 'text-brand-400' : PLATFORM_COLOR[item.platform]}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-semibold uppercase tracking-widest ${PLATFORM_COLOR[item.platform]}`}>
                      {item.platform}
                    </span>
                    {done && <span className="text-xs text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full font-semibold capitalize">{item.status}</span>}
                  </div>
                  <p className={`text-base font-bold mt-1 ${done ? 'text-white/40 line-through' : 'text-white'}`}>{item.topic}</p>
                  {item.hook && <p className="text-sm text-white/40 mt-1 italic">"{item.hook}"</p>}
                </div>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-white/30 mt-1 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-white/30 mt-1 flex-shrink-0" />}
              </button>

              {/* Expanded detail */}
              {isExpanded && (
                <div className="px-6 pb-6 space-y-5 border-t border-white/5 pt-5">
                  {item.core_idea && (
                    <div>
                      <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-2">Core Idea</p>
                      <p className="text-sm text-white/70 leading-relaxed">{item.core_idea}</p>
                    </div>
                  )}
                  {item.talking_points?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-3">Talking Points</p>
                      <ul className="space-y-2">
                        {item.talking_points.map((pt, j) => (
                          <li key={j} className="flex items-start gap-3 text-sm text-white/70">
                            <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{j + 1}</span>
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {item.title && (
                    <div>
                      <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-2">YouTube Title</p>
                      <p className="text-sm text-white font-semibold">{item.title}</p>
                    </div>
                  )}
                  {item.thumbnail_idea && (
                    <div>
                      <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-2">Thumbnail</p>
                      <p className="text-sm text-white/70">{item.thumbnail_idea}</p>
                    </div>
                  )}
                  {item.cta && (
                    <div>
                      <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-2">CTA</p>
                      <p className="text-sm text-white/70">{item.cta}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    {!isFilmed && !isPosted && (
                      <button onClick={() => markFilmed(item.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 transition-colors">
                        <Check className="w-4 h-4" /> Mark as Filmed
                      </button>
                    )}
                    {isFilmed && (
                      <button onClick={() => markPosted(item.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white text-sm font-semibold rounded-xl hover:bg-white/20 transition-colors">
                        <Check className="w-4 h-4" /> Mark as Posted
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center">
            <p className="text-white/20 text-4xl mb-4">🎬</p>
            <p className="text-white/40 text-sm">Nothing scheduled today.</p>
            <p className="text-white/20 text-xs mt-1">Go to This Week to plan your content.</p>
          </div>
        )}
      </div>
    </div>
  );
}
