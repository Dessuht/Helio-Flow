import { useState } from 'react';
import { Eye, Shield, Crosshair, DollarSign, Crown, Skull, ChevronDown, ChevronUp, TrendingUp, Building2, Plus, Home, Warehouse, Briefcase, Trash2 } from 'lucide-react';
import { District, Property, PropertyType } from '@/types/game';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from '@/components/ui/progress';
import { HongKongLeafletMap } from './HongKongLeafletMap';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface MobileTerritoryMapProps {
  districts: District[];
  selectedDistrict: District | null;
  actionsRemaining: number;
  money: number;
  onDistrictSelect: (district: District) => void;
  onScout: (district: District) => void;
  onClaim: (district: District) => void;
  onFortify: (district: District) => void;
  onUpgradeTurf?: (district: District) => void;
  onBuildProperty?: (district: District, propertyType: PropertyType) => void;
  onSellProperty?: (districtId: string, propertyId: string) => void;
}

const PROPERTY_OPTIONS: { type: PropertyType; name: string; cost: number; income: number; upkeep: number; recruitmentBonus: number; benefits: string[] }[] = [
  { type: 'nightclub', name: 'Nightclub', cost: 5000, income: 500, upkeep: 100, recruitmentBonus: 2, benefits: ['Increased local income', '+2 Crew Recruitment'] },
  { type: 'karaoke', name: 'Karaoke Bar', cost: 3000, income: 300, upkeep: 50, recruitmentBonus: 1, benefits: ['Increased local income', '+1 Crew Recruitment'] },
  { type: 'restaurant', name: 'Restaurant', cost: 2000, income: 200, upkeep: 40, recruitmentBonus: 0, benefits: ['Steady income'] },
  { type: 'gambling_den', name: 'Gambling Den', cost: 8000, income: 800, upkeep: 150, recruitmentBonus: 1, benefits: ['High income, high risk', '+1 Crew Recruitment'] },
  { type: 'massage_parlor', name: 'Massage Parlor', cost: 4000, income: 400, upkeep: 80, recruitmentBonus: 1, benefits: ['Moderate income', '+1 Crew Recruitment'] },
  { type: 'house', name: 'Safe House', cost: 1500, income: 0, upkeep: 20, recruitmentBonus: 0, benefits: ['Reduces local heat by 5%', 'Provides safe haven'] },
  { type: 'warehouse', name: 'Warehouse', cost: 3000, income: 100, upkeep: 70, recruitmentBonus: 0, benefits: ['Storage for illicit goods', '+10% smuggling profit'] },
  { type: 'office', name: 'Office', cost: 2500, income: 150, upkeep: 60, recruitmentBonus: 0, benefits: ['Legitimate front', 'Reduces heat gain from operations by 5%'] },
];

const UPGRADE_COSTS = [0, 2000, 5000, 10000, 20000]; // Cost to upgrade to level 2, 3, 4, 5

const FACTION_STYLES = {
  player: { bg: 'bg-primary/30', border: 'border-primary', text: 'text-primary' },
  '14K': { bg: 'bg-red-500/30', border: 'border-red-500', text: 'text-red-500' },
  'Wo Shing Wo': { bg: 'bg-blue-500/30', border: 'border-blue-500', text: 'text-blue-500' },
  'Big Circle Boys': { bg: 'bg-green-500/30', border: 'border-green-500', text: 'text-green-500' },
  neutral: { bg: 'bg-muted/30', border: 'border-muted-foreground/30', text: 'text-muted-foreground' },
  contested: { bg: 'bg-purple-500/20', border: 'border-purple-500', text: 'text-purple-500' },
};

const getFactionFromDistrict = (district: District): keyof typeof FACTION_STYLES => {
  if (district.controlPercent >= 50) return 'player';
  if (district.rivalPresence >= 70 && district.rivalFaction && district.rivalFaction !== 'none') {
    return district.rivalFaction as keyof typeof FACTION_STYLES;
  }
  if (district.rivalPresence >= 30 && district.controlPercent >= 20) return 'contested';
  return 'neutral';
};

