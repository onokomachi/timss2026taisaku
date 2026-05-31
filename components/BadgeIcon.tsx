"use client";

import { Flag, CheckCheck, Zap, Award, Medal } from "lucide-react";

const MAP = { Flag, CheckCheck, Zap, Award } as const;

export default function BadgeIcon({
  name,
  size = 20,
  className,
}: {
  name: string | undefined;
  size?: number;
  className?: string;
}) {
  const Icon = (name && MAP[name as keyof typeof MAP]) || Medal;
  return <Icon size={size} strokeWidth={2} className={className} />;
}
