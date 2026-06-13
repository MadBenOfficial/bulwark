import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Check,
  Flag,
  X,
  Copy,
  ExternalLink,
  Wallet,
  ChevronDown,
  Loader2,
  AlertTriangle,
  Inbox,
  ArrowRight,
  ArrowDown,
  Plus,
  Gavel,
  ScrollText,
  Network,
  RefreshCw,
} from 'lucide-react';

export {
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Check,
  Flag,
  X,
  Copy,
  ExternalLink,
  Wallet,
  ChevronDown,
  Loader2,
  AlertTriangle,
  Inbox,
  ArrowRight,
  ArrowDown,
  Plus,
  Gavel,
  ScrollText,
  Network,
  RefreshCw,
};

export function TierGlyph({ glyph, size = 16 }: { glyph: 'check' | 'flag' | 'cross'; size?: number }) {
  if (glyph === 'check') return <Check size={size} strokeWidth={3} />;
  if (glyph === 'flag') return <Flag size={size} strokeWidth={3} />;
  return <X size={size} strokeWidth={3} />;
}
