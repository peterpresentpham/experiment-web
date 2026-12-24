import { motion } from 'motion/react';
import { useState } from 'react';
import { usePikachuStore } from 'src/states/pikachu.state';

/** The points of a match, rising from where its last piece was. */
export default function MatchPoints({ size }: { size: number }) {
  const lastMatch = usePikachuStore((state) => state.play.lastMatch);
  // A saved game remembers its latest match; only new ones are shown.
  const [initialId] = useState(lastMatch?.id);
  if (!lastMatch || lastMatch.id === initialId) return null;
  const [row, column] = lastMatch.position;

  return (
    <motion.span
      key={lastMatch.id}
      aria-hidden
      initial={{ opacity: 1, y: 0, scale: 0.8 }}
      animate={{ opacity: 0, y: -size, scale: 1.2 }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
      style={{ left: column * size, top: row * size, width: size }}
      className="pointer-events-none absolute z-20 text-center font-bold text-primary"
    >
      +{lastMatch.points}
    </motion.span>
  );
}
