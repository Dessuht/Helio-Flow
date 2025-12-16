"use client";

import { useState, useCallback, useEffect } from 'react';
import { NarrativeEvent } from './NarrativeEvent';
import { CharacterCreation } from './CharacterCreation';
import { ActionResult } from './ActionResult';
import { MobileLayout } from './MobileLayout';
import { MobileDashboard } from './MobileDashboard';
import { MobileTerritoryMap } from './MobileTerritoryMap';
import { MobileCrewList } from './MobileCrewList';
import { JobOption } from './JobsPanel';
import { MobileFamilyPanel } from './MobileFamilyPanel';
import { MobileCombatView } from './MobileCombatView';
import { MobilePhone } from './MobilePhone';
import { INITIAL_GAME_STATE, NARRATIVE_EVENTS, INITIAL_OBJECTIVES, RIGHT_HAND_COST } from '@/data/initialGameState';
import { GameState, GameAction, GameTab, District, RANK_ACTIONS, RANK_PROGRESSION, EventChoice, CombatUnit, CrewMember, FamilyMember, WeekHistoryEntry, Property, PropertyType, RivalFaction, BattleResult, GameEvent, CombatState, CombatUnitType } from '@/types/game';
import { PlayerCharacter } from '@/types/character';
import { toast as sonnerToast } from "sonner"; // Using sonner for pop-ups
import { RIVAL_FACTIONS } from '@/types/factions'; // Import rival factions

interface ActionResultData {
  action: GameAction;
  success: boolean;
  rewards: { money?: number; reputation?: number; loyalty?: number };
  message: string;
}

interface PortfolioEntry {
  shares: number;
  avgBuyPrice: number;
}

