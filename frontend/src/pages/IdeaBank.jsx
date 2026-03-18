import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Trash2, X, ChevronDown, ChevronUp } from 'lucide-react';

const ALL_TAGS = ['clients','ads','sales','fulfilment','mindset','systems','pricing','hiring'];
const PLATFORMS = ['both','youtube','instagram'];
const STATUSES = ['idea','planned','filmed','posted'];

const TAG_COLORS = {
  clients:     'bg-blue-500/20 text-blue-300',
  ads:         'bg-red-500/20 text-red-300',
  sales:       'bg-amber-500/20 text-amber-300',
  fulfilment:  'bg-purple-500/20 text-purple-300',
  mindset:     'bg-pink-500/20 text-pink-300',
  systems:     'bg-cyan-500/20 text-cyan-300',
  pricing:     'bg-green-500/20 text-green-300',
  hiring:      'bg-orange-500/20 text-orange-300',
};

export default function IdeaBank() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTag, setFilterTag] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [form, setForm] = useState({ topic:'', hook:'', core_idea:'', talking_points:'', title:'', thumbnail_idea:'', cta:'', tags:[], platform:'both' });

  const load = () => api.getIdeas({ tag: filterTag, status: filterStatus }).then(setIdeas).finally(() => setLoading(false));
  useEffect(() => { load(); }, [filterTag, filterStatus]);

  const save = async () => {
    await api.createIdea({ ...form, talking_points: form.talking_points.split('\n').map(l => l.trim()).filter(Boolean) });
    setForm({ topic:'', hook:'', core_idea:'', talking_points:'', title:'', thumbnail_idea:'', cta:'', tags:[], platform:'both' });
    setShowAdd(false);
    load();
  };

  const remove = async (id) => {
    await api.deleteIdea(id);
    load();
  };

  const updateStatus = async (id, status) => {
    await api.updateIdea(id, { status });
    load();
  };

  const scheduleToday = async (idea) => {
    const today = new Date().toISOString().split('T')[0];
    await api.schedulePlan({ idea_id: idea.id, scheduled_date: today, platform: idea.platform === 'both' ? 'youtube' : idea.platform });
    load();
  };

  const toggleTag = (tag) => setForm(p => ({
    ...p, tags: p.tags.includes(tag) ? p.tags.filter(t => t !== tag) : [...p.tags, tag]
  }));

  return (
    <div className="px-8 py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Idea Bank</h1>
          <p className="text-sm text-white/30 mt-0.5">{ideas.length} ideas stored</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 transition-colors">
          <Plus className="w-4 h-4" /> Add Idea
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button onClick={() => setFilterTag('')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${!filterTag ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/60'}`}>
          All
        </button>
        {ALL_TAGS.map(tag => (
          <button key={tag} onClick={() => setFilterTag(filterTag === tag ? '' : tag)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors capitalize ${filterTag === tag ? TAG_COLORS[tag] : 'text-white/30 hover:text-white/60'}`}>
            {tag}
          </button>
        ))}
        <div className="ml-auto">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="bg-white/5 border border-white/10 text-white/60 text-xs rounded-lg px-3 py-1.5 focus:outline-none">
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s} value={s} className="bg-[#111]">{s}</option>)}
          </select>
        </div>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="bg-[#111111] border border-white/10 rounded-2xl p-6 mb-6 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-bold text-white">New Idea</p>
            <button onClick={() => setShowAdd(false)}><X className="w-4 h-4 text-white/30" /></button>
          </div>
          <input placeholder="Topic *" value={form.topic} onChange={e => setForm(p => ({...p, topic: e.target.value}))}
            className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500/50" />
          <input placeholder="Hook (first 3 seconds)" value={form.hook} onChange={e => setForm(p => ({...p, hook: e.target.value}))}
            className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500/50" />
          <input placeholder="Core idea (one sentence)" value={form.core_idea} onChange={e => setForm(p => ({...p, core_idea: e.target.value}))}
            className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500/50" />
          <textarea placeholder="Talking points (one per line)" rows={4} value={form.talking_points} onChange={e => setForm(p => ({...p, talking_points: e.target.value}))}
            className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500/50" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="YouTube title" value={form.title} onChange={e => setForm(p => ({...p, title: e.target.value}))}
              className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500/50" />
            <input placeholder="Thumbnail idea" value={form.thumbnail_idea} onChange={e => setForm(p => ({...p, thumbnail_idea: e.target.value}))}
              className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500/50" />
          </div>
          <input placeholder="CTA" value={form.cta} onChange={e => setForm(p => ({...p, cta: e.target.value}))}
            className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500/50" />
          <div>
            <p className="text-xs text-white/30 mb-2">Tags</p>
            <div className="flex gap-2 flex-wrap">
              {ALL_TAGS.map(tag => (
                <button key={tag} onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${form.tags.includes(tag) ? TAG_COLORS[tag] : 'bg-white/5 text-white/30 hover:text-white/60'}`}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select value={form.platform} onChange={e => setForm(p => ({...p, platform: e.target.value}))}
              className="bg-white/5 border border-white/10 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none">
              {PLATFORMS.map(p => <option key={p} value={p} className="bg-[#111]">{p}</option>)}
            </select>
            <button onClick={save} disabled={!form.topic}
              className="px-5 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 disabled:opacity-40 transition-colors">
              Save Idea
            </button>
          </div>
        </div>
      )}

      {/* Ideas list */}
      <div className="space-y-3">
        {ideas.map((idea, i) => (
          <div key={idea.id} className="bg-[#111111] border border-white/5 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 flex items-start gap-4">
              <button onClick={() => setExpanded(expanded === i ? null : i)} className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {idea.tags?.map(tag => (
                    <span key={tag} className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${TAG_COLORS[tag] || 'bg-white/10 text-white/40'}`}>{tag}</span>
                  ))}
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-white/30">{idea.platform}</span>
                </div>
                <p className="text-sm font-bold text-white">{idea.topic}</p>
                {idea.hook && <p className="text-xs text-white/30 mt-0.5 italic truncate">"{idea.hook}"</p>}
              </button>
              <div className="flex items-center gap-2 flex-shrink-0">
                <select value={idea.status} onChange={e => updateStatus(idea.id, e.target.value)}
                  className="bg-white/5 border border-white/10 text-white/50 text-xs rounded-lg px-2 py-1.5 focus:outline-none capitalize">
                  {STATUSES.map(s => <option key={s} value={s} className="bg-[#111]">{s}</option>)}
                </select>
                <button onClick={() => scheduleToday(idea)} title="Add to today"
                  className="px-3 py-1.5 bg-brand-500/10 text-brand-400 text-xs font-semibold rounded-lg hover:bg-brand-500/20 transition-colors">
                  + Today
                </button>
                <button onClick={() => remove(idea.id)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setExpanded(expanded === i ? null : i)} className="p-1.5 text-white/20">
                  {expanded === i ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            {expanded === i && (
              <div className="px-5 pb-5 border-t border-white/5 pt-4 space-y-3">
                {idea.core_idea && <p className="text-sm text-white/60">{idea.core_idea}</p>}
                {idea.talking_points?.length > 0 && (
                  <ul className="space-y-1.5">
                    {idea.talking_points.map((pt, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-white/50">
                        <span className="text-brand-400 font-bold">{j + 1}.</span> {pt}
                      </li>
                    ))}
                  </ul>
                )}
                {idea.title && <p className="text-xs text-white/30">📺 <span className="text-white/60">{idea.title}</span></p>}
                {idea.thumbnail_idea && <p className="text-xs text-white/30">🖼 <span className="text-white/60">{idea.thumbnail_idea}</span></p>}
                {idea.cta && <p className="text-xs text-white/30">📣 <span className="text-white/60">{idea.cta}</span></p>}
              </div>
            )}
          </div>
        ))}
        {!loading && ideas.length === 0 && (
          <div className="text-center py-16 text-white/20">
            <p className="text-4xl mb-3">💡</p>
            <p className="text-sm">No ideas yet. Add one or use Generate.</p>
          </div>
        )}
      </div>
    </div>
  );
}
