import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/appStore';
import { getStatusColor } from '@/lib/utils';
import { Shield, AlertTriangle, CheckCircle, XCircle, Send, MessageSquare } from 'lucide-react';

export default function ShieldRisk() {
  const { state } = useApp();

  const shieldMembers = state.members.map(m => ({
    ...m,
    riskLevel: m.shieldConfirmed === 'yes' ? 'low' : m.shieldConfirmed === 'unknown' ? 'medium' : 'high'
  }));

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Shield Risk Manager</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Track shield status and send reminders</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2"><Send size={16} /> Send Reminders</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle size={24} className="text-emerald-400" />
            <div>
              <p className="text-2xl font-bold">{shieldMembers.filter(m => m.riskLevel === 'low').length}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">Shields Confirmed</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle size={24} className="text-amber-400" />
            <div>
              <p className="text-2xl font-bold">{shieldMembers.filter(m => m.riskLevel === 'medium').length}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">Unknown Status</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4 flex items-center gap-3">
            <XCircle size={24} className="text-red-400" />
            <div>
              <p className="text-2xl font-bold">{shieldMembers.filter(m => m.riskLevel === 'high').length}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">No Shield</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3"><CardTitle className="text-base">Member Shield Status</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] text-left text-[hsl(var(--muted-foreground))]">
                  <th className="p-2 font-medium">Member</th>
                  <th className="p-2 font-medium">Participating</th>
                  <th className="p-2 font-medium">Shield Required</th>
                  <th className="p-2 font-medium">Shield Confirmed</th>
                  <th className="p-2 font-medium">Risk Level</th>
                  <th className="p-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {shieldMembers.map(m => (
                  <tr key={m.id} className="hover:bg-[hsl(var(--secondary))]/30">
                    <td className="p-2 font-medium">{m.inGameName}</td>
                    <td className="p-2"><span className={cn("text-xs px-2 py-0.5 rounded-full border", getStatusColor(m.participating))}>{m.participating}</span></td>
                    <td className="p-2">{m.shieldRequired ? 'Yes' : 'No'}</td>
                    <td className="p-2"><span className={cn("text-xs px-2 py-0.5 rounded-full border", getStatusColor(m.shieldConfirmed))}>{m.shieldConfirmed}</span></td>
                    <td className="p-2"><span className={cn("text-xs px-2 py-0.5 rounded-full border", getStatusColor(m.riskLevel))}>{m.riskLevel}</span></td>
                    <td className="p-2 text-xs text-[hsl(var(--muted-foreground))]">{m.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><MessageSquare size={16} /> Strict Warning</CardTitle></CardHeader>
          <CardContent>
            <pre className="text-xs bg-[hsl(var(--background))] p-3 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
{`⚠️ SHIELD WARNING ⚠️

If you are not participating in war, you MUST have an active shield.
Unshielded bases will be considered acceptable losses.
R4 will not send reinforcements to unshielded non-participants.

Confirm your shield status in Discord NOW.`}
            </pre>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><MessageSquare size={16} /> Friendly Reminder</CardTitle></CardHeader>
          <CardContent>
            <pre className="text-xs bg-[hsl(var(--background))] p-3 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
{`Hey team! Quick reminder:

If you're not joining the war event, please make sure to activate your shield so we don't lose any resources.

If you need help or have questions, just ping any R4.

Stay safe! 🛡️`}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
