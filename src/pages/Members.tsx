import { useMemo, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useApp } from '@/store/appStore';
import { formatNumber, getStatusColor, getReliabilityColor, getPowerColor } from '@/lib/utils';
import {
  Search, Download, Upload, UserPlus, ChevronDown, ChevronUp, Eye, Pencil,
  Archive, Trash2, Save, X, ShieldCheck, AlertTriangle, TrendingUp, Users
} from 'lucide-react';
import type { ActivityStatus, AllianceRank, Member, MemberRole } from '@/types';

type SortKey = 'power' | 'reliabilityScore' | 'duelAverageScore' | 'attendanceScore' | 'warningCount';
type MemberForm = Omit<Member, 'tags' | 'desertStormAttendance'> & {
  tags: string;
  desertStormAttendance: string;
};

const ranks: AllianceRank[] = ['R1', 'R2', 'R3', 'R4', 'R5'];
const statuses: ActivityStatus[] = ['Active', 'At Risk', 'Inactive', 'New', 'Protected'];
const knownTags: MemberRole[] = [
  'Rally leader', 'Main attacker', 'Defender', 'Support', 'Scout', 'Reinforcer', 'Recruiter',
  'Diplomat', 'R4 candidate', 'High risk', 'Inactive risk', 'Reliable', 'Needs reminders',
  'Shield required', 'Strong contributor', 'Weak contributor', 'New member', 'Protected member',
  'Possible spy', 'Do not promote', 'Promotion candidate'
];

const csvHeaders = [
  'inGameName', 'discordName', 'rank', 'power', 'hqLevel', 'serverId', 'coordinatesX', 'coordinatesY',
  'country', 'language', 'timeZone', 'mainRole', 'secondaryRole', 'joinDate', 'lastActiveEstimate',
  'reliabilityScore', 'attendanceScore', 'duelAverageScore', 'warningCount', 'incidentCount', 'status',
  'shieldRequired', 'shieldConfirmed', 'participating', 'freeTeleportUsed', 'movedToAssembly', 'tags', 'notes'
];

