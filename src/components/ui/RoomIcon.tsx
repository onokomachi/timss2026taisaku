/** 分野の目印：青いガラスのタイルに 線のアイコン（かざり。名前は となりの字で伝える） */
import React from 'react';
import { Hash, Scale, ChartPie, Ruler, Shapes, ChartColumn, Sprout, TreePine, HeartPulse, Droplets, Lightbulb, Magnet, Mountain, Orbit, Sparkles, type LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  wn: Hash, eq: Scale, fd: ChartPie, ms: Ruler, gm: Shapes, dt: ChartColumn,
  bl: Sprout, bc: TreePine, bh: HeartPulse, pm: Droplets, pe: Lightbulb, pf: Magnet, es: Mountain, ss: Orbit,
};
const SCI = new Set(['bl', 'bc', 'bh', 'pm', 'pe', 'pf', 'es', 'ss']);
const SIZE = { sm: [48, 24], md: [58, 30], lg: [96, 46] } as const;

interface Props {
  /** 分野の記号（wn・eq…）。それ以外は きらめきの印 */
  name?: string;
  icon?: LucideIcon;
  size?: keyof typeof SIZE;
  accent?: 'math' | 'sci';
  className?: string;
}

export const RoomIcon: React.FC<Props> = ({ name = '', icon, size = 'md', accent, className = '' }) => {
  const Icon = icon ?? ICONS[name] ?? Sparkles;
  const [box, glyph] = SIZE[size];
  return (
    <span className={`gem ${className}`} data-accent={accent ?? (SCI.has(name) ? 'sci' : 'math')} style={{ width: box, height: box, borderRadius: box * 0.32 }} aria-hidden>
      <Icon size={glyph} strokeWidth={2.1} />
    </span>
  );
};
