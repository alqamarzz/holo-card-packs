import React, { useCallback, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { CARDS_DATA, CardData, ExperiencePhase, PACK_VARIANTS, shuffleCards } from './data/cards';
import { Scene } from './components/Scene';
import { SoundToggle } from './components/SoundToggle';
import { OpenAnotherPackButton } from './components/OpenAnotherPackButton';
import { soundEngine } from './utils/sound';

export function App() {
  const [variantIndex, setVariantIndex] = useState(0); // Start with Electric Blue
  const [cards, setCards] = useState<CardData[]>(CARDS_DATA);
  const [phase, setPhase] = useState<ExperiencePhase>('idle');
  const [soundEnabled, setSoundEnabled] = useState(false); // OFF by default
  const [resetSignal, setResetSignal] = useState(0);
  const openCountRef = useRef(0);
  const phaseRef = useRef<ExperiencePhase>(phase);
  phaseRef.current = phase;

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playClick();
      return next;
    });
  }, []);

  const handleOpenAnother = useCallback(() => {
    if (phaseRef.current !== 'revealed') return;
    setResetSignal((s) => s + 1);
  }, []);

  // Stable callback: first replay is Bright Pink, subsequent replays pick a different random variation
  const handleSwapPack = useCallback(() => {
    openCountRef.current += 1;
    const count = openCountRef.current;
    setVariantIndex((prev) => {
      if (count === 1) {
        return 1; // Electric Blue -> Bright Pink on first replay!
      }
      const candidates = PACK_VARIANTS.map((_, i) => i).filter((i) => i !== prev);
      return candidates[Math.floor(Math.random() * candidates.length)];
    });
    setCards(shuffleCards(CARDS_DATA));
  }, []);

  const currentVariant = PACK_VARIANTS[variantIndex];

  return (
    <main className="holo-bg relative h-full w-full overflow-hidden">
      {/* Full-viewport interactive 3D Canvas (capped DPR for smooth 60 FPS across laptops & retina) */}
      <Canvas
        camera={{ position: [0, 0, 9], fov: 36, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        className="h-full w-full touch-none"
      >
        <Scene
          variant={currentVariant}
          cards={cards}
          phase={phase}
          setPhase={setPhase}
          resetSignal={resetSignal}
          onSwapPack={handleSwapPack}
        />
      </Canvas>

      {/* Minimal Sound Toggle Icon */}
      <SoundToggle enabled={soundEnabled} onToggle={handleToggleSound} />

      {/* Subtle "Click to open" hint below idle pack */}
      <AnimatePresence>
        {phase === 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-x-0 bottom-8 z-10 flex justify-center sm:bottom-10"
          >
            <span className="text-[12px] font-medium tracking-[0.04em] text-[#2A2924]/45">
              Click to open
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal "Open another pack" button after reveal */}
      <OpenAnotherPackButton
        visible={phase === 'revealed'}
        onClick={handleOpenAnother}
      />
    </main>
  );
}

export default App;
