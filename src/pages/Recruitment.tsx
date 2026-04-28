import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApp } from '@/store/appStore';
import { formatNumber, getStatusColor } from '@/lib/utils';
import { UserPlus, Plus, Search, MessageSquare, Star, AlertTriangle } from 'lucide-react';
import type { RecruitmentCandidate } from '@/types';

export default function Recruitment() {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selected, setSelected] = useState<RecruitmentCandidate | null>(null);

  const filtered = state.recruitment.filter(c => {
    const matchesSearch = c.playerName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pipeline = {
    identified: state.recruitment.filter(r => r.status === 'Identified').length,
    contacted: state.recruitment.filter(r => r.status === 'Contacted').length,
    interested: state.recruitment.filter(r => r.status === 'Interested').length,
    invited: state.recruitment.filter(r => r.status === 'Invited').length,
    joined: state.recruitment.filter(r => r.status === 'Joined').length,
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recruitment CRM</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Candidate pipeline and outreach</p>
        </div>
        <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700"><Plus size={16} /> Add Candidate</Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-3 text-center">
            <p className="text-xl font-bold">{pipeline.identified}</p>
            <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Identified</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-3 text-center">
            <p className="text-xl font-bold">{pipeline.contacted}</p>
            <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Contacted</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-3 text-center">
            <p className="text-xl font-bold">{pipeline.interested}</p>
            <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Interested</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-3 text-center">
            <p className="text-xl font-bold">{pipeline.invited}</p>
            <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Invited</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-3 text-center">
            <p className="text-xl font-bold">{pipeline.joined}</p>
            <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Joined</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <Input placeholder="Search candidates..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--card))] border-[hsl(var(--border))]" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            <SelectItem value="Identified">Identified</SelectItem>
            <SelectItem value="Contacted">Contacted</SelectItem>
            <SelectItem value="Interested">Interested</SelectItem>
            <SelectItem value="Waiting">Waiting</SelectItem>
            <SelectItem value="Invited">Invited</SelectItem>
            <SelectItem value="Joined">Joined</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
            <SelectItem value="Not suitable">Not Suitable</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(candidate => (
          <Card key={candidate.id} className="bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:border-blue-500/50 transition-colors cursor-pointer" onClick={() => setSelected(candidate)}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold text-sm">
                    {candidate.playerName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{candidate.playerName}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">{candidate.server} · {candidate.language} · {formatNumber(candidate.power)}</p>
                  </div>
                </div>
                <Badge variant="outline" className={getStatusColor(candidate.status)}>{candidate.status}</Badge>
              </div>
              <div className="flex items-center gap-4 text-xs text-[hsl(var(--muted-foreground))]">
                <span className="flex items-center gap-1"><Star size={12} className="text-amber-400" /> Fit: {candidate.fitScore}</span>
                <span className={cn("flex items-center gap-1", candidate.riskLevel === 'High' ? 'text-red-400' : candidate.riskLevel === 'Medium' ? 'text-amber-400' : 'text-emerald-400')}>\n                  <AlertTriangle size={12} /> Risk: {candidate.riskLevel}\n                </span>
              </div>
              {candidate.recruiterAssigned && (
                <p className="text-xs text-[hsl(var(--muted-foreground))]">Recruiter: {candidate.recruiterAssigned}</p>
              )}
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
                  <UserPlus size={20} className="text-blue-400" />
                  {selected.playerName}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className={getStatusColor(selected.status)}>{selected.status}</Badge>
                  <Badge variant="outline" className={getStatusColor(selected.riskLevel)}>{selected.riskLevel} Risk</Badge>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Power</p>
                    <p className="font-semibold">{formatNumber(selected.power)}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">HQ Level</p>
                    <p className="font-semibold">{selected.hqLevel}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Fit Score</p>
                    <p className="font-semibold">{selected.fitScore}/100</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Language</p>
                    <p className="font-semibold">{selected.language}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Time Zone</p>
                    <p className="font-semibold">{selected.timeZone}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Source</p>
                    <p className="font-semibold">{selected.source}</p>
                  </div>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Notes</p>
                  <p className="text-sm">{selected.notes}</p>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Recruitment Message Template</p>
                  <pre className="text-xs bg-[hsl(var(--background))] p-2 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
{`Hi ${selected.playerName},

We're ${state.settings.allianceName} [${state.settings.allianceTag}] and we're looking for active players like you.

Your power and profile look like a great fit for our team. We run organized events, have active R4 leadership, and focus on coordinated gameplay.

Would you be interested in joining us? Let me know if you have any questions.

Best,
${state.settings.r5Name}`}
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
