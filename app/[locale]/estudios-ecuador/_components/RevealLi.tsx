'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

/** Item de lista que aparece con un leve desplazamiento al entrar en pantalla. */
export function RevealLi({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.li>
  );
}
