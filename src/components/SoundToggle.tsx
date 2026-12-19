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
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      className="fixed top-5 right-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1E1E24] shadow-[0_4px_18px_rgba(24,22,18,0.08)] ring-1 ring-black/[0.04] backdrop-blur-sm transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2340EE]/40"
    >
      {enabled ? <Volume2 className="h-[18px] w-[18px]" strokeWidth={2} /> : <VolumeX className="h-[18px] w-[18px] opacity-70" strokeWidth={2} />}
    </motion.button>
  );
};
