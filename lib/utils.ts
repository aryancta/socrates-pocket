import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

export function masteryColor(score: number) {
  if (score >= 75) return 'mastery-green';
  if (score >= 45) return 'mastery-amber';
  return 'mastery-red';
}

export function masteryLabel(score: number) {
  if (score >= 85) return 'Owned';
  if (score >= 65) return 'Strong';
  if (score >= 45) return 'Forming';
  if (score >= 20) return 'Shaky';
  return 'Faking it';
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}
