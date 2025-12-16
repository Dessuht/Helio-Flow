import { useState, useCallback } from 'react';
import { ChevronRight, ChevronLeft, Shuffle, Check, Sparkles, User, Scroll, Dumbbell, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { 
  PlayerCharacter, 
  CharacterStats, 
  CHARACTER_ORIGINS, 
  CHARACTER_TRAITS, 
  CharacterTrait,
  CharacterOrigin,
} from '@/types/character';
import { Progress } from '@/components/ui/progress';

// Stat descriptions for tooltips
const STAT_DESCRIPTIONS: Record<keyof CharacterStats, { name: string; description: string; effects: string[] }> = {
  strength: {
    name: 'Strength',
    description: 'Raw physical power and combat prowess.',
    effects: ['Higher damage in combat', 'Better intimidation during territory claims', 'Required for some high-risk jobs'],
  },
  intimidation: {
    name: 'Intimidation',
    description: 'Your ability to instill fear and command respect.',
    effects: ['Easier crew management', 'Better protection racket success', 'Rivals may back down from confrontations'],
  },
  charisma: {
    name: 'Charisma',
    description: 'Personal charm and negotiation skills.',
    effects: ['Better family relationships', 'Easier recruitment', 'Improved negotiation outcomes'],
  },
  cunning: {
    name: 'Cunning',
    description: 'Street smarts and tactical intelligence.',
    effects: ['Higher success on operations', 'Better at avoiding police heat', 'See through rival schemes'],
  },
  luck: {
    name: 'Luck',
    description: 'Fortune favors the bold... and the lucky.',
    effects: ['Better odds on risky jobs', 'Random positive events', 'Escape dangerous situations'],
  },
};

interface CharacterCreationProps {
  onComplete: (character: PlayerCharacter) => void;
}

type CreationStep = 'origin' | 'stats' | 'traits' | 'identity' | 'confirm';

// HK Triad style name generator
const SURNAMES = ['Chan', 'Wong', 'Lam', 'Lee', 'Ho', 'Cheung', 'Ng', 'Yeung', 'Leung', 'Tsang', 'Wu', 'Kwok', 'Lo', 'Fung', 'Chow'];
const GIVEN_NAMES = ['Kai', 'Wei', 'Ming', 'Jun', 'Hao', 'Jian', 'Long', 'Feng', 'Xiang', 'Bo', 'Yat', 'Siu', 'Tai', 'Ah', 'Kwan'];
const NICKNAMES = ['Iron Fist', 'Dragon', 'Ghost', 'Viper', 'Thunder', 'Shadow', 'Blade', 'Stone', 'Tiger', 'Phoenix', 'Red', 'Black', 'Mad Dog', 'Lucky', 'Big Boss', 'Four Eyes', 'Broken Tooth', 'Paper Fan'];

const generateName = () => {
  const surname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
  const givenName = GIVEN_NAMES[Math.floor(Math.random() * GIVEN_NAMES.length)];
  return `${surname} ${givenName}`;
};

const generateNickname = () => {
  return NICKNAMES[Math.floor(Math.random() * NICKNAMES.length)];
};

// Character appearance options
const APPEARANCE_OPTIONS = {
  hair: ['Slicked Back', 'Buzz Cut', 'Spiky', 'Ponytail', 'Bald', 'Undercut'],
  face: ['Scarred', 'Clean', 'Stubble', 'Goatee', 'Mustache', 'Tattoo'],
  build: ['Lean', 'Muscular', 'Heavy', 'Average', 'Tall', 'Stocky'],
  style: ['Suit', 'Casual', 'Street', 'Traditional', 'Flashy', 'Dark'],
};

interface CharacterAppearance {
  hair: string;
  face: string;
  build: string;
  style: string;
}

const generateAppearance = (): CharacterAppearance => ({
  hair: APPEARANCE_OPTIONS.hair[Math.floor(Math.random() * APPEARANCE_OPTIONS.hair.length)],
  face: APPEARANCE_OPTIONS.face[Math.floor(Math.random() * APPEARANCE_OPTIONS.face.length)],
  build: APPEARANCE_OPTIONS.build[Math.floor(Math.random() * APPEARANCE_OPTIONS.build.length)],
  style: APPEARANCE_OPTIONS.style[Math.floor(Math.random() * APPEARANCE_OPTIONS.style.length)],
});

const BONUS_STAT_POINTS = 3;
const MAX_TRAITS = 3; // 2 from origin + 1 extra

// Get initial traits for first origin
const getInitialTraits = (): CharacterTrait[] => {
  const firstOrigin = CHARACTER_ORIGINS[0];
  const traitMap: Record<string, string[]> = {
    'street_orphan': ['quick_reflexes', 'survivor'],
    'family_legacy': ['respected', 'connected'],
    'former_cop': ['intimidating', 'shrewd'],
    'businessman': ['silver_tongue', 'investor'],
    'fighter': ['iron_fist', 'intimidating'],
  };
  const traitIds = traitMap[firstOrigin.id] || [];
  return CHARACTER_TRAITS.filter(t => traitIds.includes(t.id));
};

export const CharacterCreation = ({ onComplete }: CharacterCreationProps) => {
  const [step, setStep] = useState<CreationStep>('origin');
  const [selectedOrigin, setSelectedOrigin] = useState<CharacterOrigin | null>(CHARACTER_ORIGINS[0]);
  const [originIndex, setOriginIndex] = useState(0);
  const [bonusStats, setBonusStats] = useState<CharacterStats>({
    strength: 0,
    intimidation: 0,
    charisma: 0,
    cunning: 0,
    luck: 0,
  });
  const [selectedTraits, setSelectedTraits] = useState<CharacterTrait[]>(getInitialTraits);
  const [activeTraitCategory, setActiveTraitCategory] = useState<'combat' | 'social' | 'business' | 'survival'>('combat');
  const [name, setName] = useState(generateName);
  const [nickname, setNickname] = useState(generateNickname);
  const [customName, setCustomName] = useState(false);
  const [appearance, setAppearance] = useState<CharacterAppearance>(generateAppearance);
  const [expandedStat, setExpandedStat] = useState<keyof CharacterStats | null>(null);

  const usedBonusPoints = Object.values(bonusStats).reduce((sum, val) => sum + val, 0);
  const remainingBonusPoints = BONUS_STAT_POINTS - usedBonusPoints;

  // Calculate final stats (origin base + bonus)
  const getFinalStats = useCallback((): CharacterStats => {
    if (!selectedOrigin) {
      return { strength: 1, intimidation: 1, charisma: 1, cunning: 1, luck: 1 };
    }
    
    const baseStats: CharacterStats = { strength: 3, intimidation: 3, charisma: 3, cunning: 3, luck: 3 };
    selectedOrigin.bonuses.forEach(bonus => {
      const stat = bonus.stat as keyof CharacterStats;
      if (stat in baseStats) {
        baseStats[stat] += bonus.value;
      }
    });
    
    return {
      strength: baseStats.strength + bonusStats.strength,
      intimidation: baseStats.intimidation + bonusStats.intimidation,
      charisma: baseStats.charisma + bonusStats.charisma,
      cunning: baseStats.cunning + bonusStats.cunning,
      luck: baseStats.luck + bonusStats.luck,
    };
  }, [selectedOrigin, bonusStats]);

  // Get origin's predetermined traits
  const getOriginTraits = useCallback((): CharacterTrait[] => {
    if (!selectedOrigin) return [];
    
    // Each origin gets 2 predetermined traits
    const traitMap: Record<string, string[]> = {
      'street_orphan': ['quick_reflexes', 'survivor'],
      'family_legacy': ['respected', 'connected'],
      'former_cop': ['intimidating', 'shrewd'],
      'businessman': ['silver_tongue', 'investor'],
      'fighter': ['iron_fist', 'intimidating'],
    };
    
    const traitIds = traitMap[selectedOrigin.id] || [];
    return CHARACTER_TRAITS.filter(t => traitIds.includes(t.id));
  }, [selectedOrigin]);

  const steps: CreationStep[] = ['origin', 'stats', 'traits', 'identity', 'confirm'];
  const currentIndex = steps.indexOf(step);

  const canProceed = () => {
    switch (step) {
      case 'origin': return selectedOrigin !== null;
      case 'stats': return remainingBonusPoints === 0;
      case 'traits': return true; // Already have origin traits
      case 'identity': return name.trim().length >= 2;
      case 'confirm': return true;
    }
  };

  const handleBonusStatChange = (stat: keyof CharacterStats, delta: number) => {
    const newValue = bonusStats[stat] + delta;
    if (newValue < 0 || newValue > 3) return;
    if (delta > 0 && remainingBonusPoints <= 0) return;
    setBonusStats({ ...bonusStats, [stat]: newValue });
  };

  const toggleExtraTrait = (trait: CharacterTrait) => {
    const originTraits = getOriginTraits();
    const isOriginTrait = originTraits.find(t => t.id === trait.id);
    if (isOriginTrait) return; // Can't toggle origin traits
    
    const extraTraits = selectedTraits.filter(t => !originTraits.find(ot => ot.id === t.id));
    
    if (selectedTraits.find(t => t.id === trait.id)) {
      setSelectedTraits(selectedTraits.filter(t => t.id !== trait.id));
    } else if (extraTraits.length < 1) {
      setSelectedTraits([...selectedTraits, trait]);
    }
  };

  const handleOriginSelect = (origin: CharacterOrigin) => {
    setSelectedOrigin(origin);
    // Set origin's predetermined traits
    const originTraits = CHARACTER_TRAITS.filter(t => {
      const traitMap: Record<string, string[]> = {
        'street_orphan': ['quick_reflexes', 'survivor'],
        'family_legacy': ['respected', 'connected'],
        'former_cop': ['intimidating', 'shrewd'],
        'businessman': ['silver_tongue', 'investor'],
        'fighter': ['iron_fist', 'intimidating'],
      };
      return traitMap[origin.id]?.includes(t.id);
    });
    setSelectedTraits(originTraits);
  };

  const handleComplete = () => {
    if (!selectedOrigin) return;
    
    const character: PlayerCharacter = {
      name,
      nickname,
      origin: selectedOrigin,
      stats: getFinalStats(),
      traits: selectedTraits,
      backstory: '',
      appearance: { 
        avatar: 1, 
        style: appearance.style.toLowerCase() as PlayerCharacter['appearance']['style'],
      },
    };
    onComplete(character);
  };

  const nextStep = () => {
    if (step === 'confirm') {
      handleComplete();
    } else {
      setStep(steps[currentIndex + 1]);
    }
  };

  const prevStep = () => {
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  const swipeOrigin = (direction: 'left' | 'right') => {
    const newIndex = direction === 'right' 
      ? (originIndex + 1) % CHARACTER_ORIGINS.length
      : (originIndex - 1 + CHARACTER_ORIGINS.length) % CHARACTER_ORIGINS.length;
    setOriginIndex(newIndex);
    handleOriginSelect(CHARACTER_ORIGINS[newIndex]);
  };

  const origin = CHARACTER_ORIGINS[originIndex];
  const originTraits = getOriginTraits();
  const extraSelectedTraits = selectedTraits.filter(t => !originTraits.find(ot => ot.id === t.id));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border p-4">
        <h1 className="font-display text-xl text-foreground text-center">
          <span className="text-primary">血</span> Create Your Legend
        </h1>
        {/* Progress */}
        <div className="flex gap-2 mt-3">
          {steps.map((s, i) => (
            <div 
              key={s}
              className={`flex-1 h-1 rounded-full transition-colors ${
                i <= currentIndex ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {/* Origin Selection - Swipeable Cards */}
        {step === 'origin' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Scroll className="h-5 w-5 text-secondary" />
              <h2 className="font-display text-lg text-foreground">Choose Your Origin</h2>
            </div>
            
            {/* Swipe Card Container */}
            <div className="relative">
              <button 
                onClick={() => swipeOrigin('left')}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-muted/80 hover:bg-muted"
              >
                <ChevronLeft className="h-6 w-6 text-foreground" />
              </button>
              
              <div className="mx-12">
                <div 
                  className={`p-5 rounded-xl border-2 transition-all ${
                    selectedOrigin?.id === origin.id
                      ? 'bg-primary/10 border-primary'
                      : 'bg-card border-border'
                  }`}
                >
                  <div className="text-center mb-4">
                    <span className="text-4xl block mb-2">{origin.icon}</span>
                    <h3 className="font-display text-xl text-foreground">{origin.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{origin.description}</p>
                  </div>
                  
                  {/* Bonuses */}
                  <div className="flex flex-wrap justify-center gap-2 mb-4">
                    {origin.bonuses.map((bonus, i) => (
                      <span key={i} className="text-xs px-2 py-1 rounded-full bg-secondary/20 text-secondary">
                        +{bonus.value} {bonus.stat}
                      </span>
                    ))}
                    <span className="text-xs px-2 py-1 rounded-full bg-gold/20 text-gold">
                      ${origin.startingMoney}
                    </span>
                  </div>

                  {/* Crew Unlock Info */}
                  <div className="p-3 rounded-lg bg-muted/20 border border-border mb-3">
                    <div className="text-xs text-muted-foreground text-center">
                      {origin.id === 'family_legacy' ? (
                        <span className="text-accent">✓ Starts with {origin.startingCrew.length} crew members (Red Pole)</span>
                      ) : (
                        <span>
                          <span className="text-foreground">No starting crew</span>
                          <span className="block mt-1">Unlock Right Hand at Red Pole • Soldiers at Straw Sandal</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Special Ability */}
                  <div className="p-3 rounded-lg bg-muted/30 border border-border mb-3">
                    <div className="text-xs text-primary font-medium mb-1">
                      ⚡ {origin.specialAbility.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {origin.specialAbility.description}
                    </div>
                  </div>

                  {/* Starting Rank */}
                  <div className="text-center text-sm">
                    <span className="text-muted-foreground">Starting Rank: </span>
                    <span className="text-primary font-medium">{origin.startingRank}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => swipeOrigin('right')}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-muted/80 hover:bg-muted"
              >
                <ChevronRight className="h-6 w-6 text-foreground" />
              </button>
            </div>

            {/* Dots indicator */}
            <div className="flex justify-center gap-2">
              {CHARACTER_ORIGINS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setOriginIndex(i);
                    handleOriginSelect(CHARACTER_ORIGINS[i]);
                  }}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i === originIndex ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Stats - Origin Sets Base, User Adds Bonus */}
        {step === 'stats' && selectedOrigin && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5 text-primary" />
                <h2 className="font-display text-lg text-foreground">Customize Stats</h2>
              </div>
              <div className={`text-sm font-medium ${remainingBonusPoints > 0 ? 'text-secondary' : 'text-accent'}`}>
                {remainingBonusPoints} bonus points
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Your origin sets base stats. Add {BONUS_STAT_POINTS} bonus points.
            </p>
            
            <div className="space-y-3">
              {(Object.keys(bonusStats) as (keyof CharacterStats)[]).map((stat) => {
                const finalStats = getFinalStats();
                const baseFromOrigin = selectedOrigin.bonuses.find(b => b.stat === stat)?.value || 0;
                const statInfo = STAT_DESCRIPTIONS[stat];
                const isExpanded = expandedStat === stat;
                
                return (
                  <div key={stat} className="rounded-lg bg-muted/20 border border-border overflow-hidden">
                    {/* Stat Header - Tappable to expand */}
                    <button
                      type="button"
                      onClick={() => setExpandedStat(isExpanded ? null : stat)}
                      className="w-full p-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-foreground capitalize font-medium">{stat}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          Base: 3{baseFromOrigin > 0 ? ` +${baseFromOrigin}` : ''}
                        </span>
                        {bonusStats[stat] > 0 && (
                          <span className="text-xs text-accent">+{bonusStats[stat]}</span>
                        )}
                        <span className="font-display text-lg text-foreground w-8 text-center">
                          {finalStats[stat]}
                        </span>
                      </div>
                    </button>

                    {/* Expanded Info */}
                    {isExpanded && (
                      <div className="px-3 pb-3 pt-0 border-t border-border/50 bg-muted/10">
                        <p className="text-xs text-muted-foreground mb-2">{statInfo.description}</p>
                        <div className="space-y-1">
                          {statInfo.effects.map((effect, i) => (
                            <div key={i} className="text-xs text-accent flex items-start gap-1">
                              <span>•</span>
                              <span>{effect}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Stat Controls */}
                    <div className="flex items-center gap-2 px-3 pb-3">
                      <button
                        type="button"
                        onClick={() => handleBonusStatChange(stat, -1)}
                        disabled={bonusStats[stat] <= 0}
                        className="w-10 h-10 rounded-lg bg-muted hover:bg-muted/80 text-foreground disabled:opacity-30 text-lg font-bold"
                      >
                        -
                      </button>
                      <div className="flex-1">
                        <Progress value={(finalStats[stat] / 12) * 100} className="h-2" />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBonusStatChange(stat, 1)}
                        disabled={bonusStats[stat] >= 3 || remainingBonusPoints <= 0}
                        className="w-10 h-10 rounded-lg bg-muted hover:bg-muted/80 text-foreground disabled:opacity-30 text-lg font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Traits - Tabbed View */}
        {step === 'traits' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                <h2 className="font-display text-lg text-foreground">Character Traits</h2>
              </div>
              <span className="text-xs text-muted-foreground">
                +1 extra trait
              </span>
            </div>

            {/* Origin Traits */}
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
              <div className="text-xs text-primary font-medium mb-2">Origin Traits (Locked)</div>
              <div className="space-y-2">
                {originTraits.map(trait => (
                  <div key={trait.id} className="p-2 rounded-lg bg-primary/10">
                    <div className="text-sm text-foreground font-medium">{trait.name}</div>
                    <p className="text-xs text-muted-foreground">{trait.description}</p>
                    <p className="text-xs text-accent mt-1">{trait.effect}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-1 p-1 rounded-lg bg-muted/30">
              {(['combat', 'social', 'business', 'survival'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveTraitCategory(cat)}
                  className={`flex-1 py-2 px-1 rounded-md text-xs font-medium transition-colors capitalize ${
                    activeTraitCategory === cat
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Traits Grid */}
            <div className="grid grid-cols-1 gap-2">
              {CHARACTER_TRAITS.filter(t => t.category === activeTraitCategory).map((trait) => {
                const isOriginTrait = originTraits.find(t => t.id === trait.id);
                const isSelected = selectedTraits.find(t => t.id === trait.id);
                const isDisabled = isOriginTrait || (!isSelected && extraSelectedTraits.length >= 1);
                
                return (
                  <button
                    key={trait.id}
                    onClick={() => toggleExtraTrait(trait)}
                    disabled={!!isOriginTrait}
                    className={`text-left p-3 rounded-lg border transition-all ${
                      isOriginTrait
                        ? 'bg-primary/10 border-primary/40 opacity-60'
                        : isSelected
                        ? 'bg-accent/10 border-accent'
                        : isDisabled
                        ? 'bg-muted/10 border-border/50 opacity-50'
                        : 'bg-muted/20 border-border hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-foreground text-sm">{trait.name}</div>
                        <div className="text-xs text-muted-foreground">{trait.description}</div>
                      </div>
                      {(isSelected || isOriginTrait) && <Check className="h-4 w-4 text-accent" />}
                    </div>
                    <div className="text-xs text-accent mt-1">{trait.effect}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Identity - Name & Appearance */}
        {step === 'identity' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-2">
              <User className="h-5 w-5 text-gold" />
              <h2 className="font-display text-lg text-foreground">Your Identity</h2>
            </div>
            
            {/* Name Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm text-muted-foreground">Name</label>
                <button
                  onClick={() => setCustomName(!customName)}
                  className="text-xs text-primary"
                >
                  {customName ? 'Generate' : 'Custom'}
                </button>
              </div>
              
              {customName ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 rounded-lg bg-muted border border-border focus:border-primary outline-none text-foreground"
                />
              ) : (
                <div className="flex gap-2">
                  <div className="flex-1 px-4 py-3 rounded-lg bg-muted border border-border text-foreground">
                    {name}
                  </div>
                  <button
                    onClick={() => setName(generateName())}
                    className="p-3 rounded-lg bg-muted border border-border hover:border-primary"
                  >
                    <RefreshCw className="h-5 w-5 text-foreground" />
                  </button>
                </div>
              )}
            </div>

            {/* Nickname */}
            <div className="space-y-3">
              <label className="text-sm text-muted-foreground">Street Name</label>
              <div className="flex gap-2">
                <div className="flex-1 px-4 py-3 rounded-lg bg-muted border border-border text-foreground">
                  "{nickname}"
                </div>
                <button
                  onClick={() => setNickname(generateNickname())}
                  className="p-3 rounded-lg bg-muted border border-border hover:border-primary"
                >
                  <RefreshCw className="h-5 w-5 text-foreground" />
                </button>
              </div>
            </div>

            {/* Appearance */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm text-muted-foreground">Appearance</label>
                <button
                  onClick={() => setAppearance(generateAppearance())}
                  className="flex items-center gap-1 text-xs text-primary"
                >
                  <Shuffle className="h-3 w-3" /> Randomize
                </button>
              </div>
              
              <div className="p-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted/20 border border-border">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2 rounded-lg bg-background/50">
                    <div className="text-[10px] text-muted-foreground uppercase">Hair</div>
                    <div className="text-sm text-foreground">{appearance.hair}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-background/50">
                    <div className="text-[10px] text-muted-foreground uppercase">Face</div>
                    <div className="text-sm text-foreground">{appearance.face}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-background/50">
                    <div className="text-[10px] text-muted-foreground uppercase">Build</div>
                    <div className="text-sm text-foreground">{appearance.build}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-background/50">
                    <div className="text-[10px] text-muted-foreground uppercase">Style</div>
                    <div className="text-sm text-foreground">{appearance.style}</div>
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground mt-3 text-center">
                  Buy accessories later to customize your look
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Confirm */}
        {step === 'confirm' && selectedOrigin && (
          <div className="space-y-5">
            <h2 className="font-display text-lg text-foreground text-center">Confirm Your Character</h2>
            
            <div className="p-5 rounded-xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/30 text-center">
              <span className="text-3xl block mb-2">{selectedOrigin.icon}</span>
              <div className="font-display text-xl text-foreground">{name}</div>
              <div className="text-secondary">"{nickname}"</div>
              <div className="text-muted-foreground text-sm mt-1">{selectedOrigin.name}</div>
            </div>

            {/* Appearance Preview */}
            <div className="p-4 rounded-lg bg-muted/30 border border-border">
              <div className="text-xs text-muted-foreground uppercase mb-2">Appearance</div>
              <div className="text-sm text-foreground">
                {appearance.build} build, {appearance.hair.toLowerCase()} hair, {appearance.face.toLowerCase()} face, {appearance.style.toLowerCase()} style
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-5 gap-2 text-center">
              {(Object.entries(getFinalStats()) as [keyof CharacterStats, number][]).map(([stat, value]) => (
                <div key={stat} className="p-2 rounded-lg bg-muted/30">
                  <div className="text-xs text-muted-foreground capitalize">{stat.slice(0, 3)}</div>
                  <div className="font-display text-lg text-foreground">{value}</div>
                </div>
              ))}
            </div>

            {/* Traits */}
            <div className="flex flex-wrap gap-2 justify-center">
              {selectedTraits.map((trait) => (
                <span key={trait.id} className="text-xs px-2 py-1 rounded-full bg-accent/20 text-accent">
                  {trait.name}
                </span>
              ))}
            </div>

            {/* Starting Resources */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-lg bg-gold/10 border border-gold/30 text-center">
                <div className="text-xs text-muted-foreground">Starting Cash</div>
                <div className="font-display text-lg text-gold">${selectedOrigin.startingMoney}</div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/30 text-center">
                <div className="text-xs text-muted-foreground">Reputation</div>
                <div className="font-display text-lg text-secondary">{selectedOrigin.startingReputation}</div>
              </div>
              <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-center">
                <div className="text-xs text-muted-foreground">Crew</div>
                <div className="font-display text-lg text-primary">{selectedOrigin.startingCrew.length}</div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Navigation Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border p-4 safe-area-inset-bottom">
        <div className="flex gap-3">
          {currentIndex > 0 && (
            <button
              onClick={prevStep}
              className="flex-1 py-3 rounded-lg border border-border text-foreground font-medium"
            >
              Back
            </button>
          )}
          <button
            onClick={nextStep}
            disabled={!canProceed()}
            className={`flex-1 py-3 rounded-lg font-display transition-all ${
              canProceed()
                ? 'btn-blood text-primary-foreground'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            {step === 'confirm' ? 'Begin Your Journey' : 'Continue'}
          </button>
        </div>
      </footer>
    </div>
  );
};
