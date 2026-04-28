import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/appStore';
import { getStatusColor } from '@/lib/utils';
import { MapPin, Move, CheckCircle, XCircle, AlertTriangle, Send } from 'lucide-react';

export default function Relocation() {
  const { state } = useApp();
  const assemblyX = state.settings.assemblyPointX || 1250;
  const assemblyY = state.settings.assemblyPointY || 3680;

  const members = state.members.map(m => {
    const dist = m.distanceToAssembly || Math.sqrt(Math.pow(m.coordinatesX - assemblyX, 2) + Math.pow(m.coordinatesY - assemblyY, 2));
    const status = m.movedToAssembly ? 'Moved' : m.freeTeleportUsed ? 'Teleport Used' : dist < 100 ? 'Close' : 'Far';
    return { ...m, dist, status };
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Base Relocation</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Track assembly point compliance</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2"><Send size={16} /> Send Reminder</Button>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400">
              <MapPin size={24} />
            </div>
            <div>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Alliance Assembly Point</p>
              <p className="text-xl font-bold">X: {assemblyX}, Y: {assemblyY}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-emerald-400">{members.filter(m => m.status === 'Moved').length}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Moved</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-blue-400">{members.filter(m => m.status === 'Teleport Used').length}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Teleport Used</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-amber-400">{members.filter(m => m.status === 'Close').length}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Already Close</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-red-400">{members.filter(m => m.status === 'Far').length}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Far Away</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3"><CardTitle className="text-base">Relocation Status</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] text-left text-[hsl(var(--muted-foreground))]">
                  <th className="p-2 font-medium">Member</th>
                  <th className="p-2 font-medium">Coordinates</th>
                  <th className="p-2 font-medium">Distance</th>
                  <th className="p-2 font-medium">Free TP Used</th>
                  <th className="p-2 font-medium">Status</th>
                  <th className="p-2 font-medium">Needs Help</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {members.map(m => (
                  <tr key={m.id} className="hover:bg-[hsl(var(--secondary))]/30">
                    <td className="p-2 font-medium">{m.inGameName}</td>
                    <td className="p-2 text-xs">X:{m.coordinatesX} Y:{m.coordinatesY}</td>
                    <td className="p-2 text-xs">{Math.round(m.dist)}</td>
                    <td className="p-2">{m.freeTeleportUsed ? <CheckCircle size={14} className="text-emerald-400" /> : <XCircle size={14} className="text-red-400" />}</td>
                    <td className="p-2"><span className={cn("text-xs px-2 py-0.5 rounded-full border", getStatusColor(m.status))}>{m.status}</span></td>
                    <td className="p-2">{m.distanceToAssembly && m.distanceToAssembly > 500 ? <AlertTriangle size={14} className="text-amber-400" /> : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3"><CardTitle className="text-base">Relocation Message</CardTitle></CardHeader>
        <CardContent>
          <pre className="text-xs bg-[hsl(var(--background))] p-3 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
{`📍 BASE RELOCATION ORDER 📍

All members must move close to our assembly point using the FREE teleport.

Assembly point: X:${assemblyX}, Y:${assemblyY}

If you do not move, we will assume you are choosing not to play as part of the alliance group.

Ask any R4 if you need help finding the location.

Deadline: Before next war event.`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
