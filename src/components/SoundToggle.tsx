import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';

interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export const SoundToggle: React.FC<SoundToggleProps> = ({ enabled, onToggle }) => {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      aria-label={enabled ? 'Mute sound effects' : 'Enable sound effects'}
      title={enabled ? 'Sound on' : 'Sound off'}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.94 }}
      className="fixed top-5 right-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white shadow-[0_6px_24px_rgba(0,0,0,0.45)] ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
    >
      {enabled ? (
        <Volume2 className="h-[18px] w-[18px]" strokeWidth={2} />
      ) : (
        <VolumeX className="h-[18px] w-[18px] opacity-75" strokeWidth={2} />
      )}
    </motion.button>
  );
};
