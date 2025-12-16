import { Eye, Shield, Crosshair, DollarSign } from 'lucide-react';
import { District } from '@/types/game';
import { HongKongMap } from '../HongKongMap';

interface TerritoryTabProps {
  districts: District[];
  selectedDistrict: District | null;
  actionsRemaining: number;
  money: number;
  onDistrictSelect: (district: District) => void;
  onScout: (district: District) => void;
  onClaim: (district: District) => void;
  onFortify: (district: District) => void;
}

export const TerritoryTab = ({
  districts,
  selectedDistrict,
  actionsRemaining,
  money,
  onDistrictSelect,
  onScout,
  onClaim,
  onFortify,
}: TerritoryTabProps) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Hong Kong Map */}
      <div className="lg:col-span-2">
        <HongKongMap
          districts={districts}
          selectedDistrict={selectedDistrict}
          onDistrictSelect={onDistrictSelect}
        />
      </div>

      {/* District Details Panel */}
      <div className="space-y-4">
        {selectedDistrict ? (
          <>
            <div className="card-noir rounded-lg p-4">
              <h3 className="font-display text-lg text-foreground mb-3">{selectedDistrict.name}</h3>
              
              {selectedDistrict.explored ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-2 rounded bg-muted/30 text-center">
                      <div className="text-xs text-muted-foreground">Your Control</div>
                      <div className="text-lg font-medium text-primary">{selectedDistrict.controlPercent}%</div>
                    </div>
                    <div className="p-2 rounded bg-muted/30 text-center">
                      <div className="text-xs text-muted-foreground">Rival</div>
                      <div className="text-lg font-medium text-neon-magenta">{selectedDistrict.rivalPresence}%</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Wealth</span>
                      <span className="text-gold">{selectedDistrict.wealth}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Stability</span>
                      <span className="text-foreground">{selectedDistrict.stability}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Heat</span>
                      <span className="text-destructive">{selectedDistrict.heat}%</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border space-y-2">
                    <button
                      onClick={() => onClaim(selectedDistrict)}
                      disabled={actionsRemaining <= 0 || money < 1000 || selectedDistrict.controlPercent > 50}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded-md btn-blood text-sm text-primary-foreground disabled:opacity-50"
                    >
                      <Crosshair className="h-4 w-4" />
                      Claim Turf ($1000)
                    </button>
                    <button
                      onClick={() => onFortify(selectedDistrict)}
                      disabled={actionsRemaining <= 0 || money < 800 || selectedDistrict.controlPercent < 50}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-muted hover:bg-muted/80 text-sm text-foreground disabled:opacity-50"
                    >
                      <Shield className="h-4 w-4" />
                      Fortify ($800)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <Eye className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-4">This district is unexplored</p>
                  <button
                    onClick={() => onScout(selectedDistrict)}
                    disabled={actionsRemaining <= 0 || money < 200}
                    className="flex items-center justify-center gap-2 mx-auto px-4 py-2 rounded-md bg-accent text-accent-foreground text-sm disabled:opacity-50"
                  >
                    <Eye className="h-4 w-4" />
                    Scout ($200)
                  </button>
                </div>
              )}
            </div>

            {/* Income Estimate */}
            {selectedDistrict.explored && selectedDistrict.controlPercent > 50 && (
              <div className="card-noir rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-4 w-4 text-gold" />
                  <span className="text-sm font-medium text-foreground">Weekly Income</span>
                </div>
                <div className="text-2xl font-display text-gold">
                  ${Math.floor(selectedDistrict.wealth * selectedDistrict.controlPercent / 100) * 10}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="card-noir rounded-lg p-6 text-center">
            <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Select a district to view details</p>
          </div>
        )}
      </div>
    </div>
  );
};
