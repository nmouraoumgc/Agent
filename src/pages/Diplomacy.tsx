import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApp } from '@/store/appStore';
import { getStatusColor } from '@/lib/utils';
import { Globe, Plus, Search, MessageSquare, AlertTriangle, Shield } from 'lucide-react';
import type { DiplomaticAlliance } from '@/types';

export default function Diplomacy() {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selected, setSelected] = useState<DiplomaticAlliance | null>(null);

  const filtered = state.diplomacy.filter(d => {
    const matchesSearch = d.tag.toLowerCase().includes(search.toLowerCase()) || d.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Diplomacy</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">NAP and alliance relations management</p>
        </div>
        <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700"><Plus size={16} /> Add Alliance</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <Input placeholder="Search alliances..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--card))] border-[hsl(var(--border))]" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            <SelectItem value="Allied">Allied</SelectItem>
            <SelectItem value="NAP">NAP</SelectItem>
            <SelectItem value="Neutral">Neutral</SelectItem>
            <SelectItem value="Enemy">Enemy</SelectItem>
            <SelectItem value="Soft blacklist">Soft Blacklist</SelectItem>
            <SelectItem value="Hard blacklist">Hard Blacklist</SelectItem>
            <SelectItem value="Watchlist">Watchlist</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(alliance => (
          <Card key={alliance.id} className="bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:border-blue-500/50 transition-colors cursor-pointer" onClick={() => setSelected(alliance)}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold text-sm">
                    {alliance.tag.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{alliance.name} <span className="text-[hsl(var(--muted-foreground))]">[{alliance.tag}]</span></p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">{alliance.server}</p>
                  </div>
                </div>
                <Badge variant="outline" className={getStatusColor(alliance.status)}>{alliance.status}</Badge>
              </div>
              {alliance.rules && (
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{alliance.rules}</p>
              )}
              <div className="flex flex-wrap gap-2 text-xs text-[hsl(var(--muted-foreground))]">
                {alliance.r5Contact && <span>R5: {alliance.r5Contact}</span>}
                {alliance.r4Contact && <span>R4: {alliance.r4Contact}</span>}
                {alliance.expiryDate && <span>Expires: {alliance.expiryDate}</span>}
                {alliance.recentIncidents.length > 0 && <span className="text-red-400 flex items-center gap-1"><AlertTriangle size={12} /> {alliance.recentIncidents.length} incidents</span>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Globe size={20} className="text-blue-400" />
                  {selected.name} [{selected.tag}]
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className={getStatusColor(selected.status)}>{selected.status}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Server</p>
                    <p className="font-semibold">{selected.server}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Expiry / Review</p>
                    <p className="font-semibold">{selected.expiryDate || 'No expiry'}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">R5 Contact</p>
                    <p className="font-semibold">{selected.r5Contact || 'None'}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Discord</p>
                    <p className="font-semibold">{selected.discordContact || 'None'}</p>
                  </div>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Rules</p>
                  <p className="text-sm">{selected.rules || 'No rules defined.'}</p>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Notes</p>
                  <p className="text-sm">{selected.notes}</p>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Diplomatic Message Template</p>
                  <pre className="text-xs bg-[hsl(var(--background))] p-2 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
{`Hello [${selected.tag}] leadership,

We are reaching out regarding our current diplomatic status: ${selected.status}.

${selected.status === 'NAP' ? 'We would like to confirm our NAP remains in effect and discuss any concerns.' : selected.status === 'Enemy' ? 'We are currently in conflict. We are open to diplomatic discussion if desired.' : 'We hope to maintain positive relations going forward.'}

Please respond at your earliest convenience.

Best regards,
${state.settings.r5Name}
R5 of ${state.settings.allianceTag}`}
                  </pre>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
