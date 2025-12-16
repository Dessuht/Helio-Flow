// Living World - Newspaper System

export interface NewsArticle {
  id: string;
  headline: string;
  subheadline?: string;
  content: string;
  category: 'crime' | 'politics' | 'business' | 'society' | 'handover';
  week: number;
  relatedTo?: {
    type: 'player' | 'rival' | 'police' | 'event' | 'world';
    id?: string;
  };
  image?: string;
  isMainStory: boolean;
}

export interface Newspaper {
  name: string;
  date: string;
  week: number;
  mainStory: NewsArticle;
  articles: NewsArticle[];
  ads: string[];
}

// Article Templates based on game events
export const ARTICLE_TEMPLATES = {
  // Player Actions
  player_territory_claim: {
    headlines: [
      'Violence Erupts in {district} as Gang War Intensifies',
      'Police Investigate Mysterious Power Shift in {district}',
      'Residents Flee {district} Amid Criminal Takeover',
    ],
    content: 'Local authorities are investigating reports of increased criminal activity in the {district} area...',
  },
  player_high_heat: {
    headlines: [
      'Crime Wave Sweeps Hong Kong - Police Promise Crackdown',
      'Commissioner Vows to Restore Order Amid Rising Violence',
      'Organized Crime on the Rise - Editorial',
    ],
    content: 'In response to growing public concern over rising crime rates...',
  },
  player_low_heat: {
    headlines: [
      'Crime Rates Drop in Key Districts',
      'Business Owners Report Improved Safety',
      'Community Policing Efforts Show Results',
    ],
    content: 'Officials credit improved policing for the decrease in reported incidents...',
  },
  
  // Rival Actions
  rival_expansion: {
    headlines: [
      '{rival} Gang Activity Reported in {district}',
      'Turf War Brewing as {rival} Makes Move',
      'Police Monitor Rising Tensions in {district}',
    ],
    content: 'Sources within the police force confirm increased activity by the {rival} organization...',
  },
  
  // Handover Related
  handover_countdown: {
    headlines: [
      '{weeks} Weeks Until Handover - Is Hong Kong Ready?',
      'Countdown to Change: Hong Kong Prepares for New Era',
      'Business Leaders Eye Post-Handover Opportunities',
    ],
    content: 'As the historic handover approaches, questions remain about the future of the territory...',
  },
  
  // Police/ICAC
  police_operation: {
    headlines: [
      'Major Police Operation Targets Organized Crime',
      'Dozens Arrested in Dawn Raid',
      'Anti-Triad Unit Scores Major Victory',
    ],
    content: 'In a coordinated operation involving over 100 officers...',
  },
  icac_investigation: {
    headlines: [
      'ICAC Opens Investigation into Corruption Allegations',
      'Anti-Corruption Drive Targets Business Elite',
      'High-Profile Figure Under ICAC Scrutiny',
    ],
    content: 'The Independent Commission Against Corruption confirmed today...',
  },
  
  // World Events
  economy: {
    headlines: [
      'Hang Seng Index Reaches New High',
      'Property Prices Continue to Climb',
      'Economic Uncertainty Ahead of Handover',
    ],
    content: 'Financial analysts are closely watching market indicators as the handover approaches...',
  },
  society: {
    headlines: [
      'Emigration Wave Continues as Thousands Leave',
      'Cultural Event Celebrates Hong Kong Heritage',
      'New Restaurant Opens in Central - Review',
    ],
    content: 'The changing face of Hong Kong is evident in the daily life of its residents...',
  },
};

// Newspaper Ads (atmosphere building)
export const NEWSPAPER_ADS = [
  'GOLD DRAGON RESTAURANT - Best Dim Sum in Kowloon!',
  'EMIGRATION SERVICES - Canada, Australia, UK - Call Now!',
  'LUCKY FORTUNE CASINO - Double Your Luck Tonight!',
  'TAI FUNG JEWELERS - 24K Gold, Best Prices',
  'SUNSET MASSAGE - Open 24 Hours, Wan Chai',
  'OCEANVIEW APARTMENTS - Mid-Levels, Luxury Living',
  'KUNG FU LESSONS - Grandmaster Wong, Mong Kok',
  'FORTUNE TELLING - Madame Liu, Temple Street',
];

// Generate newspaper based on game state
export interface NewspaperGeneratorInput {
  week: number;
  playerHeat: number;
  recentPlayerActions: string[];
  rivalActions: string[];
  policeActions: string[];
  handoverWeeks: number;
}
