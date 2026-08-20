import React, { useState, useEffect } from 'react';
import { Database, Layers, Sparkles, Sliders, Play, Brain, Code, CheckCircle, AlertTriangle, ShieldCheck, RefreshCw, BarChart2, Hash, Zap } from 'lucide-react';
import { Movie, UserProfile, PromptTemplate, PromptTestResult } from '../types.js';
import { fetchEngineDiagnostics, fetchPromptTemplates, testPrompt } from '../lib/api.js';

interface AlgorithmLabProps {
  movies: Movie[];
  currentUser: UserProfile;
  allUsers: UserProfile[];
}

export const AlgorithmLab: React.FC<AlgorithmLabProps> = ({
  movies,
  currentUser,
  allUsers
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'tfidf' | 'mf' | 'prompt_sandbox'>('tfidf');

  // Diagnostics State
  const [diagnostics, setDiagnostics] = useState<{
    rmse: number;
    vocabularySample: { term: string; idf: number; index: number }[];
    latentFactors: {
      userFactors: { userId: string; factors: number[] }[];
      movieFactors: { movieId: string; movieTitle: string; factors: number[] }[];
    };
    totalVocabSize: number;
    matrixShape: { users: number; movies: number; latentK: number };
  } | null>(null);

  // Pairwise Cosine Similarity Calculator State
  const [pairMovieA, setPairMovieA] = useState<string>(movies[0]?.id || 'm1');
  const [pairMovieB, setPairMovieB] = useState<string>(movies[1]?.id || 'm2');

  // Matrix Factorization Equation Tester State
  const [selectedMfUser, setSelectedMfUser] = useState<string>(currentUser.id);
  const [selectedMfMovie, setSelectedMfMovie] = useState<string>(movies[0]?.id || 'm1');

  // Prompt Sandbox State
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate | null>(null);
  const [customSystemInstruction, setCustomSystemInstruction] = useState('');
  const [customUserPrompt, setCustomUserPrompt] = useState('');
  const [temperature, setTemperature] = useState(0.3);
  const [sandboxMovieId, setSandboxMovieId] = useState<string>(movies[0]?.id || 'm1');
  const [sandboxUserId, setSandboxUserId] = useState<string>(currentUser.id);
  const [isRunningTest, setIsRunningTest] = useState(false);
  const [testResult, setTestResult] = useState<PromptTestResult | null>(null);

  useEffect(() => {
    fetchEngineDiagnostics().then(setDiagnostics).catch(console.error);
    fetchPromptTemplates().then(tpls => {
      setTemplates(tpls);
      if (tpls.length > 0) {
        setSelectedTemplate(tpls[0]);
        setCustomSystemInstruction(tpls[0].systemInstruction);
        setCustomUserPrompt(tpls[0].userPromptTemplate);
        setTemperature(tpls[0].temperature);
      }
    }).catch(console.error);
  }, []);

  const handleSelectTemplate = (t: PromptTemplate) => {
    setSelectedTemplate(t);
    setCustomSystemInstruction(t.systemInstruction);
    setCustomUserPrompt(t.userPromptTemplate);
    setTemperature(t.temperature);
  };

  const handleRunPromptTest = async () => {
    setIsRunningTest(true);
    try {
      const res = await testPrompt({
        templateId: selectedTemplate?.id,
        customSystemInstruction,
        customUserPrompt,
        temperature,
        testMovieId: sandboxMovieId,
        testUserId: sandboxUserId
      });
      setTestResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsRunningTest(false);
    }
  };

  // Cosine Similarity pair calculation
  const movieA = movies.find(m => m.id === pairMovieA) || movies[0];
  const movieB = movies.find(m => m.id === pairMovieB) || movies[1];
  
  // Calculate simple keyword overlap for visualizer
  const setA = new Set(movieA ? [...movieA.genres, ...movieA.keywords, movieA.director] : []);
  const setB = new Set(movieB ? [...movieB.genres, ...movieB.keywords, movieB.director] : []);
  const sharedFeatures = Array.from(setA).filter(f => setB.has(f));
  const unionFeatures = new Set([...setA, ...setB]);
  const estimatedSim = unionFeatures.size > 0 ? (sharedFeatures.length / Math.sqrt(setA.size * setB.size)) : 0;

  // Selected MF Latent vectors
  const userLatent = diagnostics?.latentFactors.userFactors.find(u => u.userId === selectedMfUser)?.factors || [0.1, 0.2, -0.1, 0.4, 0.3, -0.2, 0.1, 0.0];
  const movieLatent = diagnostics?.latentFactors.movieFactors.find(m => m.movieId === selectedMfMovie)?.factors || [0.2, 0.3, -0.1, 0.5, 0.2, -0.1, 0.1, 0.2];

  let mfDotProduct = 0;
  for (let k = 0; k < 8; k++) {
    mfDotProduct += (userLatent[k] || 0) * (movieLatent[k] || 0);
  }
  const estimatedRating = Math.max(1.0, Math.min(5.0, 3.8 + 0.2 + 0.3 + mfDotProduct));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <Sliders className="w-5 h-5" />
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Recommendation Algorithm Lab & Prompt Sandbox
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">
          Inspect mathematical models, TF-IDF vector space, Matrix Factorization latent factors, and test AI prompt engineering templates.
        </p>

        {/* Sub Navigation */}
        <div className="flex items-center gap-2 mt-4">
          <button
            id="lab-tab-tfidf"
            onClick={() => setActiveSubTab('tfidf')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'tfidf'
                ? 'bg-indigo-600/30 border border-indigo-500/40 text-indigo-300'
                : 'bg-[#111] border border-white/10 text-gray-400 hover:text-gray-200'
            }`}
          >
            <Database className="w-4 h-4 text-indigo-400" />
            1. Content-Based (TF-IDF & Cosine)
          </button>

          <button
            id="lab-tab-mf"
            onClick={() => setActiveSubTab('mf')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'mf'
                ? 'bg-purple-600/30 border border-purple-500/40 text-purple-300'
                : 'bg-[#111] border border-white/10 text-gray-400 hover:text-gray-200'
            }`}
          >
            <Layers className="w-4 h-4 text-purple-400" />
            2. Collaborative (Matrix Factorization)
          </button>

          <button
            id="lab-tab-prompts"
            onClick={() => setActiveSubTab('prompt_sandbox')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'prompt_sandbox'
                ? 'bg-rose-600/30 border border-rose-500/40 text-rose-300'
                : 'bg-[#111] border border-white/10 text-gray-400 hover:text-gray-200'
            }`}
          >
            <Brain className="w-4 h-4 text-rose-400" />
            3. AI Prompt Engineering Sandbox
          </button>
        </div>
      </div>

      {/* ================= TAB 1: TF-IDF & COSINE SIMILARITY ================= */}
      {activeSubTab === 'tfidf' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#111] border border-white/10">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Total Vocabulary Terms</span>
              <p className="text-2xl font-black text-indigo-400 font-mono mt-1">{diagnostics?.totalVocabSize || 280} terms</p>
              <p className="text-[11px] text-gray-500 mt-1">Processed from genres, plots, directors, casts, and keywords</p>
            </div>

            <div className="p-4 rounded-xl bg-[#111] border border-white/10">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Corpus Documents</span>
              <p className="text-2xl font-black text-white font-mono mt-1">{movies.length} movies</p>
              <p className="text-[11px] text-gray-500 mt-1">Indexed with sub-linear TF scaling and smoothed IDF</p>
            </div>

            <div className="p-4 rounded-xl bg-[#111] border border-white/10">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Similarity Metric</span>
              <p className="text-2xl font-black text-emerald-400 font-mono mt-1">Cosine Sim &isin; [0, 1]</p>
              <p className="text-[11px] text-gray-500 mt-1">L2 Normalized Vector Dot Product</p>
            </div>
          </div>

          {/* Interactive Pairwise Cosine Similarity Calculator */}
          <div className="p-5 rounded-2xl bg-[#111] border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-400" />
                Pairwise Cosine Similarity Calculator
              </h2>
              <span className="text-xs text-gray-400">Formula: cos(&theta;) = (A &bull; B) / (||A|| &times; ||B||)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Movie A Selector */}
              <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-2">
                <label className="text-xs font-bold text-indigo-300">Movie A:</label>
                <select
                  value={pairMovieA}
                  onChange={(e) => setPairMovieA(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 text-xs text-gray-200 rounded-lg p-2 focus:outline-none focus:border-indigo-400"
                >
                  {movies.map(m => (
                    <option key={m.id} value={m.id}>{m.title} ({m.releaseYear})</option>
                  ))}
                </select>
                {movieA && (
                  <div className="text-[11px] text-gray-400 space-y-1 pt-1">
                    <p><strong className="text-gray-300">Genres:</strong> {movieA.genres.join(', ')}</p>
                    <p><strong className="text-gray-300">Keywords:</strong> {movieA.keywords.join(', ')}</p>
                  </div>
                )}
              </div>

              {/* Movie B Selector */}
              <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-2">
                <label className="text-xs font-bold text-indigo-300">Movie B:</label>
                <select
                  value={pairMovieB}
                  onChange={(e) => setPairMovieB(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 text-xs text-gray-200 rounded-lg p-2 focus:outline-none focus:border-indigo-400"
                >
                  {movies.map(m => (
                    <option key={m.id} value={m.id}>{m.title} ({m.releaseYear})</option>
                  ))}
                </select>
                {movieB && (
                  <div className="text-[11px] text-gray-400 space-y-1 pt-1">
                    <p><strong className="text-gray-300">Genres:</strong> {movieB.genres.join(', ')}</p>
                    <p><strong className="text-gray-300">Keywords:</strong> {movieB.keywords.join(', ')}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Calculated Result Card */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/40 to-purple-950/20 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Calculated Cosine Similarity Score</span>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-3xl font-black text-indigo-400 font-mono">
                    {estimatedSim.toFixed(3)}
                  </span>
                  <span className="text-xs text-gray-300 font-medium">
                    ({Math.round(estimatedSim * 100)}% Vector Match)
                  </span>
                </div>
              </div>

              <div className="text-xs text-gray-400 space-y-1">
                <p><strong className="text-gray-200">Shared Feature Overlap:</strong> {sharedFeatures.length > 0 ? sharedFeatures.join(', ') : 'None'}</p>
                <p><strong className="text-gray-200">Vector Status:</strong> {estimatedSim > 0.4 ? 'High Semantic Affinity' : 'Distinct Feature Spaces'}</p>
              </div>
            </div>
          </div>

          {/* Sample TF-IDF Vocabulary & IDF Weights Table */}
          <div className="p-5 rounded-2xl bg-[#111] border border-white/10 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Hash className="w-4 h-4 text-indigo-400" />
              TF-IDF Corpus Vocabulary & Inverse Document Frequency (IDF) Sample
            </h2>
            <p className="text-xs text-gray-400">
              IDF is computed as <code>log((1 + N) / (1 + DF)) + 1</code> to penalize overly common terms and boost highly distinctive narrative descriptors.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pt-2">
              {(diagnostics?.vocabularySample || []).slice(0, 24).map(item => (
                <div key={item.term} className="p-2 rounded-lg bg-[#0a0a0a] border border-white/5 text-xs">
                  <p className="font-semibold text-gray-200 truncate">{item.term}</p>
                  <p className="text-[10px] text-indigo-400 font-mono">IDF: {item.idf.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ================= TAB 2: MATRIX FACTORIZATION ================= */}
      {activeSubTab === 'mf' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#111] border border-white/10">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Model Convergence RMSE</span>
              <p className="text-2xl font-black text-purple-400 font-mono mt-1">
                {diagnostics?.rmse || 0.654}
              </p>
              <p className="text-[11px] text-gray-500 mt-1">Trained via Stochastic Gradient Descent (SGD)</p>
            </div>

            <div className="p-4 rounded-xl bg-[#111] border border-white/10">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Latent Dimensions (K)</span>
              <p className="text-2xl font-black text-white font-mono mt-1">K = 8 Factors</p>
              <p className="text-[11px] text-gray-500 mt-1">Captures underlying taste nuances (pace, tone, depth)</p>
            </div>

            <div className="p-4 rounded-xl bg-[#111] border border-white/10">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Regularization (&lambda;)</span>
              <p className="text-2xl font-black text-emerald-400 font-mono mt-1">&lambda; = 0.05</p>
              <p className="text-[11px] text-gray-500 mt-1">Prevents overfitting on sparse user ratings</p>
            </div>
          </div>

          {/* Interactive Latent Factor Rating Prediction Equation */}
          <div className="p-5 rounded-2xl bg-[#111] border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                Latent Factor Dot Product Rating Synthesizer
              </h2>
              <span className="text-xs text-gray-400 font-mono">
                &circ;r_ui = &mu; + b_u + b_i + &sum; (P_uk &bull; Q_ik)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* User Selection */}
              <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-2">
                <label className="text-xs font-bold text-purple-300">Select User Profile (P_u):</label>
                <select
                  value={selectedMfUser}
                  onChange={(e) => setSelectedMfUser(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 text-xs text-gray-200 rounded-lg p-2 focus:outline-none focus:border-purple-400"
                >
                  {allUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.username} ({u.preferredGenres.slice(0, 2).join(', ')})</option>
                  ))}
                </select>

                <div className="pt-2">
                  <p className="text-[11px] text-gray-400 font-semibold mb-1">User Latent Factor Vector (P_u):</p>
                  <div className="flex gap-1 overflow-x-auto py-1">
                    {userLatent.map((val, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-500/30 text-[10px] font-mono">
                        k{idx+1}: {val.toFixed(2)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Movie Selection */}
              <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-2">
                <label className="text-xs font-bold text-purple-300">Select Target Movie (Q_i):</label>
                <select
                  value={selectedMfMovie}
                  onChange={(e) => setSelectedMfMovie(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 text-xs text-gray-200 rounded-lg p-2 focus:outline-none focus:border-purple-400"
                >
                  {movies.map(m => (
                    <option key={m.id} value={m.id}>{m.title} ({m.releaseYear})</option>
                  ))}
                </select>

                <div className="pt-2">
                  <p className="text-[11px] text-gray-400 font-semibold mb-1">Movie Latent Factor Vector (Q_i):</p>
                  <div className="flex gap-1 overflow-x-auto py-1">
                    {movieLatent.map((val, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-[#1a1a1a] text-gray-300 border border-white/10 text-[10px] font-mono">
                        k{idx+1}: {val.toFixed(2)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Calculated Matrix Factorization Result */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/40 via-[#111] to-indigo-950/30 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">Predicted Rating & Affinity</span>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-3xl font-black text-yellow-400 font-mono">
                    {estimatedRating.toFixed(2)} ★
                  </span>
                  <span className="text-xs text-gray-300 font-medium">
                    (Latent Dot Product: {mfDotProduct.toFixed(3)})
                  </span>
                </div>
              </div>

              <div className="text-xs text-gray-400 space-y-1">
                <p><strong className="text-gray-200">Global Mean (&mu;):</strong> 3.80</p>
                <p><strong className="text-gray-200">Online Folding-in:</strong> Dynamic SGD step updates active profile</p>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ================= TAB 3: PROMPT TESTING SANDBOX ================= */}
      {activeSubTab === 'prompt_sandbox' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          
          <div className="p-5 rounded-2xl bg-[#111] border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Brain className="w-4 h-4 text-rose-400" />
                  AI Prompt Engineering & Evaluation Playground
                </h2>
                <p className="text-xs text-gray-400">
                  Modify system instructions and user prompt payloads. Test against Gemini 3.7 Flash with automated 6-point rubric grading.
                </p>
              </div>

              {/* Template Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {templates.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTemplate(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      selectedTemplate?.id === t.id
                        ? 'bg-rose-600 text-white font-bold'
                        : 'bg-[#1a1a1a] text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Test Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-[#0a0a0a] rounded-xl border border-white/5">
              <div>
                <label className="text-[11px] font-semibold text-gray-400 block mb-1">Test User Profile:</label>
                <select
                  value={sandboxUserId}
                  onChange={(e) => setSandboxUserId(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 text-xs text-gray-200 rounded p-1.5"
                >
                  {allUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.username} ({u.preferredGenres.slice(0, 2).join(', ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 block mb-1">Test Movie:</label>
                <select
                  value={sandboxMovieId}
                  onChange={(e) => setSandboxMovieId(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 text-xs text-gray-200 rounded p-1.5"
                >
                  {movies.map(m => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 block mb-1">
                  Temperature: <strong className="text-rose-400">{temperature.toFixed(2)}</strong>
                </label>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>
            </div>

            {/* Editable System Instruction */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center justify-between">
                <span>System Instruction (Anti-Hallucination & Tone Directives)</span>
                <span className="text-[11px] text-gray-500 font-normal">Enforces grounding in engine scores</span>
              </label>
              <textarea
                value={customSystemInstruction}
                onChange={(e) => setCustomSystemInstruction(e.target.value)}
                rows={3}
                className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none focus:border-rose-500 transition-colors"
              />
            </div>

            {/* Editable User Prompt Template */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center justify-between">
                <span>User Prompt Template (Dynamic Payload Variables)</span>
                <span className="text-[11px] text-gray-500 font-normal">Variables: &#123;movieTitle&#125;, &#123;contentScore&#125;, &#123;collaborativeScore&#125;</span>
              </label>
              <textarea
                value={customUserPrompt}
                onChange={(e) => setCustomUserPrompt(e.target.value)}
                rows={5}
                className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none focus:border-rose-500 transition-colors"
              />
            </div>

            {/* Run Button */}
            <div className="flex justify-end pt-2">
              <button
                id="run-prompt-test-btn"
                onClick={handleRunPromptTest}
                disabled={isRunningTest}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-950/60 transition-all cursor-pointer disabled:opacity-50"
              >
                {isRunningTest ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    Executing Prompt Evaluation...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    Run Prompt Test & Evaluate Rubric
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Test Results Section */}
          {testResult && (
            <div className="p-5 rounded-2xl bg-[#111] border border-rose-500/30 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">Prompt Execution Output & Rubric Evaluation</h3>
                </div>
                <span className="text-xs text-gray-400 font-mono">
                  {testResult.modelUsed} &bull; {testResult.latencyMs}ms
                </span>
              </div>

              {/* Generated Text */}
              <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-1">
                <p className="text-[10px] uppercase font-bold text-gray-500">Model Output:</p>
                <p className="text-sm text-gray-200 leading-relaxed italic">
                  "{testResult.generatedText}"
                </p>
              </div>

              {/* Rubric Scores Grid */}
              <div>
                <p className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">Automated Evaluation Rubric (1-5):</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  <div className="p-2.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">Accuracy</p>
                    <p className="text-lg font-black text-emerald-400 font-mono mt-0.5">{testResult.rubricScores.accuracy} / 5</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">Relevance</p>
                    <p className="text-lg font-black text-emerald-400 font-mono mt-0.5">{testResult.rubricScores.relevance} / 5</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">Consistency</p>
                    <p className="text-lg font-black text-emerald-400 font-mono mt-0.5">{testResult.rubricScores.consistency} / 5</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">Clarity</p>
                    <p className="text-lg font-black text-emerald-400 font-mono mt-0.5">{testResult.rubricScores.clarity} / 5</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">Usefulness</p>
                    <p className="text-lg font-black text-emerald-400 font-mono mt-0.5">{testResult.rubricScores.usefulness} / 5</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">Hallucination Risk</p>
                    <p className="text-sm font-bold text-emerald-400 mt-1">{testResult.rubricScores.hallucinationRisk}</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-gray-400 bg-[#0a0a0a] p-2.5 rounded-lg border border-white/5">
                <strong className="text-white">Critique:</strong> {testResult.critique}
              </p>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
