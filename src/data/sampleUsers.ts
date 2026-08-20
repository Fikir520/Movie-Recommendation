import { UserProfile, UserRating } from '../types.js';

export const SAMPLE_USERS: UserProfile[] = [
  {
    id: 'user_scifi_nolan',
    username: 'alex_quantum',
    email: 'alex.quantum@cinematch.ai',
    preferredGenres: ['Science Fiction', 'Adventure', 'Mystery'],
    selectedFavoriteMovieIds: ['m1', 'm2', 'm4'],
    ratings: {
      'm1': 5, // Interstellar
      'm2': 5, // Inception
      'm3': 4.5, // Blade Runner 2049
      'm4': 5, // Dune: Part Two
      'm5': 5, // Dark Knight
      'm6': 4.5, // Arrival
      'm7': 4.5, // The Matrix
      'm8': 4.5, // Oppenheimer
      'm23': 5, // The Prestige
      'm24': 4, // Ex Machina
      'm25': 4.5, // The Martian
      'm15': 4, // Alien
      'm10': 3, // Pulp Fiction
      'm18': 3, // Grand Budapest
      'm19': 2.5, // La La Land
      'm16': 3.5 // The Shining
    },
    favorites: ['m1', 'm2', 'm4', 'm23'],
    likes: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm23', 'm24', 'm25'],
    watchHistory: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm10', 'm15', 'm16', 'm18', 'm19', 'm23', 'm24', 'm25'],
    isNewUser: false
  },
  {
    id: 'user_thriller_crime',
    username: 'sarah_detective',
    email: 'sarah.noir@cinematch.ai',
    preferredGenres: ['Crime', 'Mystery', 'Thriller', 'Drama'],
    selectedFavoriteMovieIds: ['m5', 'm20', 'm21'],
    ratings: {
      'm5': 5, // Dark Knight
      'm10': 5, // Pulp Fiction
      'm11': 5, // Parasite
      'm20': 5, // Se7en
      'm21': 4.5, // Fight Club
      'm22': 5, // Zodiac
      'm28': 4.5, // Knives Out
      'm32': 5, // Shutter Island
      'm33': 5, // GoodFellas
      'm36': 4.5, // The Social Network
      'm17': 4.5, // Get Out
      'm2': 4, // Inception
      'm8': 4.5, // Oppenheimer
      'm12': 4.5, // Whiplash
      'm13': 2, // Spirited Away
      'm34': 2.5 // Coco
    },
    favorites: ['m20', 'm22', 'm32', 'm11', 'm33'],
    likes: ['m5', 'm10', 'm11', 'm20', 'm21', 'm22', 'm28', 'm32', 'm33', 'm36', 'm17'],
    watchHistory: ['m2', 'm5', 'm8', 'm10', 'm11', 'm12', 'm13', 'm17', 'm20', 'm21', 'm22', 'm28', 'm32', 'm33', 'm34', 'm36'],
    isNewUser: false
  },
  {
    id: 'user_animation_whimsy',
    username: 'maya_animator',
    email: 'maya.art@cinematch.ai',
    preferredGenres: ['Animation', 'Fantasy', 'Family', 'Adventure'],
    selectedFavoriteMovieIds: ['m13', 'm14', 'm31'],
    ratings: {
      'm13': 5, // Spirited Away
      'm14': 5, // Into the Spider-Verse
      'm31': 5, // Princess Mononoke
      'm34': 5, // Coco
      'm38': 5, // Across Spider-Verse
      'm40': 4.5, // Wonka
      'm18': 4.5, // Grand Budapest Hotel
      'm19': 4.5, // La La Land
      'm9': 5, // EEAAO
      'm29': 5, // LOTR Fellowship
      'm1': 3.5, // Interstellar
      'm15': 1.5, // Alien
      'm16': 1.5, // The Shining
      'm20': 2 // Se7en
    },
    favorites: ['m13', 'm14', 'm31', 'm34', 'm38', 'm9'],
    likes: ['m13', 'm14', 'm31', 'm34', 'm38', 'm40', 'm18', 'm19', 'm9', 'm29'],
    watchHistory: ['m1', 'm9', 'm13', 'm14', 'm15', 'm16', 'm18', 'm19', 'm20', 'm29', 'm31', 'm34', 'm38', 'm40'],
    isNewUser: false
  },
  {
    id: 'user_horror_tension',
    username: 'marcus_nightmare',
    email: 'marcus.fright@cinematch.ai',
    preferredGenres: ['Horror', 'Thriller', 'Mystery'],
    selectedFavoriteMovieIds: ['m15', 'm16', 'm17'],
    ratings: {
      'm15': 5, // Alien
      'm16': 5, // The Shining
      'm17': 5, // Get Out
      'm35': 4.5, // A Quiet Place
      'm39': 4.5, // Alien: Romulus
      'm20': 4.5, // Se7en
      'm32': 4.5, // Shutter Island
      'm3': 4, // Blade Runner 2049
      'm24': 4, // Ex Machina
      'm11': 4.5, // Parasite
      'm19': 1.5, // La La Land
      'm34': 2, // Coco
      'm40': 2 // Wonka
    },
    favorites: ['m15', 'm16', 'm17', 'm35', 'm39'],
    likes: ['m15', 'm16', 'm17', 'm35', 'm39', 'm20', 'm32', 'm11'],
    watchHistory: ['m3', 'm11', 'm15', 'm16', 'm17', 'm19', 'm20', 'm24', 'm32', 'm34', 'm35', 'm39', 'm40'],
    isNewUser: false
  },
  {
    id: 'user_cold_start',
    username: 'elena_newcomer',
    email: 'elena.guest@cinematch.ai',
    preferredGenres: ['Science Fiction', 'Adventure'],
    selectedFavoriteMovieIds: ['m1'], // Cold start: Only selected 1 initial favorite movie during onboarding
    ratings: {},
    favorites: ['m1'],
    likes: ['m1'],
    watchHistory: [],
    isNewUser: true
  }
];