export const GameDashboard = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);
  const [activeTab, setActiveTab] = useState<GameTab>('dashboard');
  const [showCharacterCreation, setShowCharacterCreation] = useState(true);
  const [actionResult, setActionResult] = useState<ActionResultData | null>(null);
  const [showPhone, setShowPhone] = useState(false);
  const [portfolio, setPortfolio] = useState<Record<string, PortfolioEntry>>({});
  const [stockPrices, setStockPrices] = useState<Record<string, number>>({});
  const [unspentSkillPoints, setUnspentSkillPoints] = useState(0);

  // Check for rank progression and unlock features
  useEffect(() => {
    const currentRankIndex = RANK_PROGRESSION.findIndex(r => r.rank === gameState.rank);
    const nextRank = RANK_PROGRESSION[currentRankIndex + 1];
    
    if (nextRank && gameState.reputation >= nextRank.requiredRep) {
      setGameState(prev => {
        const newRank = nextRank.rank;
        const newActionsRemaining = RANK_ACTIONS[newRank];

        // Unlock Right Hand Man at Red Pole
        const newHasUnlockedRightHand = newRank === 'Red Pole' ? true : prev.hasUnlockedRightHand;
        // hasUnlockedSoldiers is now purely based on reaching Soldier rank
        const newHasUnlockedSoldiers = newRank === 'Soldier' ? true : prev.hasUnlockedSoldiers;

        // Increase max soldiers based on rank
        let newMaxSoldiers = prev.army.maxSoldiers;
        if (newRank === 'Soldier') newMaxSoldiers = Math.max(newMaxSoldiers, 50); // Ensure minimum capacity
        else if (newRank === 'Red Pole') newMaxSoldiers = Math.max(newMaxSoldiers, 75);
        else if (newRank === 'Straw Sandal') newMaxSoldiers = Math.max(newMaxSoldiers, 100);
        else if (newRank === 'Incense Master') newMaxSoldiers = Math.max(newMaxSoldiers, 200);
        else if (newRank === 'Dragon Head') newMaxSoldiers = Math.max(newMaxSoldiers, 500);
        else if (newRank === 'Mountain Lord') newMaxSoldiers = Math.max(newMaxSoldiers, 1000);

        return {
          ...prev,
          rank: newRank,
          actionsRemaining: newActionsRemaining,
          hasUnlockedRightHand: newHasUnlockedRightHand,
          hasUnlockedSoldiers: newHasUnlockedSoldiers, // This flag now means 'Soldier rank or higher achieved'
          army: {
            ...prev.army,
            maxSoldiers: newMaxSoldiers,
          },
        };
      });
      // Award 2 skill points on rank up
      setUnspentSkillPoints(prev => prev + 2);
      
      // Notify about unlocks
      if (nextRank.rank === 'Enforcer') {
        sonnerToast.success(`🎉 Rank Up! You are now an ${nextRank.rank}!`, {
          description: `You've gained more influence and can now take ${RANK_ACTIONS[nextRank.rank]} actions per week.`,
        });
      } else if (nextRank.rank === 'Soldier') {
        sonnerToast.success(`🎉 Rank Up! You are now a ${nextRank.rank}!`, {
          description: `You've gained more authority and can now recruit soldiers for your army.`,
        });
      } else if (nextRank.rank === 'Red Pole') {
        sonnerToast.success(`🎉 Rank Up! You are now a ${nextRank.rank}!`, {
          description: `You've been promoted to ${nextRank.rank}! You can now recruit a Right Hand Man.`,
        });
      } else {
        sonnerToast.success(`🎉 Rank Up! You are now a ${nextRank.rank}!`, {
          description: `You've been promoted to ${nextRank.rank}! +2 Skill Points`,
        });
      }
    }
  }, [gameState.reputation, gameState.rank]);

  // Award skill points periodically based on reputation milestones
  useEffect(() => {
    const repMilestones = [10, 20, 35, 50, 75, 100, 150, 200, 250, 300, 400, 500];
    const achievedMilestones = repMilestones.filter(m => gameState.reputation >= m).length;
    
    // Track milestone points separately from rank-up points
    const storedMilestones = sessionStorage.getItem('repMilestones') || '0';
    const previousMilestones = parseInt(storedMilestones);
    
    if (achievedMilestones > previousMilestones) {
      const newPoints = achievedMilestones - previousMilestones;
      setUnspentSkillPoints(prev => prev + newPoints);
      sessionStorage.setItem('repMilestones', achievedMilestones.toString());
      sonnerToast.info(`Reputation Milestone!`, {
        description: `You've gained +${newPoints} Skill Point${newPoints > 1 ? 's' : ''} for your achievements.`,
      });
    }
  }, [gameState.reputation]);

  // Calculate success chance based on character stats
  const calculateSuccessChance = useCallback((action: GameAction): number => {
    if (!gameState.character) return 70;
    
    const stats = gameState.character.stats;
    const origin = gameState.character.origin;
    let baseChance = 70;

    // Apply stat bonuses from origin
    origin.bonuses.forEach(bonus => {
      if (bonus.stat === 'luck') baseChance += bonus.value * 2;
      if (bonus.stat === 'cunning') baseChance += bonus.value;
    });

    // Apply stat bonuses based on action type
    if (action.category === 'operations') {
      baseChance += stats.cunning * 2;
      if (action.riskLevel === 'high') baseChance += stats.luck * 2;
    } else if (action.category === 'crew') {
      baseChance += stats.charisma * 2;
      baseChance += stats.intimidation;
    } else if (action.category === 'family') {
      baseChance += stats.charisma * 3;
    } else if (action.category === 'expansion') {
      baseChance += stats.strength;
      baseChance += stats.intimidation * 2;
    }

    // Trait bonuses
    if (gameState.character.traits.find(t => t.id === 'lucky')) baseChance += 10;
    if (gameState.character.traits.find(t => t.id === 'shrewd') && action.cost) baseChance += 5;

    return Math.min(95, Math.max(30, baseChance));
  }, [gameState.character]);

  const handleCharacterComplete = useCallback((character: PlayerCharacter) => {
    // Only Family Legacy starts with crew (at Red Pole rank)
    const startsWithCrew = character.origin.id === 'family_legacy';
    
    const originCrew: CrewMember[] = startsWithCrew 
      ? character.origin.startingCrew.map((sc, idx) => ({
          id: `origin_${idx}`,
          name: sc.name,
          role: 'Soldier', // Force to 'Soldier' role for army integration
          loyalty: sc.loyalty,
          fear: 50,
          skill: sc.skill,
          upkeep: 100,
          hp: 80,
          maxHp: 80,
        }))
      : [];

    const initialSoldiers = originCrew.length;
    const initialMaxSoldiers = startsWithCrew ? 50 : 0; // If starting with crew, give some initial capacity

    // Find starting district and mark it explored and give 25% control
    const startingDistrictId = character.origin.startingDistrict;
    
    setGameState(prev => ({
      ...prev,
      character,
      money: character.origin.startingMoney,
      reputation: character.origin.startingReputation,
      rank: 'Street Thug', // Always start at Street Thug
      actionsRemaining: RANK_ACTIONS['Street Thug'], // Set actions based on Street Thug
      crew: originCrew, // These are now 'Soldier' roles
      hasUnlockedRightHand: false,
      hasUnlockedSoldiers: false, // Will be set by rank progression or special condition
      army: {
        ...prev.army,
        soldiers: initialSoldiers,
        maxSoldiers: initialMaxSoldiers,
      },
      districts: prev.districts.map(d => ({
        ...d,
        explored: d.name.toLowerCase().replace(/\s+/g, '_').includes(startingDistrictId) || 
                  d.name.toLowerCase() === startingDistrictId.replace(/_/g, ' ') ||
                  d.explored,
        controlPercent: d.name.toLowerCase().replace(/\s+/g, '_').includes(startingDistrictId) 
          ? 25 // Set starting district to 25% control
          : 0, // All other districts start at 0% control
        properties: d.properties || [], // Ensure properties array exists
      })),
      objectives: [
        ...character.origin.originObjectives.map(obj => ({
          id: obj.id,
          title: obj.title,
          description: obj.description,
          progress: 0,
          target: obj.target,
          reward: { 
            [obj.reward.type]: obj.reward.value 
          },
          completed: false,
        })),
        ...INITIAL_OBJECTIVES,
      ],
    }));
    setShowCharacterCreation(false);
    
    // Trigger origin-specific welcome event
    const welcomeEvent = {
      id: 'welcome',
      title: `The ${character.origin.name}`,
      description: character.origin.narrativeIntro,
      type: 'neutral' as const,
      timestamp: Date.now(),
    };
    setGameState(prev => ({
      ...prev,
      activeEvent: welcomeEvent,
    }));
  }, []);

  const handleActionSelect = useCallback((action: GameAction) => {
    if (gameState.actionsRemaining <= 0) {
      sonnerToast.error('No Actions Remaining', { description: 'End the week to continue.' });
      return;
    }
    if (action.cost && gameState.money < action.cost) {
      sonnerToast.error('Insufficient Funds', { description: `You need $${action.cost}.` });
      return;
    }

    const successChance = calculateSuccessChance(action);
    const roll = Math.random() * 100;
    const success = roll <= successChance;

    let actualRewards = { money: 0, reputation: 0, loyalty: 0 };
    let message = '';

    if (success) {
      actualRewards = {
        money: action.rewards?.money || 0,
        reputation: action.rewards?.reputation || 0,
        loyalty: action.rewards?.loyalty || 0,
      };
      
      // Trait bonuses
      if (gameState.character?.traits.find(t => t.id === 'collector')) {
        actualRewards.money = Math.floor(actualRewards.money * 1.15);
      }
      if (gameState.character?.traits.find(t => t.id === 'shrewd') && action.cost) {
        actualRewards.money += Math.floor(action.cost * 0.1);
      }

      message = getSuccessMessage(action);
    } else {
      // Partial failure - some heat, reduced rewards
      actualRewards = {
        money: Math.floor((action.rewards?.money || 0) * 0.3),
        reputation: -3,
        loyalty: -2,
      };
      message = getFailureMessage(action);
    }

    setActionResult({
      action,
      success,
      rewards: actualRewards,
      message,
    });

    setGameState((prev) => {
      let newMoney = prev.money - (action.cost || 0) + actualRewards.money;
      let newReputation = prev.reputation + actualRewards.reputation;
      let newLoyalty = Math.max(0, Math.min(100, prev.loyalty + actualRewards.loyalty));
      let newHeat = prev.heat;

      if (action.riskLevel === 'high') newHeat = Math.min(100, newHeat + (success ? 10 : 20));
      else if (action.riskLevel === 'medium') newHeat = Math.min(100, newHeat + (success ? 5 : 10));

      // Check for combat trigger on high-risk failures
      const triggerCombat = !success && action.riskLevel === 'high' && Math.random() > 0.5;

      const newEvent = {
        id: `e_${Date.now()}`,
        title: success ? action.name : `${action.name} - Complications`,
        description: message,
        type: success ? 'neutral' as const : 'warning' as const,
        timestamp: Date.now(),
      };

      // Track action in current week
      const actionRecord = {
        name: action.name,
        success,
        reward: success ? `+$${actualRewards.money}` : undefined,
      };

      return {
        ...prev,
        actionsRemaining: prev.actionsRemaining - 1,
        actionsCompleted: prev.actionsCompleted + 1,
        money: newMoney,
        reputation: newReputation,
        loyalty: newLoyalty,
        heat: newHeat,
        events: [newEvent, ...prev.events].slice(0, 10),
        combat: triggerCombat ? createCombatFromAmbush(prev.crew) : prev.combat,
        currentWeekActions: [...prev.currentWeekActions, actionRecord],
      };
    });
  }, [gameState.actionsRemaining, gameState.money, gameState.character, calculateSuccessChance]);

  // Handle job selection from MobileDashboard
  const handleJobSelect = useCallback((job: JobOption) => {
    if (gameState.actionsRemaining <= 0) {
      sonnerToast.error('No Actions Remaining', { description: 'End the week to continue.' });
      return;
    }
    if (gameState.money < job.cost) {
      sonnerToast.error('Insufficient Funds', { description: `You need $${job.cost}.` });
      return;
    }

    const success = Math.random() * 100 < job.successChance;
    let actualMoneyReward = 0;
    let actualReputationReward = 0;
    let actualHeatGain = 0;
    let message = '';

    if (success) {
      actualMoneyReward = Math.floor(job.rewards.money.min + Math.random() * (job.rewards.money.max - job.rewards.money.min));
      actualReputationReward = job.rewards.reputation;
      actualHeatGain = job.rewards.heat;
      message = `Successfully completed "${job.name}"! Earned $${actualMoneyReward.toLocaleString()}.`;
      sonnerToast.success('Job Success!', { description: message });
    } else {
      actualMoneyReward = Math.floor((job.rewards.money.min + Math.random() * (job.rewards.money.max - job.rewards.money.min)) * 0.2); // Reduced reward on failure
      actualReputationReward = -Math.floor(job.rewards.reputation * 0.5); // Reputation loss on failure
      actualHeatGain = job.rewards.heat * 2; // More heat on failure
      message = `Failed to complete "${job.name}". Things got messy.`;
      sonnerToast.error('Job Failed!', { description: message });
    }

    setGameState(prev => {
      const newMoney = prev.money - job.cost + actualMoneyReward;
      const newReputation = prev.reputation + actualReputationReward;
      const newHeat = Math.min(100, prev.heat + actualHeatGain);

      const newEvent = {
        id: `job_${Date.now()}`,
        title: success ? `Job: ${job.name} (Success)` : `Job: ${job.name} (Failed)`,
        description: message,
        type: success ? 'neutral' as const : 'danger' as const,
        timestamp: Date.now(),
      };

      const actionRecord = {
        name: job.name,
        success,
        reward: success ? `+$${actualMoneyReward}` : undefined,
      };

      return {
        ...prev,
        actionsRemaining: prev.actionsRemaining - 1,
        money: newMoney,
        reputation: newReputation,
        heat: newHeat,
        events: [newEvent, ...prev.events].slice(0, 10),
        currentWeekActions: [...prev.currentWeekActions, actionRecord],
      };
    });
  }, [gameState.actionsRemaining, gameState.money, gameState.heat, gameState.reputation]);

  const handleEndWeek = useCallback(() => {
    setGameState((prev) => {
      // Calculate territorial income with turf level bonuses and properties
      const territoralIncome = prev.districts
        .filter((d) => d.controlPercent > 50)
        .reduce((sum, d) => {
          const baseIncome = Math.floor(d.wealth * d.controlPercent / 100) * 10;
          const levelMultiplier = 1 + ((d.level || 1) - 1) * 0.25; // Each level adds 25%
          const propertyIncome = (d.properties || []).reduce((b, prop) => b + prop.weeklyIncome, 0);
          return sum + Math.floor(baseIncome * levelMultiplier) + propertyIncome;
        }, 0);
      
      const crewUpkeep = prev.crew.reduce((sum, m) => sum + m.upkeep, 0);
      const propertyUpkeep = prev.districts.reduce((sum, d) => 
        sum + (d.properties || []).reduce((propSum, prop) => propSum + prop.upkeep, 0), 0);

      const newHeat = Math.max(0, prev.heat - 5);
      const newWeek = prev.week + 1;
      const moneyChange = territoralIncome - crewUpkeep - propertyUpkeep;
      
      // Reduce crew mission cooldowns
      const updatedCrew = prev.crew.map(c => ({
        ...c,
        missionCooldown: c.missionCooldown ? Math.max(0, c.missionCooldown - 1) : 0
      }));

      // --- Rival AI Attack Logic ---
      let updatedDistricts = [...prev.districts];
      const rivalAttackEvents: GameEvent[] = [];
      const playerControlledDistricts = prev.districts.filter(d => d.controlPercent > 50);

      playerControlledDistricts.forEach(playerDistrict => {
        // Determine potential attacking rival factions
        const potentialRivals = RIVAL_FACTIONS.filter(rf => 
          rf.territory.includes(playerDistrict.id) || // Rival has presence in this district
          rf.disposition < -20 // Rival is hostile
        );

        if (potentialRivals.length > 0) {
          const attackingRival = potentialRivals[Math.floor(Math.random() * potentialRivals.length)];
          
          // Calculate attack chance
          let attackChance = 0;
          attackChance += attackingRival.strength / 5; // Stronger rivals attack more
          attackChance += playerDistrict.rivalPresence / 4; // Higher rival presence in district
          attackChance -= playerDistrict.stability / 10; // Lower stability makes it easier
          attackChance += prev.heat / 10; // Higher player heat makes rivals bolder
          attackChance -= (playerDistrict.level || 1) * 5; // Higher turf level deters
          
          attackChance = Math.max(5, Math.min(80, attackChance)); // Cap chance between 5% and 80%

          if (Math.random() * 100 < attackChance) {
            // Simulate battle
            const battleResult = simulateRivalAttack(prev.army, playerDistrict, attackingRival);
            
            if (battleResult.victory) {
              // Player successfully defended
              updatedDistricts = updatedDistricts.map(d => 
                d.id === playerDistrict.id 
                  ? { ...d, rivalPresence: Math.max(0, d.rivalPresence - 10), stability: Math.min(100, d.stability + 5) } 
                  : d
              );
              rivalAttackEvents.push({
                id: `ra_${Date.now()}_${playerDistrict.id}`,
                title: `Defended ${playerDistrict.name} from ${attackingRival.name}`,
                description: `Your forces successfully repelled an attack by ${attackingRival.name}.`,
                type: 'neutral' as const,
                timestamp: Date.now(),
              });
              sonnerToast.success('Turf Defended!', { description: `Your forces held ${playerDistrict.name} against ${attackingRival.name}.` });
            } else {
              // Player lost control or suffered damage
              updatedDistricts = updatedDistricts.map(d => 
                d.id === playerDistrict.id 
                  ? { 
                      ...d, 
                      controlPercent: Math.max(0, d.controlPercent - 15), // Lose some control
                      rivalPresence: Math.min(100, d.rivalPresence + 10), // Rival gains presence
                      stability: Math.max(0, d.stability - 10),
                    } 
                  : d
              );
              rivalAttackEvents.push({
                id: `ra_${Date.now()}_${playerDistrict.id}`,
                title: `Attack on ${playerDistrict.name} by ${attackingRival.name}`,
                description: `Your forces struggled to defend ${playerDistrict.name}. You lost some control.`,
                type: 'danger' as const,
                timestamp: Date.now(),
              });
              sonnerToast.error('Turf Attacked!', { description: `${attackingRival.name} attacked ${playerDistrict.name}. You lost some control.` });
            }
          }
        }
      });
      // --- End Rival AI Attack Logic ---

      // Create week history entry
      const weekEntry: WeekHistoryEntry = {
        week: prev.week,
        actions: prev.currentWeekActions,
        events: [...prev.events.slice(0, 3).map(e => e.title), ...rivalAttackEvents.map(e => e.title)],
        moneyChange,
        reputationChange: prev.reputation - 25, // Track change from start
        worldEvents: generateWorldEvents(prev),
      };

      // Check for origin-specific event first
      const originEvent = prev.character?.origin.uniqueEvents.find(
        e => e.triggerWeek === newWeek
      );

      let activeEvent = null;

      if (originEvent) {
        activeEvent = {
          id: originEvent.id,
          title: originEvent.title,
          description: originEvent.description,
          type: 'opportunity' as const,
          timestamp: Date.now(),
          choices: originEvent.choices.map((c, idx) => ({
            id: `oc_${idx}`,
            text: c.text,
            outcome: c.effect.reduce((acc, eff) => {
              if (eff.type === 'money') acc.money = eff.value;
              if (eff.type === 'reputation') acc.reputation = eff.value;
              if (eff.type === 'heat') acc.heat = eff.value;
              if (eff.type === 'crew') acc.loyalty = eff.value * 10;
              return acc;
            }, {} as { money?: number; reputation?: number; loyalty?: number; heat?: number }),
          })),
        };
      } else {
        const shouldTriggerEvent = Math.random() > 0.4;
        activeEvent = shouldTriggerEvent 
          ? NARRATIVE_EVENTS[Math.floor(Math.random() * NARRATIVE_EVENTS.length)]
          : null;
      }

      return {
        ...prev,
        week: newWeek,
        actionsRemaining: RANK_ACTIONS[prev.rank],
        money: prev.money + moneyChange,
        heat: newHeat,
        crew: updatedCrew,
        districts: updatedDistricts, // Use updated districts
        activeEvent,
        events: [...rivalAttackEvents, { // Add rival attack events to the main event log
            id: `e_${Date.now()}`,
            title: 'Week Summary',
            description: `Income: $${territoralIncome} | Upkeep: $${crewUpkeep + propertyUpkeep}`,
            type: 'neutral' as const,
            timestamp: Date.now(),
          },
          ...prev.events,
        ].slice(0, 10),
        weekHistory: [...prev.weekHistory, weekEntry],
        currentWeekActions: [],
      };
    });

    sonnerToast.info('Week Ended', { description: 'A new week begins.' });
  }, []);

  const handleEventChoice = useCallback((choice: EventChoice) => {
    setGameState((prev) => ({
      ...prev,
      money: prev.money + (choice.outcome.money || 0),
      reputation: prev.reputation + (choice.outcome.reputation || 0),
      loyalty: Math.max(0, Math.min(100, prev.loyalty + (choice.outcome.loyalty || 0))),
      heat: Math.max(0, Math.min(100, prev.heat + (choice.outcome.heat || 0))),
      activeEvent: null,
    }));
    sonnerToast.success('Choice Made', { description: 'Your decision shapes the future.' });
  }, []);

  const handleDismissEvent = useCallback(() => {
    setGameState(prev => ({ ...prev, activeEvent: null }));
  }, []);

  const handleDistrictSelect = useCallback((district: District) => {
    setGameState((prev) => ({ ...prev, selectedDistrict: district }));
  }, []);

  const handleScout = useCallback((district: District) => {
    if (gameState.actionsRemaining <= 0 || gameState.money < 200) return;
    
    setGameState((prev) => ({
      ...prev,
      actionsRemaining: prev.actionsRemaining - 1,
      money: prev.money - 200,
      districts: prev.districts.map((d) =>
        d.id === district.id ? { ...d, explored: true } : d
      ),
      selectedDistrict: { ...district, explored: true },
    }));
    sonnerToast.success('District Scouted', { description: `${district.name} has been explored.` });
  }, [gameState.actionsRemaining, gameState.money]);

  const handleClaim = useCallback((district: District) => {
    if (gameState.actionsRemaining <= 0 || gameState.money < 1000) {
      sonnerToast.error('Cannot Claim Turf', { description: 'Not enough actions or money.' });
      return;
    }
    
    // If there's any rival presence, trigger combat automatically
    const triggerCombat = district.rivalPresence > 0;

    if (triggerCombat) {
      const combat = createCombatFromTerritory(gameState.crew, district);
      setGameState((prev) => ({
        ...prev,
        actionsRemaining: prev.actionsRemaining - 1,
        money: prev.money - 1000, // Cost is still paid to initiate claim/fight
        combat: { ...combat, targetDistrict: district }, // Pass the district here
      }));
      setActiveTab('combat');
      sonnerToast.warning('Ambush!', { description: 'Rivals are defending their turf!' });
      return;
    }
    
    // Proceed with peaceful claim if no rival presence
    setGameState((prev) => ({
      ...prev,
      actionsRemaining: prev.actionsRemaining - 1,
      money: prev.money - 1000,
      reputation: prev.reputation + 20,
      heat: Math.min(100, prev.heat + 15),
      territoriesClaimed: prev.territoriesClaimed + 1,
      districts: prev.districts.map((d) =>
        d.id === district.id ? { ...d, controlPercent: Math.min(100, d.controlPercent + 30), type: 'controlled' } : d
      ),
      objectives: updateObjective(prev.objectives, 'obj1', 1),
    }));
    sonnerToast.success('Territory Claimed', { description: `Expanding control in ${district.name}.` });
  }, [gameState.actionsRemaining, gameState.money, gameState.crew]);

  const handleFortify = useCallback((district: District) => {
    if (gameState.actionsRemaining <= 0 || gameState.money < 800) return;
    
    setGameState((prev) => ({
      ...prev,
      actionsRemaining: prev.actionsRemaining - 1,
      money: prev.money - 800,
      loyalty: Math.min(100, prev.loyalty + 5),
      districts: prev.districts.map((d) =>
        d.id === district.id ? { ...d, stability: Math.min(100, d.stability + 20), rivalPresence: Math.max(0, d.rivalPresence - 10) } : d
      ),
    }));
    sonnerToast.success('Territory Fortified', { description: `${district.name} defenses strengthened.` });
  }, [gameState.actionsRemaining, gameState.money]);

  // Turf upgrade handler
  const handleUpgradeTurf = useCallback((district: District) => {
    const currentLevel = district.level || 1;
    if (currentLevel >= 5) return;
    
    const upgradeCosts = [0, 2000, 5000, 10000, 20000];
    const cost = upgradeCosts[currentLevel];
    
    if (gameState.money < cost || district.controlPercent < 50) return;
    
    setGameState((prev) => ({
      ...prev,
      money: prev.money - cost,
      districts: prev.districts.map((d) =>
        d.id === district.id ? { ...d, level: currentLevel + 1 } : d
      ),
      selectedDistrict: prev.selectedDistrict?.id === district.id 
        ? { ...prev.selectedDistrict, level: currentLevel + 1 }
        : prev.selectedDistrict,
    }));
    sonnerToast.success('Turf Upgraded!', { description: `${district.name} is now Level ${currentLevel + 1}. Income multiplier: ${currentLevel + 1}x` });
  }, [gameState.money]);

  // Build property handler
  const handleBuildProperty = useCallback((district: District, propertyType: PropertyType) => {
    const propertyOptions: Record<PropertyType, Omit<Property, 'id' | 'level'>> = {
      nightclub: { type: 'nightclub', name: 'Nightclub', weeklyIncome: 500, recruitmentBonus: 2, cost: 5000, upkeep: 100, benefits: ['Increased local income', '+2 Crew Recruitment'] },
      karaoke: { type: 'karaoke', name: 'Karaoke Bar', weeklyIncome: 300, recruitmentBonus: 1, cost: 3000, upkeep: 50, benefits: ['Increased local income', '+1 Crew Recruitment'] },
      restaurant: { type: 'restaurant', name: 'Restaurant', weeklyIncome: 200, recruitmentBonus: 0, cost: 2000, upkeep: 40, benefits: ['Steady income'] },
      gambling_den: { type: 'gambling_den', name: 'Gambling Den', weeklyIncome: 800, recruitmentBonus: 1, cost: 8000, upkeep: 150, benefits: ['High income, high risk', '+1 Crew Recruitment'] },
      massage_parlor: { type: 'massage_parlor', name: 'Massage Parlor', weeklyIncome: 400, recruitmentBonus: 1, cost: 4000, upkeep: 80, benefits: ['Moderate income', '+1 Crew Recruitment'] },
      house: { type: 'house', name: 'Safe House', weeklyIncome: 0, recruitmentBonus: 0, cost: 1500, upkeep: 20, benefits: ['Reduces local heat by 5%', 'Provides safe haven'] },
      warehouse: { type: 'warehouse', name: 'Warehouse', weeklyIncome: 100, recruitmentBonus: 0, cost: 3000, upkeep: 70, benefits: ['Storage for illicit goods', '+10% smuggling profit'] },
      office: { type: 'office', name: 'Office', weeklyIncome: 150, recruitmentBonus: 0, cost: 2500, upkeep: 60, benefits: ['Legitimate front', 'Reduces heat gain from operations by 5%'] },
      mahjong: { type: 'mahjong', name: 'Mahjong Parlor', weeklyIncome: 250, recruitmentBonus: 1, cost: 2500, upkeep: 45, benefits: ['Steady income', '+1 Crew Recruitment'] },
      market: { type: 'market', name: 'Street Market Stall', weeklyIncome: 100, recruitmentBonus: 0, cost: 1000, upkeep: 15, benefits: ['Low income, low risk'] },
    };
    
    const option = propertyOptions[propertyType];
    if (!option || gameState.money < option.cost || district.controlPercent < 50) return;
    
    const newProperty: Property = {
      id: `${propertyType}_${Date.now()}`,
      type: propertyType,
      name: option.name,
      level: 1,
      weeklyIncome: option.weeklyIncome,
      recruitmentBonus: option.recruitmentBonus,
      cost: option.cost,
      upkeep: option.upkeep,
      benefits: option.benefits,
    };
    
    setGameState((prev) => ({
      ...prev,
      money: prev.money - option.cost,
      districts: prev.districts.map((d) =>
        d.id === district.id 
          ? { ...d, properties: [...(d.properties || []), newProperty] }
          : d
      ),
      selectedDistrict: prev.selectedDistrict?.id === district.id 
        ? { ...prev.selectedDistrict, properties: [...(prev.selectedDistrict.properties || []), newProperty] }
        : prev.selectedDistrict,
    }));
    sonnerToast.success('Property Built!', { description: `${option.name} established in ${district.name}.` });
  }, [gameState.money]);

  // Sell property handler
  const handleSellProperty = useCallback((districtId: string, propertyId: string) => {
    setGameState((prev) => {
      const district = prev.districts.find(d => d.id === districtId);
      if (!district) return prev;
      
      const property = district.properties?.find(p => p.id === propertyId);
      if (!property) return prev;
      
      // Refund 50% of property cost
      const refund = Math.floor(property.cost * 0.5);
      
      return {
        ...prev,
        money: prev.money + refund,
        districts: prev.districts.map(d =>
          d.id === districtId
            ? {
                ...d,
                properties: d.properties?.filter(p => p.id !== propertyId) || [],
              }
            : d
        ),
        selectedDistrict:
          prev.selectedDistrict?.id === districtId
            ? {
                ...prev.selectedDistrict,
                properties: prev.selectedDistrict.properties?.filter(p => p.id !== propertyId) || [],
              }
            : prev.selectedDistrict,
      };
    });
    sonnerToast.success('Property Sold!', { description: `You received $${Math.floor(gameState.districts.find(d => d.id === districtId)?.properties?.find(p => p.id === propertyId)?.cost * 0.5 || 0)} from the sale.` });
  }, [gameState.districts]);

  // Combat handlers
  const handleStartCombat = useCallback(() => {
    const combat = createTrainingCombat(gameState.crew);
    setGameState((prev) => ({ ...prev, combat }));
    setActiveTab('combat');
  }, [gameState.crew]);

  const handleSelectUnit = useCallback((unitId: string) => {
    setGameState((prev) => {
      if (!prev.combat) return prev;
      return { ...prev, combat: { ...prev.combat, selectedUnit: unitId } };
    });
  }, []);

  const handleMoveUnit = useCallback((x: number, y: number) => {
    setGameState((prev) => {
      if (!prev.combat?.selectedUnit) return prev;
      const unit = prev.combat.playerUnits.find(u => u.id === prev.combat?.selectedUnit);
      if (!unit || unit.hasActed) return prev;

      return {
        ...prev,
        combat: {
          ...prev.combat,
          playerUnits: prev.combat.playerUnits.map(u =>
            u.id === prev.combat?.selectedUnit ? { ...u, position: { x, y }, hasActed: true } : u
          ),
          combatLog: [...prev.combat.combatLog, `${unit.name} moved to (${x}, ${y})`],
        },
      };
    });
  }, []);

  const handleAttack = useCallback((targetId: string) => {
    setGameState((prev) => {
      if (!prev.combat?.selectedUnit) return prev;
      // Corrected line: Find the attacker by comparing unit ID with selectedUnit
      const attacker = prev.combat.playerUnits.find(u => u.id === prev.combat?.selectedUnit);
      if (!attacker || attacker.hasActed) return prev;

      const target = prev.combat.enemyUnits.find(u => u.id === targetId);
      if (!target) return prev;

      // Stat-based damage calculation
      const charStrength = prev.character?.stats.strength || 5;
      const baseDamage = attacker.damage + Math.floor(charStrength / 2);
      const damage = baseDamage + Math.floor(Math.random() * 10);
      const newHp = Math.max(0, target.hp - damage);

      return {
        ...prev,
        combat: {
          ...prev.combat,
          playerUnits: prev.combat.playerUnits.map(u =>
            u.id === prev.combat?.selectedUnit ? { ...u, hasActed: true } : u
          ),
          enemyUnits: prev.combat.enemyUnits.map(u =>
            u.id === target.id ? { ...u, hp: newHp } : u
          ).filter(u => u.hp > 0),
          combatLog: [...prev.combat.combatLog, `${attacker.name} deals ${damage} damage to ${target.name}!`],
        },
        totalKills: newHp <= 0 ? prev.totalKills + 1 : prev.totalKills,
      };
    });
  }, []);

  const handleBattleComplete = useCallback((result: BattleResult, districtId?: string) => {
    setGameState((prev) => {
      let newState = {
        ...prev,
        combat: null, // Clear combat state
        army: {
          ...prev.army,
          soldiers: Math.max(0, prev.army.soldiers - result.playerCasualties),
        },
      };
      
      if (result.victory && result.rewards) {
        newState.money += result.rewards.money;
        newState.reputation += result.rewards.reputation;
        
        // Update district control if attacking territory
        if (districtId) {
          newState.districts = prev.districts.map(d => 
            d.id === districtId 
              ? { 
                  ...d, 
                  controlPercent: Math.min(100, d.controlPercent + 25),
                  rivalPresence: Math.max(0, d.rivalPresence - 30),
                }
              : d
          );
        }
        
        sonnerToast.success('Victory!', { description: `Earned $${result.rewards.money} and +${result.rewards.reputation} Rep` });
      } else if (result.outcome === 'retreat') {
        newState.reputation = Math.max(0, newState.reputation + (result.consequences?.reputationLoss || 0)); // Retreat has rep loss
        sonnerToast.warning('Retreated', { description: result.messages[0] || 'You withdrew from the battle.' });
      } else {
        newState.reputation = Math.max(0, newState.reputation + (result.consequences?.reputationLoss || 0));
        newState.heat = Math.min(100, newState.heat + (result.heatGained || 0));
        sonnerToast.error('Defeat', { description: `Lost ${result.playerCasualties} soldiers.` });
      }
      
      return newState;
    });
  }, []);

  const handleEndTurn = useCallback(() => {
    setGameState((prev) => {
      if (!prev.combat) return prev;

      // Check victory
      if (prev.combat.enemyUnits.length === 0) {
        const reward = prev.combat.reward || { money: 500, reputation: 10 };
        handleBattleComplete({
          outcome: 'victory',
          victory: true,
          playerCasualties: 0, // Actual casualties handled by individual attacks
          enemyCasualties: 0,
          messages: ['All enemies defeated!'],
          heatGained: 10,
          retaliationChance: 0,
          rewards: reward,
        }, prev.combat.targetDistrict?.id);
        return { ...prev, combat: null }; // Combat will be cleared by handleBattleComplete
      }

      // Enemy AI
      let newPlayerUnits = [...prev.combat.playerUnits];
      const logs: string[] = [];

      prev.combat.enemyUnits.forEach(enemy => {
        const target = newPlayerUnits[Math.floor(Math.random() * newPlayerUnits.length)];
        if (target) {
          const damage = enemy.damage + Math.floor(Math.random() * 5);
          logs.push(`${enemy.name} attacks ${target.name} for ${damage} damage!`);
          newPlayerUnits = newPlayerUnits.map(u =>
            u.id === target.id ? { ...u, hp: Math.max(0, u.hp - damage) } : u
          ).filter(u => u.hp > 0);
        }
      });

      // Check defeat
      if (newPlayerUnits.length === 0) {
        handleBattleComplete({
          outcome: 'defeat',
          victory: false,
          playerCasualties: prev.army.soldiers, // All soldiers lost
          enemyCasualties: 0,
          messages: ['Your crew has fallen.'],
          heatGained: 15,
          retaliationChance: 30,
          consequences: { reputationLoss: 10 }
        }, prev.combat.targetDistrict?.id);
        return { ...prev, combat: null }; // Combat will be cleared by handleBattleComplete
      }

      return {
        ...prev,
        combat: {
          ...prev.combat,
          turn: prev.combat.turn + 1,
          playerUnits: newPlayerUnits.map(u => ({ ...u, hasActed: false })),
          combatLog: [...prev.combat.combatLog, ...logs, `--- Turn ${prev.combat.turn + 1} ---`],
        },
      };
    });
  }, [handleBattleComplete]);

  const handleRetreat = useCallback(() => {
    handleBattleComplete({
      outcome: 'retreat',
      victory: false,
      playerCasualties: 0,
      enemyCasualties: 0,
      messages: ['You withdrew from the battle.'],
      heatGained: 0,
      retaliationChance: 0,
      consequences: { reputationLoss: 3 }
    }, gameState.combat?.targetDistrict?.id);
  }, [handleBattleComplete, gameState.combat?.targetDistrict?.id]);

  // Crew/Family handlers
  // Removed handleRecruit function as general crew recruitment is no longer needed.

  const handleTrain = useCallback((member: CrewMember) => {
    if (gameState.actionsRemaining <= 0 || gameState.money < 300) return;
    setGameState((prev) => ({
      ...prev,
      actionsRemaining: prev.actionsRemaining - 1,
      money: prev.money - 300,
      crew: prev.crew.map(c => 
        c.id === member.id ? { ...c, skill: Math.min(100, c.skill + 5), loyalty: Math.min(100, c.loyalty + 3) } : c
      ),
    }));
    sonnerToast.success('Training Complete', { description: `${member.name} has improved.` });
  }, [gameState.actionsRemaining, gameState.money]);

  const handleAssign = useCallback((member: CrewMember) => {
    sonnerToast.info('Assignment', { description: `Assign ${member.name} to a task.` });
  }, []);

  const handleMeetFamily = useCallback((member: FamilyMember) => {
    if (gameState.actionsRemaining <= 0) return;
    
    // Charisma check for bonus
    const charisma = gameState.character?.stats.charisma || 5;
    const bonus = charisma > 6 ? 5 : 0;
    
    setGameState((prev) => ({
      ...prev,
      actionsRemaining: prev.actionsRemaining - 1,
      family: prev.family.map(f =>
        f.id === member.id ? { ...f, relationship: Math.min(100, f.relationship + 10 + bonus) } : f
      ),
      reputation: prev.reputation + 5,
    }));
    sonnerToast.success('Meeting Complete', { description: `Your relationship with ${member.name} improved.` });
  }, [gameState.actionsRemaining, gameState.character]);

  const handleGiftFamily = useCallback((member: FamilyMember) => {
    if (gameState.money < 500) return;
    setGameState((prev) => ({
      ...prev,
      money: prev.money - 500,
      family: prev.family.map(f =>
        f.id === member.id ? { ...f, relationship: Math.min(100, f.relationship + 15) } : f
      ),
    }));
    sonnerToast.success('Gift Given', { description: `${member.name} is pleased with your generosity.` });
  }, [gameState.money]);

  // Bank handlers
  const handleBankDeposit = useCallback((amount: number) => {
    if (gameState.money < amount) {
      sonnerToast.error('Insufficient Funds');
      return;
    }
    setGameState(prev => ({ 
      ...prev, 
      money: prev.money - amount,
      bankBalance: prev.bankBalance + amount
    }));
    sonnerToast.success('Deposited', { description: `$${amount.toLocaleString()} secured in bank` });
  }, [gameState.money]);

  const handleBankWithdraw = useCallback((amount: number) => {
    if (gameState.bankBalance < amount) {
      sonnerToast.error('Insufficient Bank Balance');
      return;
    }
    setGameState(prev => ({ 
      ...prev, 
      bankBalance: prev.bankBalance - amount,
      money: prev.money + amount
    }));
    sonnerToast.success('Withdrawn', { description: `$${amount.toLocaleString()} withdrawn to cash` });
  }, [gameState.bankBalance]);

  // Calculate total portfolio value
  const calculatePortfolioValue = useCallback(() => {
    return Object.entries(portfolio).reduce((total, [stockId, entry]) => {
      const currentPrice = stockPrices[stockId] || entry.avgBuyPrice;
      return total + (entry.shares * currentPrice);
    }, 0);
  }, [portfolio, stockPrices]);

  const handleCrewContact = useCallback((crewId: string) => {
    const member = gameState.crew.find(c => c.id === crewId);
    if (member) {
      sonnerToast.info('Conversation', { description: `You spoke with ${member.name}` });
    }
  }, [gameState.crew]);

  const handleFamilyContact = useCallback((familyId: string) => {
    const member = gameState.family.find(f => f.id === familyId);
    if (member) {
      sonnerToast.info('Check In', { description: `You checked in with ${member.name}` });
    }
  }, [gameState.family]);

  // Stock market handlers
  const handleBuyStock = useCallback((stockId: string, shares: number, totalCost: number, pricePerShare: number) => {
    if (gameState.money < totalCost) {
      sonnerToast.error('Insufficient Funds');
      return;
    }
    setGameState(prev => ({ ...prev, money: prev.money - totalCost }));
    setPortfolio(prev => {
      const existing = prev[stockId];
      if (existing) {
        // Calculate new average buy price
        const totalShares = existing.shares + shares;
        const totalCostBasis = (existing.shares * existing.avgBuyPrice) + totalCost;
        return { 
          ...prev, 
          [stockId]: { 
            shares: totalShares, 
            avgBuyPrice: totalCostBasis / totalShares 
          } 
        };
      }
      return { ...prev, [stockId]: { shares, avgBuyPrice: pricePerShare } };
    });
    sonnerToast.success('Stock Purchased', { description: `Bought ${shares} shares for $${totalCost.toLocaleString()}` });
  }, [gameState.money]);

  const handleSellStock = useCallback((stockId: string, shares: number, totalValue: number) => {
    const entry = portfolio[stockId];
    const ownedShares = entry?.shares || 0;
    if (shares > ownedShares) {
      sonnerToast.error('Insufficient Shares');
      return;
    }
    setPortfolio(prev => {
      const existing = prev[stockId];
      if (!existing) return prev;
      const newShares = existing.shares - shares;
      if (newShares <= 0) {
        const { [stockId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [stockId]: { ...existing, shares: newShares } };
    });
    setGameState(prev => ({ ...prev, money: prev.money + totalValue }));
    sonnerToast.success('Stock Sold', { description: `Sold ${shares} shares for $${totalValue.toLocaleString()}` });
  }, [portfolio]);

  const handleUpgradeStat = useCallback((stat: keyof PlayerCharacter['stats']) => {
    if (unspentSkillPoints <= 0 || !gameState.character) return;
    
    setUnspentSkillPoints(prev => prev - 1);
    setGameState(prev => ({
      ...prev,
      character: prev.character ? {
        ...prev.character,
        stats: {
          ...prev.character.stats,
          [stat]: Math.min(10, prev.character.stats[stat] + 1)
        }
      } : null
    }));
    sonnerToast.success('Stat Upgraded', { description: `${stat} increased!` });
  }, [unspentSkillPoints, gameState.character]);

  // Soldier recruitment handler (moved from MobileCombatView)
  const handleRecruitSoldiers = useCallback((count: number) => {
    const cost = count * 100;
    if (gameState.money >= cost && gameState.army.soldiers + count <= gameState.army.maxSoldiers) {
      setGameState(prev => ({
        ...prev,
        money: prev.money - cost,
        army: {
          ...prev.army,
          soldiers: prev.army.soldiers + count,
        },
      }));
      sonnerToast.success('Soldiers Recruited', { description: `+${count} soldiers joined your army.` });
    } else if (gameState.money < cost) {
      sonnerToast.error('Insufficient Funds', { description: `You need $${cost} to recruit ${count} soldiers.` });
    } else {
      sonnerToast.error('Army Capacity Full', { description: `You can only recruit up to ${gameState.army.maxSoldiers} soldiers.` });
    }
  }, [gameState.money, gameState.army.soldiers, gameState.army.maxSoldiers]);

  const handleRecruitRightHand = useCallback(() => {
    if (gameState.money >= RIGHT_HAND_COST && !gameState.rightHandMan) {
      const rightHand: CrewMember = {
        id: 'right_hand_1',
        name: ['Iron Fist Wong', 'Silent Lam', 'Big Brother Chan', 'Ghost Lee'][Math.floor(Math.random() * 4)],
        role: 'Right Hand',
        loyalty: 70,
        fear: 30,
        skill: 75,
        upkeep: 500,
        isRightHand: true,
        relationship: {
          trust: 50,
          respect: 50,
          secrets: [],
          betrayalRisk: 5,
        },
      };
      setGameState(prev => ({
        ...prev,
        money: prev.money - RIGHT_HAND_COST,
        crew: [...prev.crew, rightHand], // Add to general crew list
        rightHandMan: rightHand,
      }));
      sonnerToast.success('Right Hand Recruited', { description: `${rightHand.name} is now your trusted lieutenant.` });
    } else if (gameState.rightHandMan) {
      sonnerToast.error('Already Recruited', { description: 'You already have a Right Hand Man.' });
    } else {
      sonnerToast.error('Insufficient Funds', { description: `You need $${RIGHT_HAND_COST.toLocaleString()} to recruit a Right Hand Man.` });
    }
  }, [gameState.money, gameState.rightHandMan]);

  // Determine if direct soldier recruitment via panel is available
  const canRecruitSoldiersViaPanel = 
    (gameState.rank === 'Street Thug' && gameState.territoriesClaimed === 0) || 
    (gameState.hasUnlockedSoldiers && gameState.territoriesClaimed === 0);

  // Show character creation if no character
  if (showCharacterCreation) {
    return <CharacterCreation onComplete={handleCharacterComplete} />;
  }

  return (
    <>
      <MobileLayout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onPhoneOpen={() => setShowPhone(true)}
        week={gameState.week}
        rank={gameState.rank}
        actionsRemaining={gameState.actionsRemaining}
        money={gameState.money}
        reputation={gameState.reputation}
        heat={gameState.heat}
        loyalty={gameState.loyalty}
        combatActive={gameState.combat?.active}
        onEndWeek={handleEndWeek}
      >
        {activeTab === 'dashboard' && (
          <MobileDashboard
            actionsRemaining={gameState.actionsRemaining}
            events={gameState.events}
            districts={gameState.districts}
            money={gameState.money}
            reputation={gameState.reputation}
            character={gameState.character}
            objectives={gameState.objectives}
            onActionSelect={handleActionSelect}
            onTabChange={setActiveTab}
            onJobSelect={handleJobSelect}
          />
        )}

        {activeTab === 'territory' && (
          <MobileTerritoryMap
            districts={gameState.districts}
            selectedDistrict={gameState.selectedDistrict}
            actionsRemaining={gameState.actionsRemaining}
            money={gameState.money}
            onDistrictSelect={handleDistrictSelect}
            onScout={handleScout}
            onClaim={handleClaim}
            onFortify={handleFortify}
            onUpgradeTurf={handleUpgradeTurf}
            onBuildProperty={handleBuildProperty}
            onSellProperty={handleSellProperty}
          />
        )}

        {activeTab === 'crew' && (
          <MobileCrewList
            crew={gameState.crew}
            money={gameState.money} // Pass money prop
            actionsRemaining={gameState.actionsRemaining}
            playerRank={gameState.rank}
            rightHandMan={gameState.rightHandMan}
            hasUnlockedRightHand={gameState.hasUnlockedRightHand}
            hasUnlockedSoldiers={gameState.hasUnlockedSoldiers}
            army={gameState.army}
            onTrain={handleTrain}
            onAssign={(member, role) => { /* Implement assign logic */ }}
            onGift={(member) => {
              const amount = member.role === 'Right Hand' ? 500 : 200;
              if (gameState.money >= amount) {
                setGameState(prev => ({
                  ...prev,
                  money: prev.money - amount,
                  crew: prev.crew.map(c => 
                    c.id === member.id 
                      ? { ...c, loyalty: Math.min(100, c.loyalty + 10) }
                      : c
                  ),
                  rightHandMan: prev.rightHandMan?.id === member.id
                    ? {
                        ...prev.rightHandMan,
                        loyalty: Math.min(100, prev.rightHandMan.loyalty + 10),
                        relationship: prev.rightHandMan.relationship
                          ? {
                              ...prev.rightHandMan.relationship,
                              trust: Math.min(100, prev.rightHandMan.relationship.trust + 5),
                              betrayalRisk: Math.max(0, prev.rightHandMan.relationship.betrayalRisk - 3),
                            }
                          : undefined,
                      }
                    : prev.rightHandMan,
                }));
                sonnerToast.success("Gift Given", {
                  description: `${member.name}'s loyalty increased!`,
                });
              }
            }}
            onRecruitSoldiers={handleRecruitSoldiers} // Pass the handler
            onRecruitRightHand={handleRecruitRightHand} // Pass the handler
            canRecruitSoldiersViaPanel={canRecruitSoldiersViaPanel} // Pass new prop
            territoriesClaimed={gameState.territoriesClaimed} // Pass new prop
          />
        )}

        {activeTab === 'family' && (
          <MobileFamilyPanel
            family={gameState.family}
            money={gameState.money}
            actionsRemaining={gameState.actionsRemaining}
            onMeet={handleMeetFamily}
            onGift={handleGiftFamily}
          />
        )}

        {activeTab === 'combat' && (
          <MobileCombatView
            army={gameState.army}
            hasUnlockedSoldiers={gameState.hasUnlockedSoldiers}
            money={gameState.money}
            reputation={gameState.reputation}
            heat={gameState.heat}
            districts={gameState.districts}
            combat={gameState.combat} // Pass combat state
            onRecruitSoldiers={handleRecruitSoldiers} // Keep for consistency, though primary recruitment is now in Crew tab
            onBattleComplete={handleBattleComplete} // Pass the battle complete handler
            onStartCombat={handleStartCombat} // Pass the start combat handler
          />
        )}
      </MobileLayout>

      {/* Narrative Event Modal */}
      {gameState.activeEvent && (
        <NarrativeEvent
          event={gameState.activeEvent}
          onChoice={handleEventChoice}
          onDismiss={handleDismissEvent}
        />
      )}

      {/* Action Result Modal */}
      {actionResult && (
        <ActionResult
          result={actionResult}
          onClose={() => setActionResult(null)}
        />
      )}

      {/* Phone Interface */}
      <MobilePhone
        isOpen={showPhone}
        onClose={() => setShowPhone(false)}
        character={gameState.character}
        crew={gameState.crew}
        family={gameState.family}
        money={gameState.money}
        bankBalance={gameState.bankBalance}
        portfolioValue={calculatePortfolioValue()}
        weeklyNews={gameState.weekHistory.length > 0 
          ? gameState.weekHistory[gameState.weekHistory.length - 1].worldEvents 
          : ['Welcome to Hong Kong, 1997. The handover approaches...']
        }
        intel={[]}
        portfolio={portfolio}
        unspentSkillPoints={unspentSkillPoints}
        playerRank={gameState.rank}
        playerReputation={gameState.reputation}
        districts={gameState.districts}
        familyName="Sun Yee On"
        onDeposit={handleBankDeposit}
        onWithdraw={handleBankWithdraw}
        onCrewContact={handleCrewContact}
        onFamilyContact={handleFamilyContact}
        onBuyStock={handleBuyStock}
        onSellStock={handleSellStock}
        onUpgradeStat={handleUpgradeStat}
        onGiftCrew={(crewId, amount) => {
          if (gameState.money >= amount) {
            setGameState(prev => ({
              ...prev,
              money: prev.money - amount,
              crew: prev.crew.map(c => c.id === crewId ? { ...c, loyalty: Math.min(100, c.loyalty + Math.floor(amount / 100)) } : c)
            }));
            sonnerToast.success('Gift Sent', { description: `Loyalty increased!` });
          }
        }}
        onSendCrewMission={(crewId) => {
          const member = gameState.crew.find(c => c.id === crewId);
          if (member?.missionCooldown && member.missionCooldown > 0) {
            sonnerToast.error('On Cooldown', { description: `${member.name} needs ${member.missionCooldown} more week(s) to recover.` });
            return;
          }
          const success = Math.random() > 0.3;
          const reward = success ? 500 + Math.floor(Math.random() * 1000) : 0;
          const injury = !success && Math.random() > 0.5;
          setGameState(prev => ({
            ...prev,
            money: prev.money + reward,
            crew: prev.crew.map(c => c.id === crewId ? { 
              ...c, 
              hp: injury ? Math.max(10, (c.hp || 80) - 20) : c.hp,
              loyalty: success ? Math.min(100, c.loyalty + 5) : Math.max(0, c.loyalty - 5),
              missionCooldown: 2 // 2 week cooldown
            } : c)
          }));
          sonnerToast[success ? 'success' : 'error'](
            success ? 'Mission Success!' : 'Mission Failed', 
            { description: success ? `Earned $${reward}` : injury ? 'Crew member was injured.' : 'No returns.' }
          );
        }}
        onMeetLeader={(memberId) => {
          setGameState(prev => ({ ...prev, reputation: prev.reputation + 5 }));
        }}
        onRequestFavor={(memberId, favorType) => {
          if (favorType === 'money') {
            const amount = 2000 + Math.floor(Math.random() * 3000);
            setGameState(prev => ({ ...prev, money: prev.money + amount }));
            sonnerToast.success('Favor Granted', { description: `Received $${amount} loan from the family.` });
          } else if (favorType === 'protection') {
            setGameState(prev => ({ ...prev, heat: Math.max(0, prev.heat - 25) }));
            sonnerToast.success('Protection Granted', { description: 'Family backing reduces your heat.' });
          } else {
            sonnerToast.info('Favor Noted', { description: 'The family will consider your request.' });
          }
        }}
        onChallenge={(memberId) => sonnerToast.warning('Challenge Issued', { description: 'Prepare for confrontation!' })}
      />
    </>
  );
};

// Helper functions
function getSuccessMessage(action: GameAction): string {
  const messages: Record<string, string[]> = {
    shakedown: ['The business owners paid up without trouble.', 'Easy money. They know better than to resist.'],
    extortion: ['The target was terrified. Big payout.', 'Your reputation precedes you.'],
    raid: ['The den fell without much resistance.', 'Their operation is yours now.'],
    intercept: ['Clean grab. The cargo is secured.', 'The rivals never saw it coming.'],
  };
  const actionMessages = messages[action.id] || ['Operation successful.', 'Well executed.'];
  return actionMessages[Math.floor(Math.random() * actionMessages.length)];
}

function getFailureMessage(action: GameAction): string {
  const messages: Record<string, string[]> = {
    shakedown: ['They called the cops. Had to bail.', 'Someone tipped them off.'],
    extortion: ['The target had protection. Close call.', 'Things got messy.'],
    raid: ['It was a setup! Barely got out.', 'They were ready for us.'],
    intercept: ['The shipment was a decoy.', 'Rival backup arrived too fast.'],
  };
  const actionMessages = messages[action.id] || ['Complications arose.', 'Things didn\'t go as planned.'];
  return actionMessages[Math.floor(Math.random() * actionMessages.length)];
}

function createCombatFromAmbush(crew: CrewMember[]): CombatState {
  const playerUnits: CombatUnit[] = crew.slice(0, 3).map((c, i) => ({
    id: c.id,
    name: c.name,
    unitType: c.role.toLowerCase() as CombatUnitType, // Map crew role to unit type
    hp: c.hp || 80,
    maxHp: c.maxHp || 80,
    damage: Math.floor(c.skill / 3) + (c.role === 'Bruiser' || c.role === 'Enforcer' ? 5 : 0),
    speed: Math.floor(c.skill / 4) + (c.role === 'Ghost' || c.role === 'Scout' ? 3 : 0),
    morale: c.loyalty,
    position: { x: 1, y: i + 1 },
    isEnemy: false,
    hasActed: false,
  }));

  const enemyUnits: CombatUnit[] = [
    { id: 'e1', name: 'Rival Thug', unitType: 'rival_thug', hp: 50, maxHp: 50, damage: 12, speed: 4, morale: 60, position: { x: 10, y: 2 }, isEnemy: true, hasActed: false },
    { id: 'e2', name: 'Rival Thug', unitType: 'rival_thug', hp: 50, maxHp: 50, damage: 12, speed: 4, morale: 60, position: { x: 10, y: 4 }, isEnemy: true, hasActed: false },
    { id: 'e3', name: 'Rival Enforcer', unitType: 'rival_enforcer', hp: 70, maxHp: 70, damage: 18, speed: 3, morale: 70, position: { x: 10, y: 3 }, isEnemy: true, hasActed: false },
  ];

  return {
    active: true,
    turn: 1,
    playerUnits,
    enemyUnits,
    selectedUnit: null,
    combatLog: ['Ambush! Rivals attack!'],
    reward: { money: 800, reputation: 15 },
    targetDistrict: undefined, // No specific district for ambush
  };
}

function createCombatFromTerritory(crew: CrewMember[], district: District): CombatState {
  const enemyCount = Math.ceil(district.rivalPresence / 30);
  const playerUnits: CombatUnit[] = crew.slice(0, 3).map((c, i) => ({
    id: c.id,
    name: c.name,
    unitType: c.role.toLowerCase() as CombatUnitType,
    hp: c.hp || 80,
    maxHp: c.maxHp || 80,
    damage: Math.floor(c.skill / 3) + (c.role === 'Bruiser' || c.role === 'Enforcer' ? 5 : 0),
    speed: Math.floor(c.skill / 4) + (c.role === 'Ghost' || c.role === 'Scout' ? 3 : 0),
    morale: c.loyalty,
    position: { x: 1, y: i + 1 },
    isEnemy: false,
    hasActed: false,
  }));

  const enemyUnits: CombatUnit[] = Array.from({ length: Math.min(enemyCount, 4) }).map((_, i) => {
    const unitTypeRoll = Math.random();
    let unitType: CombatUnitType = 'rival_thug';
    let name = `${district.name} Thug`;
    let hp = 40 + Math.floor(Math.random() * 20);
    let damage = 10 + Math.floor(Math.random() * 5);
    let speed = 3;
    let morale = 70;

    if (unitTypeRoll > 0.7) {
      unitType = 'rival_enforcer';
      name = `${district.name} Enforcer`;
      hp = 60 + Math.floor(Math.random() * 20);
      damage = 15 + Math.floor(Math.random() * 8);
      speed = 4;
      morale = 80;
    } else if (unitTypeRoll > 0.9 && i === 0) { // Only one leader per battle
      unitType = 'rival_leader';
      name = `${district.rivalFaction || 'Rival'} Captain`;
      hp = 80 + Math.floor(Math.random() * 30);
      damage = 20 + Math.floor(Math.random() * 10);
      speed = 5;
      morale = 90;
    }

    return {
      id: `e${i}`,
      name,
      unitType,
      hp,
      maxHp: hp,
      damage,
      speed,
      morale,
      position: { x: 10, y: i + 1 },
      isEnemy: true,
      hasActed: false,
    };
  });

  return {
    active: true,
    turn: 1,
    playerUnits,
    enemyUnits,
    selectedUnit: null,
    combatLog: [`Entering ${district.name}... Rivals spotted!`],
    reward: { money: Math.floor(district.wealth * 20), reputation: 25 },
    targetDistrict: district, // Add targetDistrict here
  };
}

function createTrainingCombat(crew: CrewMember[]): CombatState {
  const playerUnits: CombatUnit[] = crew.slice(0, 3).map((c, i) => ({
    id: c.id,
    name: c.name,
    unitType: c.role.toLowerCase() as CombatUnitType,
    hp: c.hp || 80,
    maxHp: c.maxHp || 80,
    damage: Math.floor(c.skill / 3) + (c.role === 'Bruiser' || c.role === 'Enforcer' ? 5 : 0),
    speed: Math.floor(c.skill / 4) + (c.role === 'Ghost' || c.role === 'Scout' ? 3 : 0),
    morale: c.loyalty,
    position: { x: 1, y: i + 1 },
    isEnemy: false,
    hasActed: false,
  }));

  const enemyUnits: CombatUnit[] = [
    { id: 'e1', name: 'Training Dummy', unitType: 'training_dummy', hp: 60, maxHp: 60, damage: 8, speed: 2, morale: 100, position: { x: 10, y: 2 }, isEnemy: true, hasActed: false },
    { id: 'e2', name: 'Training Dummy', unitType: 'training_dummy', hp: 60, maxHp: 60, damage: 8, speed: 2, morale: 100, position: { x: 10, y: 4 }, isEnemy: true, hasActed: false },
  ];

  return {
    active: true,
    turn: 1,
    playerUnits,
    enemyUnits,
    selectedUnit: null,
    combatLog: ['Training combat started.'],
    reward: { money: 100, reputation: 5 },
    targetDistrict: undefined, // No target district for training
  };
}

function updateObjective(objectives: GameState['objectives'], id: string, progressDelta: number): GameState['objectives'] {
  return objectives.map(obj => {
    if (obj.id === id && !obj.completed) {
      const newProgress = Math.min(obj.target, obj.progress + progressDelta);
      return {
        ...obj,
        progress: newProgress,
        completed: newProgress >= obj.target,
      };
    }
    return obj;
  });
}

function generateCrewName(): string {
  const firstNames = ['Big', 'Little', 'Iron', 'Silent', 'Lucky', 'Mad', 'Fast', 'Crazy'];
  const lastNames = ['Wong', 'Chan', 'Lee', 'Lau', 'Cheung', 'Ng', 'Tam', 'Ho'];
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

function generateWorldEvents(state: GameState): string[] {
  const events: string[] = [];
  
  // Rival movements
  const rivalDistricts = state.districts.filter(d => d.rivalPresence > 60 && d.explored);
  if (rivalDistricts.length > 0) {
    const district = rivalDistricts[Math.floor(Math.random() * rivalDistricts.length)];
    const faction = district.rivalFaction || '14K';
    events.push(`${faction} activity reported in ${district.name}`);
  }

  // Police activity based on heat
  if (state.heat > 50) {
    events.push('ICAC launches anti-corruption investigation in Kowloon');
  } else if (state.heat > 30) {
    events.push('Police increase patrols in Central district');
  }

  // Random world flavor
  const worldFlavor = [
    'Typhoon warning issued for the weekend',
    'Stock market sees record gains',
    'British officials meet with Beijing representatives',
    'New ferry service opens to Macau',
    'Temple Street Night Market reports record visitors',
  ];
  events.push(worldFlavor[Math.floor(Math.random() * worldFlavor.length)]);

  return events;
}

// Simplified AI Battle Simulation for end-of-week attacks
function simulateRivalAttack(playerArmy: GameState['army'], district: District, rival: typeof RIVAL_FACTIONS[0]): BattleResult {
  // Player's defense strength
  let playerDefense = (playerArmy.soldiers * (playerArmy.soldierQuality / 100)) + (district.level || 1) * 10 + (district.stability / 2);
  playerDefense += playerArmy.morale / 5; // Morale contributes to defense
  
  // Rival's attack strength
  let rivalAttack = (rival.strength * 1.5) + (rival.crewSize / 10); // Rival strength and crew size
  rivalAttack += district.rivalPresence / 2; // Higher rival presence in district makes them stronger

  // Random factor
  playerDefense *= (0.8 + Math.random() * 0.4); // +/- 20%
  rivalAttack *= (0.8 + Math.random() * 0.4); // +/- 20%

  let outcome: 'victory' | 'defeat';
  let playerCasualties = 0;
  let enemyCasualties = 0;
  let heatGained = 0;
  let retaliationChance = 0;
  let messages: string[] = [];

  if (playerDefense >= rivalAttack) {
    // Player defends successfully
    outcome = 'victory';
    playerCasualties = Math.floor(playerArmy.soldiers * (Math.random() * 0.05)); // Minor casualties
    enemyCasualties = Math.floor(rivalAttack / 10); // Some enemy losses
    heatGained = 5;
    retaliationChance = 10;
    messages.push(`Your forces successfully defended ${district.name} from ${rival.name}.`);
  } else {
    // Player loses defense
    outcome = 'defeat';
    playerCasualties = Math.floor(playerArmy.soldiers * (0.1 + Math.random() * 0.1)); // Moderate casualties
    enemyCasualties = Math.floor(playerDefense / 10); // Some enemy losses
    heatGained = 15;
    retaliationChance = 30;
    messages.push(`${rival.name} launched a successful attack on ${district.name}. Your control is weakened.`);
  }

  return {
    outcome,
    victory: outcome === 'victory',
    playerCasualties,
    enemyCasualties,
    messages,
    heatGained,
    retaliationChance,
  };
}