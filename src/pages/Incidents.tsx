import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApp } from '@/store/appStore';
import { getStatusColor } from '@/lib/utils';
import { AlertTriangle, Plus, Search, Eye, FileText, MessageSquare } from 'lucide-react';
import type { Incident } from '@/types';

export default function Incidents() {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  const filtered = state.incidents.filter(i => {
    const matchesSearch = i.description.toLowerCase().includes(search.toLowerCase()) ||
      state.members.find(m => m.id === i.offenderId)?.inGameName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || i.status === statusFilter;
    const matchesType = typeFilter === 'All' || i.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const incidentTypes = Array.from(new Set(state.incidents.map(i => i.type)));
  const incidentStatuses = Array.from(new Set(state.incidents.map(i => i.status)));

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Incidents</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Rule enforcement and incident tracking</p>
        </div>
        <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700"><Plus size={16} /> Add Incident</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <Input placeholder="Search incidents..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--card))] border-[hsl(var(--border))]" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent><SelectItem value="All">All Types</SelectItem>{incidentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent><SelectItem value="All">All Statuses</SelectItem>{incidentStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(incident => {
          const offender = state.members.find(m => m.id === incident.offenderId);
          return (
            <Card key={incident.id} className="bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:border-red-500/50 transition-colors cursor-pointer" onClick={() => setSelectedIncident(incident)}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-red-400 shrink-0" />
                    <p className="font-semibold text-sm">{incident.type}</p>
                  </div>
                  <Badge variant="outline" className={getStatusColor(incident.status)}>{incident.status}</Badge>
                </div>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">{incident.description}</p>
                <div className="flex flex-wrap gap-2 text-xs text-[hsl(var(--muted-foreground))]">
                  {offender && <span>Offender: <span className="text-[hsl(var(--foreground))]">{offender.inGameName}</span></span>}
                  <span>Date: {new Date(incident.date).toLocaleDateString()}</span>
                  {incident.assignedR4 && <span>Assigned: {incident.assignedR4}</span>}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selectedIncident} onOpenChange={() => setSelectedIncident(null)}>
        <DialogContent className="max-w-2xl bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
          {selectedIncident && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <AlertTriangle size={20} className="text-red-400" />
                  {selectedIncident.type}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className={getStatusColor(selectedIncident.status)}>{selectedIncident.status}</Badge>
                  {selectedIncident.repeatOffender && <Badge variant="outline" className="bg-red-500/20 text-red-400">Repeat Offender</Badge>}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Date</p>
                    <p className="font-semibold">{new Date(selectedIncident.date).toLocaleString()}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Assigned R4</p>
                    <p className="font-semibold">{selectedIncident.assignedR4 || 'Unassigned'}</p>
                  </div>
                  {selectedIncident.offenderId && (
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Offender</p>
                      <p className="font-semibold">{state.members.find(m => m.id === selectedIncident.offenderId)?.inGameName || selectedIncident.offenderId}</p>
                    </div>
                  )}
                  {selectedIncident.victimId && (
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Victim</p>
                      <p className="font-semibold">{state.members.find(m => m.id === selectedIncident.victimId)?.inGameName || selectedIncident.victimId}</p>
                    </div>
                  )}
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Description</p>
                  <p className="text-sm">{selectedIncident.description}</p>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Officer Notes</p>
                  <p className="text-sm">{selectedIncident.notes}</p>
                </div>
                {selectedIncident.compensationRequested && (
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Compensation</p>
                    <p className="text-sm">Requested: {selectedIncident.compensationRequested}</p>
                    <p className="text-sm">Completed: {selectedIncident.compensationCompleted ? 'Yes' : 'No'}</p>
                  </div>
                )}
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Generated Report</p>
                  <pre className="text-xs bg-[hsl(var(--background))] p-2 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
{`INCIDENT REPORT
Type: ${selectedIncident.type}
Date: ${selectedIncident.date}
Offender: ${state.members.find(m => m.id === selectedIncident.offenderId)?.inGameName || 'N/A'}
Status: ${selectedIncident.status}

Summary:
${selectedIncident.description}

Resolution:
${selectedIncident.notes}`}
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