export default function Members() {
  const { state, dispatch } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [search, setSearch] = useState('');
  const [rankFilter, setRankFilter] = useState<string>('All');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('power');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [form, setForm] = useState<MemberForm>(() => memberToForm(createBlankMember()));
  const [importResult, setImportResult] = useState<string>('');

  const members = state.members;

  const allRoles = useMemo(() => {
    const roles = new Set<string>(knownTags);
    members.forEach(m => m.tags.forEach(t => roles.add(t)));
    return Array.from(roles).sort();
  }, [members]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = members.filter(m => {
      const matchesSearch = !term ||
        m.inGameName.toLowerCase().includes(term) ||
        (m.discordName?.toLowerCase().includes(term) ?? false) ||
        m.country.toLowerCase().includes(term) ||
        m.notes.toLowerCase().includes(term);
      const matchesRank = rankFilter === 'All' || m.rank === rankFilter;
      const matchesRole = roleFilter === 'All' || m.tags.includes(roleFilter as MemberRole);
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      return matchesSearch && matchesRank && matchesRole && matchesStatus;
    });

    list.sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });

    return list;
  }, [members, search, rankFilter, roleFilter, statusFilter, sortKey, sortDir]);

  const stats = useMemo(() => {
    const active = members.filter(m => m.status === 'Active').length;
    const atRisk = members.filter(m => m.status === 'At Risk' || m.tags.includes('High risk')).length;
    const promotionCandidates = members.filter(m => m.reliabilityScore >= 90 && m.rank !== 'R4' && m.rank !== 'R5').length;
    const avgReliability = members.length ? Math.round(members.reduce((sum, m) => sum + m.reliabilityScore, 0) / members.length) : 0;
    return { active, atRisk, promotionCandidates, avgReliability };
  }, [members]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  function openAddDialog() {
    setEditingMember(null);
    setForm(memberToForm(createBlankMember()));
  }

  function openEditDialog(member: Member) {
    setEditingMember(member);
    setForm(memberToForm(member));
  }

  function closeFormDialog() {
    setEditingMember(null);
    setForm(memberToForm(createBlankMember()));
  }

  function saveMember() {
    const member = formToMember(form, editingMember?.id);
    if (!member.inGameName.trim()) {
      alert('Member name is required.');
      return;
    }

    if (editingMember) {
      dispatch({ type: 'UPDATE_MEMBER', payload: member });
    } else {
      dispatch({ type: 'ADD_MEMBER', payload: member });
    }
    closeFormDialog();
  }

  function archiveMember(member: Member) {
    const archived: Member = {
      ...member,
      status: 'Inactive',
      tags: uniqueTags([...member.tags, 'Inactive risk']),
      notes: appendNote(member.notes, `Archived on ${new Date().toISOString().slice(0, 10)}.`),
    };
    dispatch({ type: 'UPDATE_MEMBER', payload: archived });
  }

  function deleteMember(member: Member) {
    if (!window.confirm(`Delete ${member.inGameName}? This removes the member from local data.`)) return;
    dispatch({ type: 'DELETE_MEMBER', payload: member.id });
  }

  function exportCsv() {
    const rows = members.map(memberToCsvRow);
    downloadTextFile(`r5-members-${new Date().toISOString().slice(0, 10)}.csv`, [csvHeaders.join(','), ...rows].join('\n'));
  }

  async function handleImport(file?: File) {
    if (!file) return;
    const text = await file.text();
    const imported = parseMembersCsv(text, state.settings.serverId);
    if (!imported.length) {
      setImportResult('No valid members found in CSV.');
      return;
    }

    const existingByName = new Map(members.map(m => [m.inGameName.toLowerCase(), m]));
    const merged = [...members];
    let added = 0;
    let updated = 0;

    imported.forEach(member => {
      const existing = existingByName.get(member.inGameName.toLowerCase());
      if (existing) {
        const index = merged.findIndex(m => m.id === existing.id);
        merged[index] = { ...existing, ...member, id: existing.id };
        updated++;
      } else {
        merged.push(member);
        added++;
      }
    });

    dispatch({ type: 'SET_MEMBERS', payload: merged });
    setImportResult(`Import complete: ${added} added, ${updated} updated.`);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function SortHeader({ label, sort }: { label: string; sort: SortKey }) {
    return (
      <button className="flex items-center gap-1 hover:text-[hsl(var(--foreground))]" onClick={() => toggleSort(sort)}>
        {label}
        {sortKey === sort && (sortDir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
      </button>
    );
  }

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Members</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Manage alliance roster, risk, activity and leadership recommendations</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={e => handleImport(e.target.files?.[0])} />
          <Button variant="outline" size="sm" className="gap-2" onClick={exportCsv}><Download size={16} /> Export</Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={() => fileInputRef.current?.click()}><Upload size={16} /> Import</Button>
          <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700" onClick={openAddDialog}><UserPlus size={16} /> Add Member</Button>
        </div>
      </div>

      {importResult && (
        <div className="text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--secondary))]/40 px-3 py-2">
          {importResult}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={<Users size={18} />} label="Active Members" value={`${stats.active}/${members.length}`} />
        <StatCard icon={<ShieldCheck size={18} />} label="Avg Reliability" value={`${stats.avgReliability}%`} />
        <StatCard icon={<TrendingUp size={18} />} label="Promotion Candidates" value={String(stats.promotionCandidates)} />
        <StatCard icon={<AlertTriangle size={18} />} label="At Risk" value={String(stats.atRisk)} />
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <Input placeholder="Search name, Discord, country or notes..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--card))] border-[hsl(var(--border))]" />
        </div>
        <Select value={rankFilter} onValueChange={setRankFilter}>
          <SelectTrigger className="w-32 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Rank" /></SelectTrigger>
          <SelectContent><SelectItem value="All">All Ranks</SelectItem>{ranks.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-44 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Role" /></SelectTrigger>
          <SelectContent><SelectItem value="All">All Roles</SelectItem>{allRoles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent><SelectItem value="All">All Status</SelectItem>{statuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] text-left text-[hsl(var(--muted-foreground))]">
                  <th className="p-3 font-medium">Name</th>
                  <th className="p-3 font-medium">Rank</th>
                  <th className="p-3 font-medium"><SortHeader label="Power" sort="power" /></th>
                  <th className="p-3 font-medium">HQ</th>
                  <th className="p-3 font-medium"><SortHeader label="Reliability" sort="reliabilityScore" /></th>
                  <th className="p-3 font-medium"><SortHeader label="Duel Avg" sort="duelAverageScore" /></th>
                  <th className="p-3 font-medium"><SortHeader label="Attendance" sort="attendanceScore" /></th>
                  <th className="p-3 font-medium"><SortHeader label="Warnings" sort="warningCount" /></th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Tags</th>
                  <th className="p-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {filtered.map(m => (
                  <tr key={m.id} className="hover:bg-[hsl(var(--secondary))]/30">
                    <td className="p-3"><p className="font-semibold">{m.inGameName}</p>{m.discordName && <p className="text-xs text-[hsl(var(--muted-foreground))]">{m.discordName}</p>}</td>
                    <td className="p-3 font-medium">{m.rank}</td>
                    <td className={cn('p-3 font-semibold', getPowerColor(m.power))}>{formatNumber(m.power)}</td>
                    <td className="p-3">{m.hqLevel}</td>
                    <td className={cn('p-3 font-semibold', getReliabilityColor(m.reliabilityScore))}>{m.reliabilityScore}%</td>
                    <td className="p-3">{formatNumber(m.duelAverageScore)}</td>
                    <td className="p-3">{m.attendanceScore}%</td>
                    <td className="p-3">{m.warningCount}</td>
                    <td className="p-3"><span className={cn('text-xs px-2 py-0.5 rounded-full border', getStatusColor(m.status))}>{m.status}</span></td>
                    <td className="p-3"><div className="flex flex-wrap gap-1">{m.tags.slice(0, 3).map(tag => <span key={tag} className={cn('text-[10px] px-1.5 py-0.5 rounded border', getStatusColor(tag))}>{tag}</span>)}{m.tags.length > 3 && <span className="text-[10px] text-[hsl(var(--muted-foreground))]">+{m.tags.length - 3}</span>}</div></td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedMember(m)}><Eye size={16} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(m)}><Pencil size={16} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-400" onClick={() => archiveMember(m)}><Archive size={16} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400" onClick={() => deleteMember(m)}><Trash2 size={16} /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 border-t border-[hsl(var(--border))] text-xs text-[hsl(var(--muted-foreground))]">
            Showing {filtered.length} of {members.length} members. Changes are saved locally in this browser.
          </div>
        </CardContent>
      </Card>

      <MemberProfileDialog member={selectedMember} onClose={() => setSelectedMember(null)} />
      <MemberFormDialog
        open={editingMember !== null || form.id.startsWith('new-')}
        isEditing={editingMember !== null}
        form={form}
        setForm={setForm}
        onClose={closeFormDialog}
        onSave={saveMember}
      />
    </div>
  );
}

function MemberProfileDialog({ member, onClose }: { member: Member | null; onClose: () => void }) {
  return (
    <Dialog open={!!member} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))] max-h-[90vh] overflow-y-auto">
        {member && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-xl">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">{member.inGameName.slice(0, 2).toUpperCase()}</div>
                <div><p>{member.inGameName}</p><p className="text-xs text-[hsl(var(--muted-foreground))] font-normal">{member.discordName} · {member.rank} · {member.country}</p></div>
              </DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="overview" className="mt-2">
              <TabsList className="bg-[hsl(var(--secondary))]"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="stats">Stats</TabsTrigger><TabsTrigger value="history">History</TabsTrigger><TabsTrigger value="notes">Notes</TabsTrigger></TabsList>
              <TabsContent value="overview" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <Metric label="Power" value={formatNumber(member.power)} className={getPowerColor(member.power)} />
                  <Metric label="Reliability" value={`${member.reliabilityScore}%`} className={getReliabilityColor(member.reliabilityScore)} />
                  <Metric label="Duel Average" value={formatNumber(member.duelAverageScore)} />
                  <Metric label="HQ Level" value={String(member.hqLevel)} />
                  <Metric label="Join Date" value={member.joinDate} />
                  <Metric label="Last Active" value={member.lastActiveEstimate} />
                </div>
                <Panel label="Tags"><div className="flex flex-wrap gap-2">{member.tags.map(tag => <Badge key={tag} variant="outline" className={cn(getStatusColor(tag))}>{tag}</Badge>)}</div></Panel>
                <Panel label="Leadership Recommendation"><p className="text-sm font-medium">{recommendation(member)}</p></Panel>
              </TabsContent>
              <TabsContent value="stats" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-3"><Metric label="Attendance Score" value={`${member.attendanceScore}%`} /><Metric label="Warnings" value={String(member.warningCount)} /><Metric label="Incidents" value={String(member.incidentCount)} /><Metric label="DS Attendance Last 10" value={`${member.desertStormAttendance.filter(Boolean).length}/10`} /></div>
              </TabsContent>
              <TabsContent value="history" className="space-y-4 mt-4"><Panel label="Desert Storm Attendance, last 10 events"><div className="flex gap-1">{member.desertStormAttendance.map((a, i) => <div key={i} className={cn('w-6 h-6 rounded flex items-center justify-center text-xs font-bold', a ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400')}>{a ? 'Y' : 'N'}</div>)}</div></Panel></TabsContent>
              <TabsContent value="notes" className="space-y-4 mt-4"><Panel label="Officer Notes"><p className="text-sm whitespace-pre-wrap">{member.notes || 'No notes recorded.'}</p></Panel></TabsContent>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function MemberFormDialog({ open, isEditing, form, setForm, onClose, onSave }: { open: boolean; isEditing: boolean; form: MemberForm; setForm: React.Dispatch<React.SetStateAction<MemberForm>>; onClose: () => void; onSave: () => void }) {
  function update<K extends keyof MemberForm>(key: K, value: MemberForm[K]) { setForm(prev => ({ ...prev, [key]: value })); }
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))] max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{isEditing ? 'Edit Member' : 'Add Member'}</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Field label="In-game name"><Input value={form.inGameName} onChange={e => update('inGameName', e.target.value)} /></Field>
          <Field label="Discord"><Input value={form.discordName ?? ''} onChange={e => update('discordName', e.target.value)} /></Field>
          <Field label="Rank"><Select value={form.rank} onValueChange={v => update('rank', v as AllianceRank)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{ranks.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select></Field>
          <Field label="Power"><Input type="number" value={form.power} onChange={e => update('power', Number(e.target.value))} /></Field>
          <Field label="HQ Level"><Input type="number" value={form.hqLevel} onChange={e => update('hqLevel', Number(e.target.value))} /></Field>
          <Field label="Server"><Input value={form.serverId} onChange={e => update('serverId', e.target.value)} /></Field>
          <Field label="X"><Input type="number" value={form.coordinatesX} onChange={e => update('coordinatesX', Number(e.target.value))} /></Field>
          <Field label="Y"><Input type="number" value={form.coordinatesY} onChange={e => update('coordinatesY', Number(e.target.value))} /></Field>
          <Field label="Country"><Input value={form.country} onChange={e => update('country', e.target.value)} /></Field>
          <Field label="Language"><Input value={form.language} onChange={e => update('language', e.target.value)} /></Field>
          <Field label="Timezone"><Input value={form.timeZone} onChange={e => update('timeZone', e.target.value)} /></Field>
          <Field label="Main role"><Input value={form.mainRole} onChange={e => update('mainRole', e.target.value)} /></Field>
          <Field label="Secondary role"><Input value={form.secondaryRole ?? ''} onChange={e => update('secondaryRole', e.target.value)} /></Field>
          <Field label="Join date"><Input type="date" value={form.joinDate} onChange={e => update('joinDate', e.target.value)} /></Field>
          <Field label="Last active"><Input value={form.lastActiveEstimate} onChange={e => update('lastActiveEstimate', e.target.value)} /></Field>
          <Field label="Reliability"><Input type="number" min={0} max={100} value={form.reliabilityScore} onChange={e => update('reliabilityScore', clamp(Number(e.target.value), 0, 100))} /></Field>
          <Field label="Attendance"><Input type="number" min={0} max={100} value={form.attendanceScore} onChange={e => update('attendanceScore', clamp(Number(e.target.value), 0, 100))} /></Field>
          <Field label="Duel average"><Input type="number" value={form.duelAverageScore} onChange={e => update('duelAverageScore', Number(e.target.value))} /></Field>
          <Field label="Warnings"><Input type="number" value={form.warningCount} onChange={e => update('warningCount', Number(e.target.value))} /></Field>
          <Field label="Incidents"><Input type="number" value={form.incidentCount} onChange={e => update('incidentCount', Number(e.target.value))} /></Field>
          <Field label="Status"><Select value={form.status} onValueChange={v => update('status', v as ActivityStatus)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{statuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></Field>
          <Field label="Shield required"><Select value={String(form.shieldRequired)} onValueChange={v => update('shieldRequired', v === 'true')}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="false">No</SelectItem><SelectItem value="true">Yes</SelectItem></SelectContent></Select></Field>
          <Field label="Shield confirmed"><Select value={form.shieldConfirmed} onValueChange={v => update('shieldConfirmed', v as Member['shieldConfirmed'])}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="unknown">Unknown</SelectItem><SelectItem value="yes">Yes</SelectItem><SelectItem value="no">No</SelectItem></SelectContent></Select></Field>
          <Field label="Participating"><Select value={form.participating} onValueChange={v => update('participating', v as Member['participating'])}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="yes">Yes</SelectItem><SelectItem value="maybe">Maybe</SelectItem><SelectItem value="no">No</SelectItem></SelectContent></Select></Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
          <Field label="Tags, separated by |"><Textarea value={form.tags} onChange={e => update('tags', e.target.value)} /></Field>
          <Field label="DS attendance last 10, e.g. 1,1,0,1"><Textarea value={form.desertStormAttendance} onChange={e => update('desertStormAttendance', e.target.value)} /></Field>
        </div>
        <Field label="Officer notes"><Textarea value={form.notes} onChange={e => update('notes', e.target.value)} /></Field>
        <div className="flex justify-end gap-2 mt-4"><Button variant="outline" onClick={onClose}><X size={16} className="mr-2" />Cancel</Button><Button className="bg-blue-600 hover:bg-blue-700" onClick={onSave}><Save size={16} className="mr-2" />Save Member</Button></div>
      </DialogContent>
    </Dialog>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]"><CardContent className="p-4 flex items-center gap-3"><div className="text-blue-400">{icon}</div><div><p className="text-xs text-[hsl(var(--muted-foreground))]">{label}</p><p className="text-xl font-bold">{value}</p></div></CardContent></Card>; }
function Metric({ label, value, className }: { label: string; value: string; className?: string }) { return <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]"><p className="text-xs text-[hsl(var(--muted-foreground))]">{label}</p><p className={cn('text-lg font-bold', className)}>{value}</p></div>; }
function Panel({ label, children }: { label: string; children: React.ReactNode }) { return <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]"><p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">{label}</p>{children}</div>; }
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="space-y-1 text-sm"><span className="text-xs text-[hsl(var(--muted-foreground))]">{label}</span>{children}</label>; }

function createBlankMember(): Member {
  return {
    id: `new-${Date.now()}`,
    inGameName: '', discordName: '', rank: 'R1', power: 0, hqLevel: 1, serverId: '2014',
    coordinatesX: 0, coordinatesY: 0, timeZone: 'UTC', language: 'English', country: '',
    mainRole: 'Support', secondaryRole: '', joinDate: new Date().toISOString().slice(0, 10),
    lastActiveEstimate: 'Today', reliabilityScore: 70, attendanceScore: 70, duelAverageScore: 0,
    desertStormAttendance: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], warningCount: 0, incidentCount: 0,
    notes: '', tags: ['New member'], status: 'New', shieldRequired: false, shieldConfirmed: 'unknown',
    participating: 'maybe', freeTeleportUsed: false, movedToAssembly: false, distanceToAssembly: undefined,
  };
}

function memberToForm(member: Member): MemberForm { return { ...member, tags: member.tags.join(' | '), desertStormAttendance: member.desertStormAttendance.join(',') }; }
function formToMember(form: MemberForm, existingId?: string): Member { return { ...form, id: existingId ?? createId(), tags: uniqueTags(form.tags.split('|').map(t => t.trim()).filter(Boolean) as MemberRole[]), desertStormAttendance: form.desertStormAttendance.split(/[|,;]/).map(v => Number(v.trim()) ? 1 : 0).slice(0, 10) }; }
function uniqueTags(tags: MemberRole[]): MemberRole[] { return Array.from(new Set(tags)); }
function appendNote(current: string, note: string) { return current ? `${current}\n${note}` : note; }
function createId() { return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `member-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
function clamp(n: number, min: number, max: number) { return Math.max(min, Math.min(max, Number.isFinite(n) ? n : min)); }
function cn(...classes: (string | false | undefined)[]) { return classes.filter(Boolean).join(' '); }
function recommendation(m: Member) { if (m.warningCount >= 3) return 'Kick candidate — repeated violations'; if (m.reliabilityScore >= 90 && m.rank !== 'R4' && m.rank !== 'R5') return 'Promotion candidate — excellent reliability and contribution'; if (m.reliabilityScore >= 85) return 'Reliable member — keep in core rotations'; if (m.reliabilityScore >= 60) return 'Keep under review'; return 'Needs warning — low reliability'; }
function escapeCsv(value: unknown) { const text = String(value ?? ''); return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text; }
function memberToCsvRow(m: Member) { return csvHeaders.map(key => { const value = key === 'tags' ? m.tags.join('|') : (m as unknown as Record<string, unknown>)[key]; return escapeCsv(value); }).join(','); }
function downloadTextFile(filename: string, content: string) { const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url); }
function splitCsvLine(line: string) { const result: string[] = []; let current = ''; let quoted = false; for (let i = 0; i < line.length; i++) { const char = line[i]; const next = line[i + 1]; if (char === '"' && quoted && next === '"') { current += '"'; i++; } else if (char === '"') quoted = !quoted; else if (char === ',' && !quoted) { result.push(current); current = ''; } else current += char; } result.push(current); return result; }
function parseMembersCsv(text: string, fallbackServerId: string): Member[] { const lines = text.split(/\r?\n/).filter(Boolean); if (lines.length < 2) return []; const headers = splitCsvLine(lines[0]).map(h => h.trim()); return lines.slice(1).map(line => { const cells = splitCsvLine(line); const row = Object.fromEntries(headers.map((h, i) => [h, cells[i] ?? ''])); const base = createBlankMember(); return { ...base, id: createId(), serverId: row.serverId || fallbackServerId || base.serverId, inGameName: row.inGameName || row.InGameName || '', discordName: row.discordName || row.DiscordName || '', rank: (row.rank || row.Rank || 'R1') as AllianceRank, power: Number(row.power || row.Power || 0), hqLevel: Number(row.hqLevel || row.HQ || 1), coordinatesX: Number(row.coordinatesX || 0), coordinatesY: Number(row.coordinatesY || 0), country: row.country || '', language: row.language || base.language, timeZone: row.timeZone || base.timeZone, mainRole: row.mainRole || base.mainRole, secondaryRole: row.secondaryRole || '', joinDate: row.joinDate || base.joinDate, lastActiveEstimate: row.lastActiveEstimate || 'Unknown', reliabilityScore: clamp(Number(row.reliabilityScore || row.Reliability || 70), 0, 100), attendanceScore: clamp(Number(row.attendanceScore || 70), 0, 100), duelAverageScore: Number(row.duelAverageScore || 0), warningCount: Number(row.warningCount || 0), incidentCount: Number(row.incidentCount || 0), status: (row.status || row.Status || 'New') as ActivityStatus, shieldRequired: String(row.shieldRequired).toLowerCase() === 'true', shieldConfirmed: (row.shieldConfirmed || 'unknown') as Member['shieldConfirmed'], participating: (row.participating || 'maybe') as Member['participating'], freeTeleportUsed: String(row.freeTeleportUsed).toLowerCase() === 'true', movedToAssembly: String(row.movedToAssembly).toLowerCase() === 'true', tags: uniqueTags(String(row.tags || row.Tags || 'New member').split('|').map(t => t.trim()).filter(Boolean) as MemberRole[]), notes: row.notes || '' }; }).filter(m => m.inGameName.trim()); }