const getPropertyIcon = (type: PropertyType) => {
  switch (type) {
    case 'house': return <Home className="h-4 w-4" />;
    case 'warehouse': return <Warehouse className="h-4 w-4" />;
    case 'office': return <Briefcase className="h-4 w-4" />;
    default: return <Building2 className="h-4 w-4" />;
  }
};

export const MobileTerritoryMap = ({
  districts,
  selectedDistrict,
  actionsRemaining,
  money,
  onDistrictSelect,
  onScout,
  onClaim,
  onFortify,
  onUpgradeTurf,
  onBuildProperty,
  onSellProperty,
}: MobileTerritoryMapProps) => {
  const [showDialog, setShowDialog] = useState(false);
  const [showList, setShowList] = useState(true);

  const handleDistrictClick = (district: District) => {
    onDistrictSelect(district);
    setShowDialog(true);
  };

  const handleMapDistrictSelect = (district: District) => {
    onDistrictSelect(district);
    setShowDialog(true);
  };

  const controlledCount = districts.filter(d => d.controlPercent >= 50).length;
  const contestedCount = districts.filter(d => d.controlPercent > 0 && d.controlPercent < 50).length;
  const hostileCount = districts.filter(d => d.rivalPresence >= 70).length;

  return (
    <div className="flex flex-col p-4 space-y-3 pb-20">
      {/* Map Container - Fixed height, proper containment */}
      <div className="w-full rounded-lg overflow-hidden border border-border" style={{ isolation: 'isolate' }}>
        <HongKongLeafletMap
          districts={districts}
          selectedDistrict={selectedDistrict}
          onDistrictSelect={handleMapDistrictSelect}
        />
      </div>

      {/* Stats Bar - Compact */}
      <div className="grid grid-cols-3 gap-2 p-2 bg-card rounded-lg border border-border">
        <div className="text-center">
          <div className="text-base font-display text-primary">{controlledCount}</div>
          <div className="text-[9px] text-muted-foreground">CONTROLLED</div>
        </div>
        <div className="text-center">
          <div className="text-base font-display text-purple-500">{contestedCount}</div>
          <div className="text-[9px] text-muted-foreground">CONTESTED</div>
        </div>
        <div className="text-center">
          <div className="text-base font-display text-destructive">{hostileCount}</div>
          <div className="text-[9px] text-muted-foreground">HOSTILE</div>
        </div>
      </div>

      {/* Territory List - Always visible by default */}
      <div className="bg-card rounded-lg border border-border">
        <button 
          onClick={() => setShowList(!showList)}
          className="w-full p-2 flex items-center justify-between text-sm font-medium text-foreground"
        >
          <span>Territory List ({districts.length})</span>
          {showList ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        
        {showList && (
          <div className="max-h-48 overflow-y-auto px-3 pb-3 space-y-2">
            {districts.map((district) => {
              const faction = getFactionFromDistrict(district);
              const styles = FACTION_STYLES[faction];
              
              return (
                <button
                  key={district.id}
                  onClick={() => handleDistrictClick(district)}
                  className={`
                    w-full p-3 rounded-lg border text-left text-sm
                    ${styles.bg} ${styles.border}
                    transition-all active:scale-[0.98]
                    ${!district.explored ? 'opacity-60' : ''}
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {faction === 'player' && <Crown className="h-3 w-3 text-primary" />}
                      {faction !== 'player' && faction !== 'neutral' && faction !== 'contested' && (
                        <Skull className="h-3 w-3" />
                      )}
                      <span className="font-medium text-foreground">{district.name}</span>
                    </div>
                    {district.explored ? (
                      <span className={`text-xs ${styles.text}`}>{district.controlPercent}%</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">?</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* District Detail Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-card border-border max-w-sm mx-4">
          {selectedDistrict && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-foreground flex items-center gap-2">
                  {selectedDistrict.name}
                  {selectedDistrict.rivalFaction && selectedDistrict.rivalFaction !== 'none' && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/20 text-destructive">
                      {selectedDistrict.rivalFaction}
                    </span>
                  )}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                {selectedDistrict.explored ? (
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 mb-3">
                      <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
                      <TabsTrigger value="upgrade" className="text-xs">Upgrade</TabsTrigger>
                      <TabsTrigger value="properties" className="text-xs">Properties</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-3">
                      {/* Level indicator */}
                      <div className="flex items-center justify-between p-2 rounded-lg bg-primary/10 border border-primary/30">
                        <span className="text-sm text-muted-foreground">Turf Level</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((lvl) => (
                            <div
                              key={lvl}
                              className={`w-4 h-4 rounded-sm ${lvl <= (selectedDistrict.level || 1) ? 'bg-primary' : 'bg-muted'}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Your Control</span>
                            <span className="text-primary">{selectedDistrict.controlPercent}%</span>
                          </div>
                          <Progress value={selectedDistrict.controlPercent} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Rival Presence</span>
                            <span className="text-destructive">{selectedDistrict.rivalPresence}%</span>
                          </div>
                          <Progress value={selectedDistrict.rivalPresence} className="h-2 [&>div]:bg-destructive" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2 rounded-lg bg-muted/30 text-center">
                          <DollarSign className="h-3 w-3 text-gold mx-auto mb-0.5" />
                          <div className="text-sm font-medium text-gold">
                            ${Math.floor((selectedDistrict.wealth * selectedDistrict.controlPercent / 100) * (selectedDistrict.level || 1) * 10 + (selectedDistrict.properties || []).reduce((sum, p) => sum + p.weeklyIncome, 0))}
                          </div>
                          <div className="text-[9px] text-muted-foreground">WEEKLY INCOME</div>
                        </div>
                        <div className="p-2 rounded-lg bg-muted/30 text-center">
                          <Building2 className="h-3 w-3 text-accent mx-auto mb-0.5" />
                          <div className="text-sm font-medium text-accent">{selectedDistrict.properties?.length || 0}</div>
                          <div className="text-[9px] text-muted-foreground">PROPERTIES</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <button
                          onClick={() => { onClaim(selectedDistrict); setShowDialog(false); }}
                          disabled={actionsRemaining <= 0 || money < 1000 || selectedDistrict.controlPercent > 50}
                          className="w-full btn-blood py-2.5 rounded-lg font-medium text-primary-foreground disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                        >
                          <Crosshair className="h-4 w-4" />
                          Claim Turf ($1000)
                        </button>
                        <button
                          onClick={() => { onFortify(selectedDistrict); setShowDialog(false); }}
                          disabled={actionsRemaining <= 0 || money < 800 || selectedDistrict.controlPercent < 50}
                          className="w-full py-2.5 rounded-lg font-medium bg-muted text-foreground disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                        >
                          <Shield className="h-4 w-4" />
                          Fortify ($800)
                        </button>
                      </div>
                    </TabsContent>

                    <TabsContent value="upgrade" className="space-y-3">
                      <div className="text-center p-3 rounded-lg bg-muted/30">
                        <div className="text-2xl font-display text-primary mb-1">Level {selectedDistrict.level || 1}</div>
                        <p className="text-xs text-muted-foreground">
                          Income multiplier: {selectedDistrict.level || 1}x
                        </p>
                      </div>

                      {(selectedDistrict.level || 1) < 5 ? (
                        <>
                          <div className="p-3 rounded-lg border border-border space-y-2">
                            <div className="flex items-center gap-2">
                              <TrendingUp className="h-4 w-4 text-primary" />
                              <span className="text-sm font-medium">Upgrade to Level {(selectedDistrict.level || 1) + 1}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Increases income multiplier to {(selectedDistrict.level || 1) + 1}x
                            </p>
                            <div className="text-lg font-medium text-gold">
                              ${UPGRADE_COSTS[selectedDistrict.level || 1].toLocaleString()}
                            </div>
                          </div>
                          <button
                            onClick={() => { onUpgradeTurf?.(selectedDistrict); setShowDialog(false); }}
                            disabled={
                              selectedDistrict.controlPercent < 50 ||
                              money < UPGRADE_COSTS[selectedDistrict.level || 1]
                            }
                            className="w-full btn-gold py-3 rounded-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            <TrendingUp className="h-4 w-4" />
                            Upgrade Turf
                          </button>
                          {selectedDistrict.controlPercent < 50 && (
                            <p className="text-xs text-center text-destructive">Must control 50%+ to upgrade</p>
                          )}
                        </>
                      ) : (
                        <div className="text-center p-4">
                          <Crown className="h-8 w-8 text-gold mx-auto mb-2" />
                          <p className="text-sm text-gold">Maximum Level Reached</p>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="properties" className="space-y-3">
                      {selectedDistrict.controlPercent < 50 ? (
                        <div className="text-center p-4">
                          <Building2 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">Must control 50%+ to build properties</p>
                        </div>
                      ) : (
                        <>
                          {/* Existing properties */}
                          {selectedDistrict.properties && selectedDistrict.properties.length > 0 && (
                            <div className="space-y-2">
                              <h4 className="text-xs text-muted-foreground uppercase">Current Properties</h4>
                              {selectedDistrict.properties.map((prop, idx) => (
                                <div key={`${prop.id}-${idx}`} className="flex items-center justify-between p-2 rounded bg-primary/10 border border-primary/30">
                                  <div className="flex items-center gap-2">
                                    {getPropertyIcon(prop.type)}
                                    <span className="text-sm">{prop.name}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs text-gold">
                                      {prop.weeklyIncome > 0 ? `+$${prop.weeklyIncome}/wk` : ''}
                                      {prop.upkeep > 0 ? `-$${prop.upkeep}/wk` : ''}
                                    </span>
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onSellProperty?.(selectedDistrict.id, prop.id);
                                        setShowDialog(false);
                                      }}
                                      className="text-destructive hover:text-destructive/80"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Build options */}
                          <h4 className="text-xs text-muted-foreground uppercase">Build New Property</h4>
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {PROPERTY_OPTIONS.map((option) => (
                              <button
                                key={option.type}
                                onClick={() => { onBuildProperty?.(selectedDistrict, option.type); setShowDialog(false); }}
                                disabled={money < option.cost}
                                className="w-full p-2 rounded-lg border border-border text-left disabled:opacity-50 hover:bg-muted/30 transition-colors"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    {getPropertyIcon(option.type)}
                                    <span className="text-sm font-medium">{option.name}</span>
                                  </div>
                                  <span className="text-xs text-gold">${option.cost.toLocaleString()}</span>
                                </div>
                                <div className="flex gap-3 mt-1 text-[10px] text-muted-foreground">
                                  {option.income > 0 && <span>+${option.income}/wk</span>}
                                  {option.upkeep > 0 && <span>-${option.upkeep}/wk</span>}
                                  {option.recruitmentBonus > 0 && <span>+{option.recruitmentBonus} recruit</span>}
                                  {option.benefits.length > 0 && <span>{option.benefits[0]}</span>}
                                </div>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </TabsContent>
                  </Tabs>
                ) : (
                  <div className="text-center py-6">
                    <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">This district hasn't been scouted yet</p>
                    <button
                      onClick={() => { onScout(selectedDistrict); setShowDialog(false); }}
                      disabled={actionsRemaining <= 0 || money < 200}
                      className="btn-gold px-6 py-3 rounded-lg font-medium text-secondary-foreground disabled:opacity-50 flex items-center justify-center gap-2 mx-auto"
                    >
                      <Eye className="h-4 w-4" />
                      Scout ($200)
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};