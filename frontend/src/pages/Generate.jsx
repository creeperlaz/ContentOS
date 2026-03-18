import { useState } from 'react';
import { api } from '../services/api';
import { Zap, Plus, Check } from 'lucide-react';

const ALL_TAGS = ['clients','ads','sales','fulfilment','mindset','systems','pricing','hiring'];
const TAG_COLORS = {
  clients:'bg-blue-500/20 text-blue-300', ads:'bg-red-500/20 text-red-300',
  sales:'bg-amber-500/20 text-amber-300', fulfilment:'bg-purple-500/20 text-purple-300',
  mindset:'bg-pink-500/20 text-pink-300', systems:'bg-cyan-500/20 text-cyan-300',
  pricing:'bg-green-500/20 text-green-300', hiring:'bg-orange-500/20 text-orange-300',
};

function IdeaCard({ idea, onSave, saved }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden">
      <button onClick={() => setOpen(o => !o)} className="w-full px-5 py-4 text-left">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          {idea.tags?.map(tag => (
            <span key={tag} className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${TAG_COLORS[tag] || 'bg-white/10 text-white/40'}`}>{tag}</span>
          ))}
        </div>
        <p className="text-sm font-bold text-white">{idea.topic}</p>
        {idea.hook && <p className="text-xs text-white/30 mt-0.5 italic">"{idea.hook}"</p>}
      </button>
      {open && (
        <div className="px-5 pb-5 border-t border-white/5 pt-4 space-y-3">
          {idea.core_idea && <p className="text-sm text-white/60 leading-relaxed">{idea.core_idea}</p>}
          {idea.talking_points?.length > 0 && (
            <ul className="space-y-1.5">
              {idea.talking_points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-white/50">
                  <span className="text-brand-400 font-bold flex-shrink-0">{i + 1}.</span> {pt}
                </li>
              ))}
            </ul>
          )}
          {idea.title && <p className="text-xs text-white/30">📺 <span className="text-white/60">{idea.title}</span></p>}
          {idea.thumbnail_idea && <p className="text-xs text-white/30">🖼 <span className="text-white/60">{idea.thumbnail_idea}</span></p>}
          {idea.cta && <p className="text-xs text-white/30">📣 <span className="text-white/60">{idea.cta}</span></p>}
        </div>
      )}
      <div className="px-5 pb-4">
        <button onClick={() => onSave(idea)} disabled={saved}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${saved ? 'bg-brand-500/10 text-brand-400' : 'bg-white/5 text-white/60 hover:bg-brand-500/10 hover:text-brand-400'}`}>
          {saved ? <><Check className="w-3.5 h-3.5" /> Saved</> : <><Plus className="w-3.5 h-3.5" /> Save to Bank</>}
        </button>
      </div>
    </div>
  );
}

export default function Generate() {
  const [mode, setMode] = useState('ideas'); // ideas | brief
  const [topic, setTopic] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [count, setCount] = useState(5);
  const [platform, setPlatform] = useState('both');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());

  const toggleTag = (tag) => setSelectedTags(p => p.includes(tag) ? p.filter(t => t !== tag) : [...p, tag]);

  const generate = async () => {
    setLoading(true);
    setResults([]);
    setSavedIds(new Set());
    try {
      if (mode === 'ideas') {
        const res = await api.generateIdeas({ topic, tags: selectedTags, count });
        setResults(res.ideas || []);
      } else {
        const res = await api.generateBrief({ topic, platform });
        setResults([res]);
      }
    } catch (e) {
      alert('Generation failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const saveToBank = async (idea, index) => {
    await api.createIdea({ ...idea, talking_points: idea.talking_points || [] });
    setSavedIds(p => new Set([...p, index]));
  };

  return (
    <div className="px-8 py-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-white">Generate</h1>
        <p className="text-sm text-white/30 mt-0.5">AI-powered content brief generator</p>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-1 bg-white/5 p-1 rounded-xl mb-6 w-fit">
        {[{ k:'ideas', label:'Idea Batch' }, { k:'brief', label:'Single Brief' }].map(({ k, label }) => (
          <button key={k} onClick={() => setMode(k)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${mode === k ? 'bg-brand-500 text-white' : 'text-white/40 hover:text-white/70'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Input form */}
      <div className="bg-[#111111] border border-white/10 rounded-2xl p-6 mb-6 space-y-4">
        <div>
          <label className="text-xs text-white/30 uppercase tracking-widest font-semibold mb-2 block">
            {mode === 'ideas' ? 'Topic or angle (optional — leave blank for variety)' : 'Topic *'}
          </label>
          <input value={topic} onChange={e => setTopic(e.target.value)}
            placeholder={mode === 'ideas' ? 'e.g. "getting your first agency client"' : 'e.g. "Why most agency owners never scale past £10k/month"'}
            className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500/50" />
        </div>

        <div>
          <label className="text-xs text-white/30 uppercase tracking-widest font-semibold mb-2 block">Focus themes</label>
          <div className="flex gap-2 flex-wrap">
            {ALL_TAGS.map(tag => (
              <button key={tag} onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${selectedTags.includes(tag) ? TAG_COLORS[tag] : 'bg-white/5 text-white/30 hover:text-white/60'}`}>
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {mode === 'ideas' && (
            <div>
              <label className="text-xs text-white/30 uppercase tracking-widest font-semibold mb-2 block">How many</label>
              <select value={count} onChange={e => setCount(parseInt(e.target.value))}
                className="bg-white/5 border border-white/10 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none">
                {[3,5,8,10].map(n => <option key={n} value={n} className="bg-[#111]">{n} ideas</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="text-xs text-white/30 uppercase tracking-widest font-semibold mb-2 block">Platform</label>
            <select value={platform} onChange={e => setPlatform(e.target.value)}
              className="bg-white/5 border border-white/10 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none">
              {['both','youtube','instagram'].map(p => <option key={p} value={p} className="bg-[#111]">{p}</option>)}
            </select>
          </div>
          <div className="mt-5">
            <button onClick={generate} disabled={loading || (mode === 'brief' && !topic)}
              className="flex items-center gap-2 px-6 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 disabled:opacity-40 transition-colors">
              <Zap className="w-4 h-4" />
              {loading ? 'Generating…' : 'Generate'}
            </button>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-white/30 text-sm">Generating your content briefs…</p>
        </div>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-white/30 uppercase tracking-widest font-semibold">{results.length} idea{results.length !== 1 ? 's' : ''} generated</p>
            <button onClick={() => Promise.all(results.map((idea, i) => saveToBank(idea, i)))}
              className="text-xs text-brand-400 hover:text-brand-300 font-semibold transition-colors">
              Save all to bank →
            </button>
          </div>
          {results.map((idea, i) => (
            <IdeaCard key={i} idea={idea} onSave={(idea) => saveToBank(idea, i)} saved={savedIds.has(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
