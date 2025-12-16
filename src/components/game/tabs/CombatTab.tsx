import { useState } from 'react';
import { Swords, Heart, Zap, Shield, Target, SkipForward, Play, RotateCcw } from 'lucide-react';
import { CombatUnit, CombatState, CrewMember } from '@/types/game';
import { Progress } from '@/components/ui/progress';

interface CombatTabProps {
  combat: CombatState | null;
  crew: CrewMember[];
  onStartCombat: () => void;
  onSelectUnit: (unitId: string) => void;
  onMoveUnit: (x: number, y: number) => void;
  onAttack: (targetId: string) => void;
  onEndTurn: () => void;
  onRetreat: () => void;
}

const GRID_WIDTH = 12;
const GRID_HEIGHT = 6;

export const CombatTab = ({
  combat,
  crew,
  onStartCombat,
  onSelectUnit,
  onMoveUnit,
  onAttack,
  onEndTurn,
  onRetreat,
}: CombatTabProps) => {
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);

  if (!combat || !combat.active) {
    return (
      <div className="card-noir rounded-lg p-8 text-center">
        <Swords className="h-16 w-16 text-primary mx-auto mb-4" />
        <h2 className="font-display text-2xl text-foreground mb-2">No Active Combat</h2>
        <p className="text-muted-foreground mb-6">
          Combat encounters are triggered by risky operations or territorial disputes.
        </p>
        <button
          onClick={onStartCombat}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md btn-blood text-primary-foreground"
        >
          <Play className="h-5 w-5" />
          Start Training Combat
        </button>
      </div>
    );
  }

  const allUnits = [...combat.playerUnits, ...combat.enemyUnits];
  const selectedUnit = combat.selectedUnit 
    ? allUnits.find(u => u.id === combat.selectedUnit) 
    : null;

  const getUnitAtPosition = (x: number, y: number) => {
    return allUnits.find(u => u.position.x === x && u.position.y === y);
  };

  const getCellClass = (x: number, y: number) => {
    const unit = getUnitAtPosition(x, y);
    const isHovered = hoveredCell?.x === x && hoveredCell?.y === y;
    const isSelected = selectedUnit?.position.x === x && selectedUnit?.position.y === y;

    let base = 'aspect-square border border-border/50 transition-all duration-150 ';

    if (unit) {
      if (unit.isEnemy) {
        base += 'bg-neon-magenta/20 border-neon-magenta/50 ';
      } else {
        base += 'bg-primary/20 border-primary/50 ';
      }
      if (isSelected) {
        base += 'ring-2 ring-accent ring-offset-1 ring-offset-background ';
      }
    } else if (isHovered) {
      base += 'bg-muted/40 ';
    } else {
      base += 'bg-muted/10 hover:bg-muted/30 ';
    }

    return base;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Combat Arena */}
      <div className="lg:col-span-3">
        <div className="card-noir rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl text-foreground flex items-center gap-2">
              <Swords className="h-5 w-5 text-primary" />
              Combat Arena
            </h2>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Turn {combat.turn}</span>
              <button
                onClick={onEndTurn}
                className="flex items-center gap-2 px-3 py-1.5 rounded bg-muted hover:bg-muted/80 text-sm text-foreground"
              >
                <SkipForward className="h-4 w-4" />
                End Turn
              </button>
              <button
                onClick={onRetreat}
                className="flex items-center gap-2 px-3 py-1.5 rounded bg-destructive/20 hover:bg-destructive/30 text-sm text-destructive"
              >
                <RotateCcw className="h-4 w-4" />
                Retreat
              </button>
            </div>
          </div>

          {/* Grid */}
          <div 
            className="grid gap-1 mb-4"
            style={{ gridTemplateColumns: `repeat(${GRID_WIDTH}, 1fr)` }}
          >
            {Array.from({ length: GRID_HEIGHT }).map((_, y) =>
              Array.from({ length: GRID_WIDTH }).map((_, x) => {
                const unit = getUnitAtPosition(x, y);
                
                return (
                  <button
                    key={`${x}-${y}`}
                    className={getCellClass(x, y)}
                    onClick={() => {
                      if (unit) {
                        if (selectedUnit && unit.isEnemy && !selectedUnit.isEnemy) {
                          onAttack(unit.id);
                        } else {
                          onSelectUnit(unit.id);
                        }
                      } else if (selectedUnit && !selectedUnit.isEnemy) {
                        onMoveUnit(x, y);
                      }
                    }}
                    onMouseEnter={() => setHoveredCell({ x, y })}
                    onMouseLeave={() => setHoveredCell(null)}
                  >
                    {unit && (
                      <div className="h-full flex items-center justify-center">
                        <div className={`text-xs font-bold ${unit.isEnemy ? 'text-neon-magenta' : 'text-primary'}`}>
                          {unit.name.charAt(0)}
                        </div>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Unit Roster */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-primary" />
                Your Units
              </h3>
              <div className="space-y-2">
                {combat.playerUnits.map(unit => (
                  <div 
                    key={unit.id}
                    className={`flex items-center gap-2 p-2 rounded text-sm ${
                      combat.selectedUnit === unit.id ? 'bg-primary/20 border border-primary' : 'bg-muted/30'
                    } ${unit.hasActed ? 'opacity-50' : ''}`}
                  >
                    <span className="font-medium text-foreground">{unit.name}</span>
                    <div className="flex-1" />
                    <div className="flex items-center gap-1 text-xs text-primary">
                      <Heart className="h-3 w-3" />
                      {unit.hp}/{unit.maxHp}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-secondary">
                      <Zap className="h-3 w-3" />
                      {unit.damage}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-neon-magenta" />
                Enemy Units
              </h3>
              <div className="space-y-2">
                {combat.enemyUnits.map(unit => (
                  <div 
                    key={unit.id}
                    className="flex items-center gap-2 p-2 rounded text-sm bg-muted/30"
                  >
                    <span className="font-medium text-foreground">{unit.name}</span>
                    <div className="flex-1" />
                    <div className="flex items-center gap-1 text-xs text-neon-magenta">
                      <Heart className="h-3 w-3" />
                      {unit.hp}/{unit.maxHp}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Combat Sidebar */}
      <div className="space-y-4">
        {selectedUnit && (
          <div className="card-noir rounded-lg p-4">
            <h3 className="font-display text-lg text-foreground mb-3">{selectedUnit.name}</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Health</span>
                  <span className="text-foreground">{selectedUnit.hp}/{selectedUnit.maxHp}</span>
                </div>
                <Progress value={(selectedUnit.hp / selectedUnit.maxHp) * 100} className="h-2 bg-muted" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2 rounded bg-muted/30 text-center">
                  <Zap className="h-4 w-4 mx-auto text-secondary mb-1" />
                  <div className="text-xs text-muted-foreground">Damage</div>
                  <div className="font-medium text-foreground">{selectedUnit.damage}</div>
                </div>
                <div className="p-2 rounded bg-muted/30 text-center">
                  <Shield className="h-4 w-4 mx-auto text-accent mb-1" />
                  <div className="text-xs text-muted-foreground">Speed</div>
                  <div className="font-medium text-foreground">{selectedUnit.speed}</div>
                </div>
              </div>
              {!selectedUnit.isEnemy && !selectedUnit.hasActed && (
                <div className="pt-2 border-t border-border space-y-2">
                  <button className="w-full py-2 rounded bg-primary/20 text-primary text-sm hover:bg-primary/30">
                    <Target className="h-4 w-4 inline mr-2" />
                    Attack
                  </button>
                  <button className="w-full py-2 rounded bg-muted text-foreground text-sm hover:bg-muted/80">
                    <Shield className="h-4 w-4 inline mr-2" />
                    Defend
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Combat Log */}
        <div className="card-noir rounded-lg p-4">
          <h3 className="font-display text-lg text-foreground mb-3">Combat Log</h3>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {combat.combatLog.length > 0 ? (
              combat.combatLog.map((log, i) => (
                <div key={i} className="text-xs text-muted-foreground py-1 border-b border-border/30">
                  {log}
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">Combat started. Select a unit to act.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
