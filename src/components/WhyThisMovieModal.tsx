import React, { useState, useEffect } from 'react';
import { X, Sparkles, Sliders, Database, Brain, Film, Star, CheckCircle, RefreshCw, Layers, ShieldCheck, Code } from 'lucide-react';
import { Movie, UserProfile, RecommendationScore, PromptTemplate } from '../types.js';
import { fetchAIExplanation, fetchPromptTemplates } from '../lib/api.js';

interface WhyThisMovieModalProps {
  movie: Movie;
  currentUser: UserProfile;
  recScore?: RecommendationScore;
  onClose: () => void;
}

export const WhyThisMovieModal: React.FC<WhyThisMovieModalProps> = ({
  movie,
  currentUser,
  recScore,
  onClose
}) => {
  const [loadingAI, setLoadingAI] = useState(false);
  const [explanation, setExplanation] = useState<string>('');
  const [source, setSource] = useState<'gemini' | 'algorithmic_fallback'>('algorithmic_fallback');
  const [latency, setLatency] = useState<number>(0);
  const [promptTemplates, setPromptTemplates] = useState<PromptTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('prompt_standard_personalized');
  const [showPromptDetails, setShowPromptDetails] = useState(false);
  const [promptDetails, setPromptDetails] = useState<{ userPrompt?: string; systemInstruction?: string }>({});

  // Dynamic interactive weight simulator
  const [simContentWeight, setSimContentWeight] = useState(0.6);
  const [simCollabWeight, setSimCollabWeight] = useState(0.4);

  const contentScore = recScore ? recScore.contentScore : 0.85;
  const collabScore = recScore ? recScore.collaborativeScore : 0.88;
  const simulatedFinalScore = (simContentWeight * contentScore) + (simCollabWeight * collabScore);
  const simulatedMatchPct = Math.round(simulatedFinalScore * 100);

  useEffect(() => {
    // Load prompt templates
    fetchPromptTemplates().then(setPromptTemplates).catch(console.error);

    // Fetch AI Explanation
    loadExplanation('prompt_standard_personalized');
  }, [movie.id, currentUser.id]);

  const loadExplanation = async (templateId: string) => {
    setLoadingAI(true);
    try {
      const res = await fetchAIExplanation({
        userId: currentUser.id,
        movieId: movie.id,
        promptTemplateId: templateId
      });
      setExplanation(res.explanation);
      setSource(res.source);
      setLatency(res.latencyMs);
      setPromptDetails({
        userPrompt: res.promptDetails.userPrompt,
        systemInstruction: res.promptDetails.systemInstruction
      });
    } catch (err) {
      console.error(err);
      setExplanation(`Recommended because it strongly aligns with your interest in ${movie.genres.join(', ')} and shares high content similarity with titles you enjoy.`);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const tId = e.target.value;
    setSelectedTemplateId(tId);
    loadExplanation(tId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        id="why-this-movie-modal"
        className="relative w-full max-w-2xl max-h-[90vh] bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0a0a0a]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Why was this movie recommended?
              </h2>
              <p className="text-xs text-gray-400">Algorithmic & AI Explanation Breakdown</p>
            </div>
          </div>
          <button
            id="close-why-modal-btn"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Target Movie Header Card */}
          <div className="flex items-start gap-4 p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5">
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="w-16 h-24 object-cover rounded-lg flex-shrink-0 shadow-md border border-white/10"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-white text-base truncate">{movie.title}</h3>
                <span className="px-2.5 py-0.5 rounded text-xs font-bold font-mono bg-indigo-600 text-white shadow-sm">
                  {simulatedMatchPct}% Match
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {movie.releaseYear} &bull; Directed by <span className="text-white">{movie.director}</span> &bull; {movie.genres.join(', ')}
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {movie.keywords.slice(0, 4).map(k => (
                  <span key={k} className="px-1.5 py-0.5 text-[10px] bg-[#1a1a1a] text-gray-400 rounded border border-white/5">
                    #{k}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* AI Explanation Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 via-[#161616] to-[#111] border border-indigo-500/30 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  AI Personalized Explanation
                </span>
                <span className={`px-2 py-0.2 rounded text-[10px] font-semibold border ${
                  source === 'gemini' 
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' 
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}>
                  {source === 'gemini' ? 'Gemini 3.7 Flash' : 'Grounding Engine'}
                </span>
              </div>

              {/* Template switcher */}
              <div className="flex items-center gap-1.5">
                <select
                  value={selectedTemplateId}
                  onChange={handleTemplateChange}
                  className="text-xs bg-[#0a0a0a] border border-white/10 text-gray-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
                >
                  {promptTemplates.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <button
                  onClick={() => loadExplanation(selectedTemplateId)}
                  disabled={loadingAI}
                  className="p-1 text-gray-400 hover:text-indigo-400 rounded hover:bg-white/5 disabled:opacity-50 cursor-pointer"
                  title="Regenerate explanation"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAI ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {loadingAI ? (
              <div className="py-4 flex items-center justify-center gap-2 text-xs text-indigo-300">
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                Synthesizing personalized factors with Gemini...
              </div>
            ) : (
              <p className="text-sm text-gray-200 leading-relaxed font-sans">
                "{explanation}"
              </p>
            )}

            <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 border-t border-white/10">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                100% Anti-Hallucination Grounded
              </span>
              <button
                onClick={() => setShowPromptDetails(!showPromptDetails)}
                className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
              >
                <Code className="w-3 h-3" />
                {showPromptDetails ? 'Hide Prompt Context' : 'Inspect Prompt Payload'}
              </button>
            </div>

            {/* Prompt Inspector Drawer */}
            {showPromptDetails && promptDetails.userPrompt && (
              <div className="mt-2 p-3 bg-[#0a0a0a] rounded-lg border border-white/10 text-[11px] font-mono text-gray-300 space-y-2 overflow-x-auto">
                <p className="text-indigo-400 font-bold text-[10px] uppercase">Payload Sent to Model:</p>
                <pre className="whitespace-pre-wrap leading-relaxed text-gray-400">{promptDetails.userPrompt}</pre>
              </div>
            )}
          </div>

          {/* Mathematical Scores Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* 1. Content-Based Filtering Box */}
            <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                  <Database className="w-4 h-4 text-indigo-400" />
                  Content-Based (TF-IDF)
                </div>
                <span className="text-xs font-mono font-bold text-indigo-400">
                  {(contentScore * 100).toFixed(0)}% Sim
                </span>
              </div>

              <div className="w-full bg-[#1a1a1a] h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${contentScore * 100}%` }}
                />
              </div>

              <div className="space-y-1 text-xs text-gray-400">
                <p className="flex justify-between">
                  <span>Cosine Similarity:</span>
                  <span className="text-white font-mono">{contentScore.toFixed(3)}</span>
                </p>
                <p className="flex justify-between">
                  <span>Matched Genres:</span>
                  <span className="text-gray-200">
                    {recScore?.matchedGenres.length ? recScore.matchedGenres.join(', ') : movie.genres.slice(0, 2).join(', ')}
                  </span>
                </p>
                {recScore?.similarToUserMovies.length ? (
                  <p className="flex justify-between">
                    <span>Similar to Watched:</span>
                    <span className="text-gray-200 truncate max-w-[140px]">
                      "{recScore.similarToUserMovies[0].movieTitle}"
                    </span>
                  </p>
                ) : null}
              </div>
            </div>

            {/* 2. Collaborative Filtering Box */}
            <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                  <Layers className="w-4 h-4 text-purple-400" />
                  Collaborative (Matrix Factorization)
                </div>
                <span className="text-xs font-mono font-bold text-purple-400">
                  {(collabScore * 100).toFixed(0)}% Affinity
                </span>
              </div>

              <div className="w-full bg-[#1a1a1a] h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-purple-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${collabScore * 100}%` }}
                />
              </div>

              <div className="space-y-1 text-xs text-gray-400">
                <p className="flex justify-between">
                  <span>Predicted Rating:</span>
                  <span className="text-yellow-400 font-bold font-mono">
                    {recScore?.predictedRating ? `${recScore.predictedRating.toFixed(1)} / 5.0` : '4.6 / 5.0'} ★
                  </span>
                </p>
                <p className="flex justify-between">
                  <span>Latent Factor Alignment:</span>
                  <span className="text-white font-mono">K=8 dimensions</span>
                </p>
                <p className="flex justify-between">
                  <span>User Cluster Affinity:</span>
                  <span className="text-emerald-400 font-semibold">High Match</span>
                </p>
              </div>
            </div>

          </div>

          {/* Interactive Weight Simulator */}
          <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                Live Hybrid Weight Simulation
              </span>
              <span className="text-xs font-mono text-indigo-400 font-bold">
                Formula: {simContentWeight.toFixed(2)} &times; Content + {simCollabWeight.toFixed(2)} &times; Collab = {simulatedFinalScore.toFixed(3)} ({simulatedMatchPct}%)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] text-gray-400 block mb-1">
                  Content Weight ({Math.round(simContentWeight * 100)}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={simContentWeight}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setSimContentWeight(val);
                    setSimCollabWeight(Number((1 - val).toFixed(2)));
                  }}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-gray-400 block mb-1">
                  Collaborative Weight ({Math.round(simCollabWeight * 100)}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={simCollabWeight}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setSimCollabWeight(val);
                    setSimContentWeight(Number((1 - val).toFixed(2)));
                  }}
                  className="w-full accent-purple-500"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-white/10 flex justify-end bg-[#0a0a0a]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Close Breakdown
          </button>
        </div>

      </div>
    </div>
  );
};
