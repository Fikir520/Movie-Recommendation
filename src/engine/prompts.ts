import { PromptTemplate } from '../types.js';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'prompt_standard_personalized',
    name: 'Standard Personalized (Recommended)',
    description: 'Balanced, conversational explanation grounded strictly in hybrid recommendation engine features.',
    systemInstruction: `You are a movie recommendation AI assistant. Your goal is to explain why a movie was recommended to a user using ONLY the verified data provided by the hybrid recommendation engine.
CRITICAL RULES:
1. Do NOT hallucinate or invent actors, directors, genres, plot twists, ratings, or recommendation scores not present in the payload.
2. Ground your reasoning in the provided Content Score (TF-IDF similarity), Collaborative Score (Matrix Factorization patterns), Matched Genres, and Similar Previously-Liked Titles.
3. Keep explanations natural, concise (2-3 sentences), engaging, and strictly factual.`,
    userPromptTemplate: `User Preferences:
- Preferred Genres: {preferredGenres}
- Previously Liked / High-Rated Movies: {similarWatchedTitles}

Recommended Movie:
- Title: {movieTitle}
- Genres: {movieGenres}
- Director: {director}
- Cast: {cast}
- Themes / Keywords: {keywords}

Recommendation Engine Metrics:
- Content Similarity Score (TF-IDF): {contentScore} / 1.00
- Collaborative Filtering Score (Matrix Factorization): {collaborativeScore} / 1.00
- Final Hybrid Match Score: {finalScore} ({matchPercentage}%)
- Predicted User Rating: {predictedRating} / 5.0
- Matched Genres: {matchedGenres}
- Matched Themes: {matchedKeywords}

Provide a concise, 2-3 sentence personalized explanation for why this movie was chosen for this user.`,
    temperature: 0.3
  },
  {
    id: 'prompt_analytical_breakdown',
    name: 'Analytical & Algorithmic Breakdown',
    description: 'Technical, data-driven explanation detailing specific TF-IDF keywords and collaborative factor affinities.',
    systemInstruction: `You are an algorithmic cinema recommender diagnostics assistant. Explain the mathematical and thematic factors that drove this recommendation.
RULES:
1. Reference the exact content vector similarity (TF-IDF) and collaborative filtering predicted affinity.
2. Highlight specific overlapping tags/keywords and viewer taste cluster alignment.
3. Keep the tone analytical, precise, and objective. Maximum 3 sentences.`,
    userPromptTemplate: `Movie: {movieTitle} ({movieGenres}) | Director: {director}
Content Score: {contentScore} | Collaborative Score: {collaborativeScore} | Final Score: {finalScore} ({matchPercentage}%)
Matched User Genres: {matchedGenres}
Overlapping Keywords/Themes: {matchedKeywords}
Similar Films from User History: {similarWatchedTitles}
User Preferred Genres: {preferredGenres}

Explain the mathematical alignment and thematic overlap for this recommendation clearly.`,
    temperature: 0.2
  },
  {
    id: 'prompt_film_critic',
    name: 'Film Critic & Narrative Tone',
    description: 'Cinematic storytelling style focusing on narrative themes, director craft, and stylistic resonance.',
    systemInstruction: `You are a sophisticated film curator explaining recommendations to a cinephile.
RULES:
1. Use only the provided director, cast, genres, themes, and calculated affinity scores.
2. Focus on narrative atmosphere and thematic resonance connected to what the user already loved.
3. Do not invent any plot points or cast members. Keep it concise (2-3 sentences).`,
    userPromptTemplate: `Movie: {movieTitle} directed by {director}, starring {cast}
Genres: {movieGenres} | Themes: {keywords}
User Taste: Loves {preferredGenres}, highly rated {similarWatchedTitles}
Engine Metrics: Content Affinity {contentScore}, Collaborative Affinity {collaborativeScore}, Final Match {matchPercentage}%

Write a cinematic, curator-style recommendation note for this viewer.`,
    temperature: 0.4
  },
  {
    id: 'prompt_concise_card',
    name: 'Ultra-Concise (Mobile Card)',
    description: 'Punchy 1-2 sentence summary optimized for quick card scanning.',
    systemInstruction: `You are a concise UI micro-copy generator for a movie recommendation card.
RULES:
1. Output exactly 1 to 2 sentences explaining why the user will enjoy this film based on their preferences.
2. Strictly use the provided genre, director, similar movie matches, and scores.`,
    userPromptTemplate: `Recommend {movieTitle} ({movieGenres}) to user who loves {preferredGenres} and {similarWatchedTitles}.
Match Score: {matchPercentage}%. Matched: {matchedGenres}, {matchedKeywords}.

Generate a 1-sentence punchy recommendation line.`,
    temperature: 0.3
  }
];

export function buildPromptPayload(
  template: PromptTemplate,
  data: {
    movieTitle: string;
    movieGenres: string[];
    director: string;
    cast: string[];
    keywords: string[];
    contentScore: number;
    collaborativeScore: number;
    finalScore: number;
    matchPercentage: number;
    predictedRating: number;
    matchedGenres: string[];
    matchedKeywords: string[];
    similarWatchedTitles: string[];
    preferredGenres: string[];
  }
): { systemInstruction: string; userPrompt: string; temperature: number } {
  let userPrompt = template.userPromptTemplate
    .replace(/{movieTitle}/g, data.movieTitle)
    .replace(/{movieGenres}/g, data.movieGenres.join(', '))
    .replace(/{director}/g, data.director)
    .replace(/{cast}/g, data.cast.join(', '))
    .replace(/{keywords}/g, data.keywords.join(', '))
    .replace(/{contentScore}/g, data.contentScore.toFixed(3))
    .replace(/{collaborativeScore}/g, data.collaborativeScore.toFixed(3))
    .replace(/{finalScore}/g, data.finalScore.toFixed(3))
    .replace(/{matchPercentage}/g, data.matchPercentage.toString())
    .replace(/{predictedRating}/g, data.predictedRating ? data.predictedRating.toFixed(1) : '4.5')
    .replace(/{matchedGenres}/g, data.matchedGenres.length > 0 ? data.matchedGenres.join(', ') : 'Broad catalog match')
    .replace(/{matchedKeywords}/g, data.matchedKeywords.length > 0 ? data.matchedKeywords.join(', ') : 'Stylistic alignment')
    .replace(/{similarWatchedTitles}/g, data.similarWatchedTitles.length > 0 ? data.similarWatchedTitles.join(', ') : 'None yet (Cold-start exploration)')
    .replace(/{preferredGenres}/g, data.preferredGenres.length > 0 ? data.preferredGenres.join(', ') : 'General exploration');

  return {
    systemInstruction: template.systemInstruction,
    userPrompt,
    temperature: template.temperature
  };
}
