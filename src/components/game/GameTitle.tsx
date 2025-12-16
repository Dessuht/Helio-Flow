export const GameTitle = () => {
  return (
    <div className="text-center py-8">
      <h1 className="font-display text-5xl md:text-6xl text-foreground tracking-widest mb-2">
        <span className="text-crimson text-glow-crimson">BLOOD</span>
        <span className="text-muted-foreground mx-3">&</span>
        <span className="text-gold text-glow-gold">BAMBOO</span>
      </h1>
      <p className="text-muted-foreground text-sm tracking-[0.3em] uppercase">
        Hong Kong Triad RPG
      </p>
      <div className="mt-4 flex justify-center">
        <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-crimson to-transparent" />
      </div>
    </div>
  );
};
