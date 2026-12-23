import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { shouldReduceMotion } from '../lib/settings';

/** Soft fade between screens. Skipped completely when motion is reduced. */
export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  if (shouldReduceMotion()) {
    return (
      <div key={pathname} className="flex flex-1 flex-col">
        {children}
      </div>
    );
  }

  return (
    <motion.div
      key={pathname}
      className="flex flex-1 flex-col"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