// Additional synthetic ratings to enrich the Collaborative Filtering Matrix
export const SYNTHETIC_BACKGROUND_RATINGS: UserRating[] = [
  // User U6: Sci-fi & Action
  { userId: 'u_06', movieId: 'm1', rating: 5, timestamp: 1672531199 },
  { userId: 'u_06', movieId: 'm2', rating: 5, timestamp: 1672531200 },
  { userId: 'u_06', movieId: 'm4', rating: 5, timestamp: 1672531201 },
  { userId: 'u_06', movieId: 'm7', rating: 4, timestamp: 1672531202 },
  { userId: 'u_06', movieId: 'm25', rating: 4.5, timestamp: 1672531203 },
  { userId: 'u_06', movieId: 'm26', rating: 4.5, timestamp: 1672531204 },
  { userId: 'u_06', movieId: 'm19', rating: 2, timestamp: 1672531205 },

  // User U7: Prestige Drama & Biographies
  { userId: 'u_07', movieId: 'm8', rating: 5, timestamp: 1672531206 },
  { userId: 'u_07', movieId: 'm11', rating: 4.5, timestamp: 1672531207 },
  { userId: 'u_07', movieId: 'm12', rating: 5, timestamp: 1672531208 },
  { userId: 'u_07', movieId: 'm36', rating: 5, timestamp: 1672531209 },
  { userId: 'u_07', movieId: 'm37', rating: 4.5, timestamp: 1672531210 },
  { userId: 'u_07', movieId: 'm30', rating: 4.5, timestamp: 1672531211 },
  { userId: 'u_07', movieId: 'm33', rating: 4.5, timestamp: 1672531212 },
  { userId: 'u_07', movieId: 'm14', rating: 3, timestamp: 1672531213 },

  // User U8: Fantasy & Grand Adventures
  { userId: 'u_08', movieId: 'm29', rating: 5, timestamp: 1672531214 },
  { userId: 'u_08', movieId: 'm4', rating: 4.5, timestamp: 1672531215 },
  { userId: 'u_08', movieId: 'm13', rating: 5, timestamp: 1672531216 },
  { userId: 'u_08', movieId: 'm31', rating: 4.5, timestamp: 1672531217 },
  { userId: 'u_08', movieId: 'm30', rating: 4.5, timestamp: 1672531218 },
  { userId: 'u_08', movieId: 'm40', rating: 4, timestamp: 1672531219 },
  { userId: 'u_08', movieId: 'm16', rating: 2.5, timestamp: 1672531220 },

  // User U9: Mind-Benders & Psychological Mysteries
  { userId: 'u_09', movieId: 'm2', rating: 5, timestamp: 1672531221 },
  { userId: 'u_09', movieId: 'm3', rating: 4.5, timestamp: 1672531222 },
  { userId: 'u_09', movieId: 'm6', rating: 5, timestamp: 1672531223 },
  { userId: 'u_09', movieId: 'm21', rating: 4.5, timestamp: 1672531224 },
  { userId: 'u_09', movieId: 'm23', rating: 5, timestamp: 1672531225 },
  { userId: 'u_09', movieId: 'm24', rating: 4.5, timestamp: 1672531226 },
  { userId: 'u_09', movieId: 'm32', rating: 4.5, timestamp: 1672531227 },

  // User U10: Music, Romance & Modern Cinema
  { userId: 'u_10', movieId: 'm19', rating: 5, timestamp: 1672531228 },
  { userId: 'u_10', movieId: 'm12', rating: 5, timestamp: 1672531229 },
  { userId: 'u_10', movieId: 'm18', rating: 4.5, timestamp: 1672531230 },
  { userId: 'u_10', movieId: 'm27', rating: 5, timestamp: 1672531231 },
  { userId: 'u_10', movieId: 'm34', rating: 4.5, timestamp: 1672531232 },
  { userId: 'u_10', movieId: 'm9', rating: 4.5, timestamp: 1672531233 },
  { userId: 'u_10', movieId: 'm15', rating: 2, timestamp: 1672531234 },

  // User U11: Neo-Noir, Fincher & Crime
  { userId: 'u_11', movieId: 'm5', rating: 5, timestamp: 1672531235 },
  { userId: 'u_11', movieId: 'm20', rating: 5, timestamp: 1672531236 },
  { userId: 'u_11', movieId: 'm22', rating: 5, timestamp: 1672531237 },
  { userId: 'u_11', movieId: 'm36', rating: 4.5, timestamp: 1672531238 },
  { userId: 'u_11', movieId: 'm10', rating: 4.5, timestamp: 1672531239 },
  { userId: 'u_11', movieId: 'm33', rating: 5, timestamp: 1672531240 },
  { userId: 'u_11', movieId: 'm40', rating: 2, timestamp: 1672531241 },

  // User U12: Sci-Fi & AI Ethics
  { userId: 'u_12', movieId: 'm1', rating: 4.5, timestamp: 1672531242 },
  { userId: 'u_12', movieId: 'm3', rating: 5, timestamp: 1672531243 },
  { userId: 'u_12', movieId: 'm6', rating: 4.5, timestamp: 1672531244 },
  { userId: 'u_12', movieId: 'm7', rating: 4.5, timestamp: 1672531245 },
  { userId: 'u_12', movieId: 'm24', rating: 5, timestamp: 1672531246 },
  { userId: 'u_12', movieId: 'm27', rating: 4.5, timestamp: 1672531247 },

  // User U13: Animation & Spider-Verse Enthusiast
  { userId: 'u_13', movieId: 'm14', rating: 5, timestamp: 1672531248 },
  { userId: 'u_13', movieId: 'm38', rating: 5, timestamp: 1672531249 },
  { userId: 'u_13', movieId: 'm9', rating: 4.5, timestamp: 1672531250 },
  { userId: 'u_13', movieId: 'm13', rating: 4.5, timestamp: 1672531251 },
  { userId: 'u_13', movieId: 'm34', rating: 4.5, timestamp: 1672531252 },
  { userId: 'u_13', movieId: 'm4', rating: 4, timestamp: 1672531253 },

  // User U14: Dark Thrillers & Mystery Whodunnits
  { userId: 'u_14', movieId: 'm11', rating: 5, timestamp: 1672531254 },
  { userId: 'u_14', movieId: 'm17', rating: 5, timestamp: 1672531255 },
  { userId: 'u_14', movieId: 'm28', rating: 5, timestamp: 1672531256 },
  { userId: 'u_14', movieId: 'm32', rating: 4.5, timestamp: 1672531257 },
  { userId: 'u_14', movieId: 'm20', rating: 4.5, timestamp: 1672531258 },
  { userId: 'u_14', movieId: 'm23', rating: 4.5, timestamp: 1672531259 },

  // User U15: Survival & High Stakes
  { userId: 'u_15', movieId: 'm1', rating: 4.5, timestamp: 1672531260 },
  { userId: 'u_15', movieId: 'm25', rating: 5, timestamp: 1672531261 },
  { userId: 'u_15', movieId: 'm26', rating: 5, timestamp: 1672531262 },
  { userId: 'u_15', movieId: 'm35', rating: 4.5, timestamp: 1672531263 },
  { userId: 'u_15', movieId: 'm37', rating: 5, timestamp: 1672531264 },
  { userId: 'u_15', movieId: 'm30', rating: 4.5, timestamp: 1672531265 }
];
