import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useApp } from '@/store/appStore';
import { formatNumber, getStatusColor, getReliabilityColor, getPowerColor } from '@/lib/utils';
import { Search, Filter, Download, Upload, UserPlus, ChevronDown, ChevronUp, Eye, Pencil, Archive } from 'lucide-react';
import type { Member } from '@/types';

type SortKey = 'power' | 'reliabilityScore' | 'duelAverageScore' | 'attendanceScore' | 'warningCount';

export default function Members() {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [rankFilter, setRankFilter] = useState<string>('All');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('power');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const allRoles = useMemo(() => {
    const roles = new Set<string>();
    state.members.forEach(m => m.tags.forEach(t => roles.add(t)));
    return Array.from(roles);
  }, [state.members]);

  const filtered = useMemo(() => {
    let list = state.members.filter(m => {
      const matchesSearch = m.inGameName.toLowerCase().includes(search.toLowerCase()) ||
        (m.discordName?.toLowerCase().includes(search.toLowerCase()) ?? false);
      const matchesRank = rankFilter === 'All' || m.rank === rankFilter;
      const matchesRole = roleFilter === 'All' || m.tags.includes(roleFilter as any);
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      return matchesSearch && matchesRank && matchesRole && matchesStatus;
    });
    list.sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      return sortDir === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });
    return list;
  }, [state.members, search, rankFilter, roleFilter, statusFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  function SortHeader({ label, key }: { label: string; key: SortKey }) {
    return (
      <button className="flex items-center gap-1 hover:text-[hsl(var(--foreground))]" onClick={() => toggleSort(key)}>
        {label}
        {sortKey === key && (sortDir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
      </button>
    );
  }

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Members</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Manage alliance roster and member profiles</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
  variant="outline"
  size="sm"
  className="gap-2"
  onClick={() => {
    const csv = state.members
      .map((m) =>
        [
          m.inGameName,
          m.discordName ?? "",
          m.rank,
          m.power,
          m.status,
          m.reliability,
          m.tags.join("|"),
        ].join(",")
      )
      .join("\n");

    const header = "InGameName,DiscordName,Rank,Power,Status,Reliability,Tags\n";
    const blob = new Blob([header + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "members.csv";
    a.click();
    URL.revokeObjectURL(url);
  }}
>
  <Download size={16} /> Export
</Button>

<Button
  variant="outline"
  size="sm"
  className="gap-2"
  onClick={() => alert("Import CSV is not implemented yet.")}
>
  <Upload size={16} /> Import
</Button>

<Button
  size="sm"
  className="gap-2 bg-blue-600 hover:bg-blue-700"
  onClick={() => alert("Add Member form is not implemented yet.")}
>
  <UserPlus size={16} /> Add Member
</Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <Input placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--card))] border-[hsl(var(--border))]" />
        </div>
        <Select value={rankFilter} onValueChange={setRankFilter}>
          <SelectTrigger className="w-32 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Rank" /></SelectTrigger>
          <SelectContent><SelectItem value="All">All Ranks</SelectItem><SelectItem value="R5">R5</SelectItem><SelectItem value="R4">R4</SelectItem><SelectItem value="R3">R3</SelectItem><SelectItem value="R2">R2</SelectItem><SelectItem value="R1">R1</SelectItem></SelectContent>
        </Select>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Role" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Roles</SelectItem>
            {allRoles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent><SelectItem value="All">All Status</SelectItem><SelectItem value="Active">Active</SelectItem><SelectItem value="At Risk">At Risk</SelectItem><SelectItem value="Inactive">Inactive</SelectItem><SelectItem value="New">New</SelectItem></SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] text-left text-[hsl(var(--muted-foreground))]">
                  <th className="p-3 font-medium">Name</th>
                  <th className="p-3 font-medium">Rank</th>
                  <th className="p-3 font-medium"><SortHeader label="Power" key="power" /></th>
                  <th className="p-3 font-medium">HQ</th>
                  <th className="p-3 font-medium"><SortHeader label="Reliability" key="reliabilityScore" /></th>
                  <th className="p-3 font-medium"><SortHeader label="Duel Avg" key="duelAverageScore" /></th>
                  <th className="p-3 font-medium"><SortHeader label="Attendance" key="attendanceScore" /></th>
                  <th className="p-3 font-medium"><SortHeader label="Warnings" key="warningCount" /></th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Tags</th>
                  <th className="p-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {filtered.map(m => (
                  <tr key={m.id} className="hover:bg-[hsl(var(--secondary))]/30">
                    <td className="p-3">
                      <div>
                        <p className="font-semibold">{m.inGameName}</p>
                        {m.discordName && <p className="text-xs text-[hsl(var(--muted-foreground))]">{m.discordName}</p>}
                      </div>
                    </td>
                    <td className="p-3 font-medium">{m.rank}</td>
                    <td className={cn("p-3 font-semibold", getPowerColor(m.power))}>{formatNumber(m.power)}</td>
                    <td className="p-3">{m.hqLevel}</td>
                    <td className={cn("p-3 font-semibold", getReliabilityColor(m.reliabilityScore))}>{m.reliabilityScore}%</td>
                    <td className="p-3">{formatNumber(m.duelAverageScore)}</td>
                    <td className="p-3">{m.attendanceScore}%</td>
                    <td className="p-3">{m.warningCount}</td>
                    <td className="p-3">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full border", getStatusColor(m.status))}>{m.status}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {m.tags.slice(0, 3).map(tag => (
                          <span key={tag} className={cn("text-[10px] px-1.5 py-0.5 rounded border", getStatusColor(tag))}>{tag}</span>
                        ))}
                        {m.tags.length > 3 && <span className="text-[10px] text-[hsl(var(--muted-foreground))]">+{m.tags.length - 3}</span>}
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedMember(m)}><Eye size={16} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><Pencil size={16} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400"><Archive size={16} /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 border-t border-[hsl(var(--border))] text-xs text-[hsl(var(--muted-foreground))]">
            Showing {filtered.length} of {state.members.length} members
          </div>
        </CardContent>
      </Card>

      {/* Member Profile Dialog */}
      <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-3xl bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))] max-h-[90vh] overflow-y-auto">
          {selectedMember && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                    {selectedMember.inGameName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p>{selectedMember.inGameName}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] font-normal">{selectedMember.discordName} · {selectedMember.rank} · {selectedMember.country}</p>
                  </div>
                </DialogTitle>
              </DialogHeader>
              <Tabs defaultValue="overview" className="mt-2">
                <TabsList className="bg-[hsl(var(--secondary))]">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="stats">Stats</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Power</p>
                      <p className={cn("text-lg font-bold", getPowerColor(selectedMember.power))}>{formatNumber(selectedMember.power)}</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Reliability</p>
                      <p className={cn("text-lg font-bold", getReliabilityColor(selectedMember.reliabilityScore))}>{selectedMember.reliabilityScore}%</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Duel Average</p>
                      <p className="text-lg font-bold">{formatNumber(selectedMember.duelAverageScore)}</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">HQ Level</p>
                      <p className="text-lg font-bold">{selectedMember.hqLevel}</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Join Date</p>
                      <p className="text-lg font-bold">{selectedMember.joinDate}</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Last Active</p>
                      <p className="text-lg font-bold">{selectedMember.lastActiveEstimate}</p>
                    </div>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedMember.tags.map(tag => (
                        <Badge key={tag} variant="outline" className={cn(getStatusColor(tag))}>{tag}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Leadership Recommendation</p>
                    <p className="text-sm font-medium">
                      {selectedMember.warningCount >= 3 ? 'Kick candidate — repeated violations' :
                        selectedMember.reliabilityScore >= 90 && selectedMember.rank !== 'R4' && selectedMember.rank !== 'R5' ? 'Promote candidate — excellent reliability and contribution' :
                        selectedMember.reliabilityScore >= 85 ? 'Reliable but not officer material' :
                        selectedMember.reliabilityScore >= 60 ? 'Keep under review' :
                        'Needs warning — low reliability'}
                    </p>
                  </div>
                </TabsContent>
                <TabsContent value="stats" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Attendance Score</p>
                      <p className="text-lg font-bold">{selectedMember.attendanceScore}%</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Warnings</p>
                      <p className="text-lg font-bold">{selectedMember.warningCount}</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Incidents</p>
                      <p className="text-lg font-bold">{selectedMember.incidentCount}</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">DS Attendance (last 10)</p>
                      <p className="text-lg font-bold">{selectedMember.desertStormAttendance.filter(Boolean).length}/10</p>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="history" className="space-y-4 mt-4">
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Desert Storm Attendance (last 10 events)</p>
                    <div className="flex gap-1">
                      {selectedMember.desertStormAttendance.map((a, i) => (
                        <div key={i} className={cn("w-6 h-6 rounded flex items-center justify-center text-xs font-bold", a ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400')}>
                          {a ? 'Y' : 'N'}
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="notes" className="space-y-4 mt-4">
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Officer Notes</p>
                    <p className="text-sm">{selectedMember.notes || 'No notes recorded.'}</p>
                  </div>
                </TabsContent>
              </Tabs>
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
