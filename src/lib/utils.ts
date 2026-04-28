import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toString();
}

export function formatDate(d: string): string {
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'Active':
    case 'Confirmed':
    case 'Resolved':
    case 'Done':
    case 'Allied':
    case 'NAP':
    case 'Joined':
    case 'yes':
    case 'Available':
    case 'Reliable':
    case 'Strong contributor':
    case 'Low': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    case 'At Risk':
    case 'Maybe':
    case 'In progress':
    case 'Waiting':
    case 'Waiting for proof':
    case 'Waiting for offender response':
    case 'Escalated to R4':
    case 'Medium':
    case 'Pending':
    case 'Open':
    case 'Contacted':
    case 'Interested':
    case 'Invited': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'Inactive':
    case 'Enemy':
    case 'Hard blacklist':
    case 'Loss':
    case 'Rejected':
    case 'Not suitable':
    case 'no':
    case 'Closed unresolved':
    case 'High':
    case 'Critical':
    case 'Inactive risk':
    case 'Weak contributor':
    case 'Do not promote':
    case 'High risk': return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'Neutral':
    case 'Watchlist':
    case 'Soft blacklist':
    case 'R4 candidate':
    case 'Promotion candidate':
    case 'Rally leader': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    case 'New':
    case 'New member':
    case 'Protected member':
    case 'R5':
    case 'R4':
    case 'Officer-only': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
  }
}

export function getReliabilityColor(score: number): string {
  if (score >= 85) return 'text-emerald-400';
  if (score >= 60) return 'text-amber-400';
  return 'text-red-400';
}

export function getPowerColor(power: number): string {
  if (power >= 400_000_000) return 'text-purple-400';
  if (power >= 250_000_000) return 'text-blue-400';
  if (power >= 150_000_000) return 'text-emerald-400';
  return 'text-slate-400';
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}
