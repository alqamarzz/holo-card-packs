import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

interface OpenAnotherPackButtonProps {
  visible: boolean;
  onClick: () => void;
}

export const OpenAnotherPackButton: React.FC<OpenAnotherPackButtonProps> = ({
  visible,
  onClick,
}) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="pointer-events-none fixed inset-x-0 bottom-7 z-20 flex justify-center sm:bottom-9"
          initial={{ opacity: 0, y: 16, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26, delay: 0.08 }}
        >
          <motion.button
            type="button"
            onClick={onClick}
            whileHover={{ scale: 1.05, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[13px] font-bold tracking-[-0.01em] text-[#0B1120] shadow-[0_10px_32px_rgba(56,189,248,0.22),0_2px_10px_rgba(0,0,0,0.4)] ring-1 ring-white/80 transition-shadow hover:shadow-[0_12px_38px_rgba(250,204,21,0.32),0_4px_14px_rgba(0,0,0,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            Rip another pack
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
