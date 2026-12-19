import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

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
            whileHover={{ scale: 1.045, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            className="pointer-events-auto rounded-lg bg-[#FFFFFF] px-5 py-2.5 text-[13px] font-semibold tracking-[-0.01em] text-[#1E1E24] shadow-[0_6px_22px_rgba(32,30,22,0.09),0_1px_2px_rgba(32,30,22,0.05)] ring-1 ring-black/[0.045] transition-shadow hover:shadow-[0_10px_28px_rgba(32,30,22,0.13),0_2px_4px_rgba(32,30,22,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2340EE]/35"
          >
            Open another pack
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
