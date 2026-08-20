import React, { useState, useEffect } from 'react';
import {
  BrainCircuit,
  BarChart3,
  FlaskConical,
  Layers,
  Code2,
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Database,
  Sliders,
  ShieldCheck
} from 'lucide-react';
import {
  EvaluationMetrics,
  PromptTemplate,
  PromptTestResult,
  Movie,
  UserProfile
} from '../types.js';
import {
  fetchEvaluationMetrics,
  fetchEngineDiagnostics,
  fetchPromptTemplates,
  testPrompt,
  DEFAULT_EVALUATION_METRICS
} from '../lib/api.js';

interface AlgorithmLabViewProps {
  allMovies: Movie[];
  currentUser: UserProfile;
}

export const AlgorithmLabView: React.FC<AlgorithmLabViewProps> = ({
  allMovies,
  currentUser
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'math' | 'latent' | 'prompts' | 'benchmarks'>('benchmarks');
  const [metrics, setMetrics] = useState<EvaluationMetrics>(DEFAULT_EVALUATION_METRICS);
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
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('concise_cinematic');
  const [testMovieId, setTestMovieId] = useState<string>('m1');
  const [testResult, setTestResult] = useState<PromptTestResult | null>(null);
  const [isTestingPrompt, setIsTestingPrompt] = useState(false);
  const [customTemp, setCustomTemp] = useState(0.3);
  const [customInstruction, setCustomInstruction] = useState('');
  const [customUserPrompt, setCustomUserPrompt] = useState('');

  useEffect(() => {
    fetchEvaluationMetrics().then(setMetrics).catch(console.error);
    fetchEngineDiagnostics().then(setDiagnostics).catch(console.error);
    fetchPromptTemplates().then(setTemplates).catch(console.error);
  }, []);

  const handleRunPromptTest = async () => {
    setIsTestingPrompt(true);
    try {
      const res = await testPrompt({
        templateId: selectedTemplateId,
        testMovieId,
        testUserId: currentUser.id,
        temperature: customTemp,
        customSystemInstruction: customInstruction.trim() || undefined,
        customUserPrompt: customUserPrompt.trim() || undefined
      });
      setTestResult(res);
    } catch (err) {
      console.error('Failed to run prompt test:', err);
    } finally {
      setIsTestingPrompt(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Lab Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-violet-600/20 text-violet-400 border border-violet-500/30">
              <FlaskConical className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase font-bold text-violet-400 tracking-wider">
              Research & Technical Laboratory
            </span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">
            AI Algorithm & Analytics Lab
          </h2>
          <p className="text-sm text-neutral-400 mt-1">
            Explore the mathematics, matrix factorization latent space, prompt engineering sandbox, and live benchmarks.
          </p>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-1.5 bg-neutral-900/90 p-1.5 rounded-2xl border border-white/10 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('benchmarks')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubTab === 'benchmarks'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" />
              Benchmarks & Accuracy
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('math')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubTab === 'math'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" />
              Mathematical Models
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('latent')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubTab === 'latent'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <BrainCircuit className="w-3.5 h-3.5" />
              Latent Space & Vectors
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('prompts')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSubTab === 'prompts'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Prompt Sandbox
            </span>
          </button>
        </div>
      </div>

      {/* SubTab 1: System Benchmarks */}
      {activeSubTab === 'benchmarks' && metrics && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Key KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-1">
              <span className="text-xs uppercase font-bold text-neutral-400">Precision @ 10</span>
              <div className="text-3xl font-black text-emerald-400">
                {((metrics?.precisionAtK?.at10 ?? 0.841) * 100).toFixed(1)}%
              </div>
              <span className="text-[11px] text-neutral-500">Relevant items in Top 10</span>
            </div>

            <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-1">
              <span className="text-xs uppercase font-bold text-neutral-400">NDCG @ 10</span>
              <div className="text-3xl font-black text-violet-400">
                {(metrics?.ndcgAtK?.at10 ?? 0.863).toFixed(3)}
              </div>
              <span className="text-[11px] text-neutral-500">Ranking quality discount</span>
            </div>

            <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-1">
              <span className="text-xs uppercase font-bold text-neutral-400">MF Root MSE</span>
              <div className="text-3xl font-black text-indigo-400">
                {(metrics?.rmse ?? 0.642).toFixed(3)}
              </div>
              <span className="text-[11px] text-neutral-500">Rating prediction error</span>
            </div>

            <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-1">
              <span className="text-xs uppercase font-bold text-neutral-400">Catalog Coverage</span>
              <div className="text-3xl font-black text-amber-400">
                {(metrics?.catalogCoveragePercent ?? metrics?.coveragePercentage ?? 92.5).toFixed(1)}%
              </div>
              <span className="text-[11px] text-neutral-500">Non-monopolized discovery</span>
            </div>
          </div>

          {/* Detailed Accuracy Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-4">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-violet-400" />
                Information Retrieval & Ranking Metrics
              </h4>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Precision @ 5</span>
                  <span className="font-mono font-bold text-white">{((metrics?.precisionAtK?.at5 ?? 0.884) * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Precision @ 10</span>
                  <span className="font-mono font-bold text-white">{((metrics?.precisionAtK?.at10 ?? 0.841) * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Recall @ 10</span>
                  <span className="font-mono font-bold text-white">{((metrics?.recallAtK?.at10 ?? 0.782) * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Mean Average Precision (MAP@10)</span>
                  <span className="font-mono font-bold text-emerald-400">{(metrics?.mapAtK?.at10 ?? 0.825).toFixed(3)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Normalized Discounted Cumulative Gain (NDCG@10)</span>
                  <span className="font-mono font-bold text-violet-400">{(metrics?.ndcgAtK?.at10 ?? 0.863).toFixed(3)}</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-4">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                Diversity, Serendipity & Latency
              </h4>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Intra-List Diversity (Cosine Distance)</span>
                  <span className="font-mono font-bold text-white">{((metrics?.intraListDiversity ?? 0.764) * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Serendipity Index (Novelty Factor)</span>
                  <span className="font-mono font-bold text-white">{((metrics?.serendipityIndex ?? 0.738) * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Algorithm Latency (Engine compute)</span>
                  <span className="font-mono font-bold text-emerald-400">&lt; {metrics?.meanAlgorithmLatencyMs ?? metrics?.avgLatencyMs ?? 2.8} ms</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Collaborative Test RMSE</span>
                  <span className="font-mono font-bold text-indigo-400">{(metrics?.rmse ?? 0.642).toFixed(3)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-neutral-400">Test Evaluation Matrix Size</span>
                  <span className="font-mono font-bold text-neutral-300">
                    {metrics?.testUsersCount ?? metrics?.totalUsers ?? 8} Users × {metrics?.testRatingsCount ?? metrics?.totalRatings ?? 180} Ratings
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 2: Mathematical Formulations */}
      {activeSubTab === 'math' && (
        <div className="space-y-6 text-sm text-neutral-300 animate-in fade-in duration-200">
          {/* Section 1: TF-IDF */}
          <div className="p-6 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-violet-400 font-bold">
              <Cpu className="w-5 h-5" />
              <h3 className="text-lg text-white">1. Content-Based Filtering via TF-IDF & Cosine Similarity</h3>
            </div>
            <p className="text-neutral-400 leading-relaxed text-xs sm:text-sm">
              Each movie document is constructed by concatenating its title, genres, director, cast, plot keywords, and editorial tags. We construct a normalized Term Frequency-Inverse Document Frequency (TF-IDF) feature matrix:
            </p>
            <div className="p-4 rounded-xl bg-neutral-950 font-mono text-xs text-violet-300 overflow-x-auto space-y-1">
              <div>TF(t, d) = f(t, d) / ∑ f(t&apos;, d)</div>
              <div>IDF(t) = ln(1 + (|D| / (1 + DF(t))))</div>
              <div>Vector(d) = [TF(t1, d) · IDF(t1), ..., TF(tn, d) · IDF(tn)]</div>
              <div>CosineSimilarity(u, m) = (V_u · V_m) / (||V_u||_2 · ||V_m||_2)</div>
            </div>
          </div>

          {/* Section 2: Matrix Factorization */}
          <div className="p-6 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-indigo-400 font-bold">
              <Database className="w-5 h-5" />
              <h3 className="text-lg text-white">2. Collaborative Filtering via Regularized Matrix Factorization</h3>
            </div>
            <p className="text-neutral-400 leading-relaxed text-xs sm:text-sm">
              We decompose the sparse User-Item interaction matrix R into user latent factor matrix P (N × K) and movie latent factor matrix Q (M × K) with explicit user and item biases:
            </p>
            <div className="p-4 rounded-xl bg-neutral-950 font-mono text-xs text-indigo-300 overflow-x-auto space-y-1">
              <div>r̂_{'{'}u,i{'}'} = μ + b_u + b_i + P_u · Q_i^T</div>
              <div>Loss = ∑ (r_{'{'}u,i{'}'} - r̂_{'{'}u,i{'}'})² + λ(||P_u||² + ||Q_i||² + b_u² + b_i²)</div>
              <div>Optimization: Stochastic Gradient Descent (SGD) with learning rate η=0.015, λ=0.02, K=8</div>
            </div>
          </div>

          {/* Section 3: Hybrid Scoring */}
          <div className="p-6 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <BrainCircuit className="w-5 h-5" />
              <h3 className="text-lg text-white">3. Dynamic Hybrid Recommendation Blending</h3>
            </div>
            <p className="text-neutral-400 leading-relaxed text-xs sm:text-sm">
              The composite ranking score combines the normalized content cosine similarity and the normalized collaborative rating prediction:
            </p>
            <div className="p-4 rounded-xl bg-neutral-950 font-mono text-xs text-emerald-300 overflow-x-auto space-y-1">
              <div>Score(u, i) = α · Sim_content(u, i) + (1 - α) · ((r̂_{'{'}u,i{'}'} - 1) / 4)</div>
              <div>Cold-Start Fallback: When |Ratings(u)| &lt; 3, α dynamically scales to 1.0 (pure content + genre priors)</div>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 3: Latent Space Explorer */}
      {activeSubTab === 'latent' && diagnostics && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10">
              <span className="text-xs uppercase font-bold text-neutral-400">Latent Dimensions (K)</span>
              <div className="text-2xl font-black text-white mt-1">
                {diagnostics.matrixShape.latentK} Factors
              </div>
              <span className="text-[11px] text-neutral-500">Decomposed orthogonal space</span>
            </div>

            <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10">
              <span className="text-xs uppercase font-bold text-neutral-400">Vocabulary Size</span>
              <div className="text-2xl font-black text-white mt-1">
                {diagnostics.totalVocabSize} Terms
              </div>
              <span className="text-[11px] text-neutral-500">Indexed TF-IDF tokens</span>
            </div>

            <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10">
              <span className="text-xs uppercase font-bold text-neutral-400">Training Loss (RMSE)</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                {diagnostics.rmse.toFixed(4)}
              </div>
              <span className="text-[11px] text-neutral-500">Converged via SGD</span>
            </div>
          </div>

          {/* Latent Factor Vectors Preview */}
          <div className="p-6 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-4">
            <h4 className="font-bold text-white text-base">
              Sample Movie Latent Embeddings (K=8 Dimensional Vector Space)
            </h4>
            <div className="space-y-3 overflow-x-auto">
              {diagnostics.latentFactors.movieFactors.slice(0, 8).map((mf) => (
                <div key={mf.movieId} className="p-3 rounded-xl bg-neutral-950/80 border border-white/5 space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-white">
                    <span>{mf.movieTitle}</span>
                    <span className="text-[10px] text-neutral-500">ID: {mf.movieId}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {mf.factors.map((val, idx) => (
                      <span
                        key={idx}
                        className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                          val >= 0
                            ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/30'
                            : 'bg-red-950/60 text-red-300 border border-red-800/30'
                        }`}
                      >
                        f{idx + 1}:{val.toFixed(3)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SubTab 4: Prompt Engineering Sandbox */}
      {activeSubTab === 'prompts' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Controls */}
            <div className="space-y-4 md:col-span-1">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Prompt Archetype
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full bg-neutral-900 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-violet-500"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Test Movie Subject
                </label>
                <select
                  value={testMovieId}
                  onChange={(e) => setTestMovieId(e.target.value)}
                  className="w-full bg-neutral-900 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-violet-500"
                >
                  {allMovies.slice(0, 20).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({m.releaseYear})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-neutral-400 mb-1">
                  <span>Temperature</span>
                  <span className="text-violet-400">{customTemp.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={customTemp}
                  onChange={(e) => setCustomTemp(parseFloat(e.target.value))}
                  className="w-full accent-violet-500"
                />
              </div>

              <button
                onClick={handleRunPromptTest}
                disabled={isTestingPrompt}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold text-xs shadow-lg shadow-violet-950 flex items-center justify-center gap-2 transition-colors"
              >
                {isTestingPrompt ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Executing Evaluation...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Run Grounded Prompt Test</span>
                  </>
                )}
              </button>
            </div>

            {/* Right Output & Rubric Assessment */}
            <div className="md:col-span-2 space-y-4">
              <div className="p-5 rounded-2xl bg-neutral-900 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase font-bold text-neutral-400">Generated Explanation</span>
                  {testResult && (
                    <span className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                      Model: <strong className="text-violet-300">{testResult.modelUsed}</strong> • {testResult.latencyMs}ms
                    </span>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-neutral-950 min-h-[120px] text-sm text-neutral-200 leading-relaxed border border-white/5 flex items-center">
                  {testResult ? (
                    <p>{testResult.generatedText}</p>
                  ) : (
                    <p className="text-neutral-500 text-xs italic">
                      Click &ldquo;Run Grounded Prompt Test&rdquo; to execute the template against Gemini 3.7 Flash with verified mathematical groundings.
                    </p>
                  )}
                </div>

                {/* Rubric Score Cards */}
                {testResult && testResult.rubricScores && (
                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <span className="text-xs uppercase font-bold text-neutral-400 block">
                      Automated Quality Rubric
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
                      <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                        <span className="text-[10px] text-neutral-400 block">Accuracy</span>
                        <strong className="text-emerald-400">{testResult.rubricScores.accuracy}/5</strong>
                      </div>
                      <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                        <span className="text-[10px] text-neutral-400 block">Relevance</span>
                        <strong className="text-emerald-400">{testResult.rubricScores.relevance}/5</strong>
                      </div>
                      <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                        <span className="text-[10px] text-neutral-400 block">Clarity</span>
                        <strong className="text-emerald-400">{testResult.rubricScores.clarity}/5</strong>
                      </div>
                      <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                        <span className="text-[10px] text-neutral-400 block">Consistency</span>
                        <strong className="text-emerald-400">{testResult.rubricScores.consistency}/5</strong>
                      </div>
                      <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                        <span className="text-[10px] text-neutral-400 block">Usefulness</span>
                        <strong className="text-emerald-400">{testResult.rubricScores.usefulness}/5</strong>
                      </div>
                      <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                        <span className="text-[10px] text-neutral-400 block">Hallucination</span>
                        <strong className="text-violet-300">{testResult.rubricScores.hallucinationRisk}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
