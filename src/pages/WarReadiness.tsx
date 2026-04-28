import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useApp } from '@/store/appStore';
import { getStatusColor } from '@/lib/utils';
import { Shield, MapPin, CheckCircle, AlertTriangle, XCircle, Users, Clock, Target } from 'lucide-react';

export default function WarReadiness() {
  const { state } = useApp();

  const checklist = [
    { label: 'R5 online', done: true },
    { label: 'R4 officers assigned', done: true },
    { label: 'Captains assigned', done: true },
    { label: 'Team list confirmed', done: true },
    { label: 'Members reminded', done: false },
    { label: 'Shields advised', done: false },
    { label: 'Non-participants identified', done: true },
    { label: 'Assembly point communicated', done: false },
    { label: 'Free teleport reminder sent', done: false },
    { label: 'Key players relocated', done: false },
    { label: 'NAP list checked', done: true },
    { label: 'Enemy alliance checked', done: true },
    { label: 'Discord channel ready', done: true },
    { label: 'Final briefing posted', done: false },
    { label: 'Backup plan ready', done: false },
  ];

  const readiness = Math.round((checklist.filter(c => c.done).length / checklist.length) * 100);

  const shieldRiskMembers = state.members.filter(m => m.shieldRequired && m.shieldConfirmed !== 'yes');
  const nonParticipants = state.members.filter(m => m.participating === 'no');
  const unconfirmedKey = state.members.filter(m => m.tags.includes('Rally leader') && m.participating !== 'yes');
  const farMembers = state.members.filter(m => m.distanceToAssembly && m.distanceToAssembly > 500);

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">War Readiness</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">Pre-war checklist and risk assessment</p>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium">Overall Readiness</p>
            <p className={cn("text-2xl font-bold", readiness >= 80 ? 'text-emerald-400' : readiness >= 50 ? 'text-amber-400' : 'text-red-400')}>{readiness}%</p>
          </div>
          <Progress value={readiness} className="h-3" />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="pb-3"><CardTitle className="text-base">Pre-War Checklist</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {checklist.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                <div className="flex items-center gap-2">
                  {item.done ? <CheckCircle size={16} className="text-emerald-400" /> : <XCircle size={16} className="text-red-400" />}
                  <span className={cn("text-sm", item.done ? 'text-[hsl(var(--muted-foreground))]' : 'text-[hsl(var(--foreground))]')}>{item.label}</span>
                </div>
                <Badge variant="outline" className={item.done ? getStatusColor('Active') : getStatusColor('Open')}>{item.done ? 'Done' : 'Pending'}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Shield size={18} className="text-red-400" /> Shield Risks</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {shieldRiskMembers.map(m => (
                <div key={m.id} className="flex items-center justify-between p-2 rounded bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                  <div>
                    <p className="text-sm font-medium">{m.inGameName}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Shield: {m.shieldConfirmed}</p>
                  </div>
                  <Badge variant="outline" className={getStatusColor(m.shieldConfirmed)}>{m.shieldConfirmed}</Badge>
                </div>
              ))}
              {shieldRiskMembers.length === 0 && <p className="text-sm text-[hsl(var(--muted-foreground))]">All shields confirmed.</p>}
            </CardContent>
          </Card>

          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Users size={18} className="text-amber-400" /> Non-Participants</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {nonParticipants.map(m => (
                <div key={m.id} className="flex items-center justify-between p-2 rounded bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                  <p className="text-sm font-medium">{m.inGameName}</p>
                  <Badge variant="outline" className={getStatusColor('no')}>Not participating</Badge>
                </div>
              ))}
              {nonParticipants.length === 0 && <p className="text-sm text-[hsl(var(--muted-foreground))]">All members participating.</p>}
            </CardContent>
          </Card>

          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><MapPin size={18} className="text-blue-400" /> Far From Assembly</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {farMembers.map(m => (
                <div key={m.id} className="flex items-center justify-between p-2 rounded bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                  <p className="text-sm font-medium">{m.inGameName}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">{m.distanceToAssembly} units away</p>
                </div>
              ))}
              {farMembers.length === 0 && <p className="text-sm text-[hsl(var(--muted-foreground))]">All members near assembly point.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
