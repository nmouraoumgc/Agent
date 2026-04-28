import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useApp } from '@/store/appStore';
import { formatNumber, getStatusColor, getReliabilityColor } from '@/lib/utils';
import { Sword, Users, Zap, AlertTriangle, CheckCircle, Copy, MessageSquare } from 'lucide-react';

export default function DesertStorm() {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState('teams');

  const teamA = state.dsTeams.find(t => t.name === 'Team A');
  const teamB = state.dsTeams.find(t => t.name === 'Team B');
  const reserves = state.dsTeams.find(t => t.name === 'Reserves');

  const balanceWarning = teamA && teamB && (teamA.totalPower > teamB.totalPower * 1.2 || teamB.totalPower > teamA.totalPower * 1.2);
  const attendanceRisk = teamA && teamA.averageReliability < 80 || teamB && teamB.averageReliability < 80;

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Desert Storm</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Team builder and event management</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2"><Copy size={16} /> Copy Briefing</Button>
          <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700"><MessageSquare size={16} /> Discord Message</Button>
        </div>
      </div>

      {balanceWarning && (
        <div className="flex items-center gap-3 p-3 rounded-md bg-red-500/10 border border-red-500/30 text-red-400">
          <AlertTriangle size={18} />
          <p className="text-sm font-medium">Team balance warning: One team is significantly stronger than the other. Consider redistributing members.</p>
        </div>
      )}
      {attendanceRisk && (
        <div className="flex items-center gap-3 p-3 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400">
          <AlertTriangle size={18} />
          <p className="text-sm font-medium">Attendance risk detected: One or both teams have low reliability scores. Have backups ready.</p>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-[hsl(var(--secondary))]">
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="balance">Balance</TabsTrigger>
          <TabsTrigger value="briefing">Briefing</TabsTrigger>
        </TabsList>

        <TabsContent value="teams" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <TeamCard team={teamA} members={state.members} />
            <TeamCard team={teamB} members={state.members} />
            <TeamCard team={reserves} members={state.members} />
          </div>
        </TabsContent>

        <TabsContent value="balance" className="space-y-4 mt-4">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader><CardTitle className="text-base">Team Comparison</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Team A Power</p>
                  <p className="text-xl font-bold text-blue-400">{formatNumber(teamA?.totalPower || 0)}</p>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Difference</p>
                  <p className="text-xl font-bold text-amber-400">{formatNumber(Math.abs((teamA?.totalPower || 0) - (teamB?.totalPower || 0)))}</p>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Team B Power</p>
                  <p className="text-xl font-bold text-purple-400">{formatNumber(teamB?.totalPower || 0)}</p>
                </div>
              </div>
              <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Reliability Comparison</p>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-xs mb-1">Team A: {teamA?.averageReliability || 0}%</p>
                    <div className="h-2 bg-[hsl(var(--muted))] rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${teamA?.averageReliability || 0}%` }} /></div>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs mb-1">Team B: {teamB?.averageReliability || 0}%</p>
                    <div className="h-2 bg-[hsl(var(--muted))] rounded-full overflow-hidden"><div className="h-full bg-purple-500 rounded-full" style={{ width: `${teamB?.averageReliability || 0}%` }} /></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="briefing" className="space-y-4 mt-4">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader><CardTitle className="text-base">Final Desert Storm Briefing</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">In-Game Short Version</p>
                <pre className="text-xs bg-[hsl(var(--background))] p-2 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
{`DS Teams ready!
Team A: Nuno, Phoenixts, Sasattack, NightFalcon, ShadowFox
Team B: Bangle96, PlayerOne, QueenBee, TitanX, StormRider
Reserves: IronWolf, GhostBlade
Show up on time. Shield if not participating.`}
                </pre>
              </div>
              <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Discord Long Version</p>
                <pre className="text-xs bg-[hsl(var(--background))] p-2 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
{`@everyone Desert Storm Final Teams

Team A (Captain: Nuno, Strategist: Phoenixts)
- Nuno: Rally leader
- Phoenixts: Fast attacker
- Sasattack: Reinforcement player
- NightFalcon: Defender
- ShadowFox: Building holder

Team B (Captain: Bangle96, Strategist: PlayerOne)
- Bangle96: Rally leader
- PlayerOne: Fast attacker
- QueenBee: Defender
- TitanX: Building holder
- StormRider: Scout

Reserves:
- IronWolf
- GhostBlade

Server time: 18:00 UTC
Be online 15 minutes early. If you cannot make it, inform an R4 immediately.`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TeamCard({ team, members }: { team?: typeof import('@/data/mockData').sampleDesertStormTeams[0]; members: typeof import('@/data/mockData').sampleMembers }) {
  if (!team) return null;
  return (
    <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center justify-between">
          <span className="flex items-center gap-2"><Sword size={18} className="text-blue-400" /> {team.name}</span>
          <Badge variant="outline" className={getStatusColor(team.name === 'Team A' ? 'Active' : team.name === 'Team B' ? 'At Risk' : 'Inactive')}>{team.members.length} members</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-2 border border-[hsl(var(--border))]">
            <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Total Power</p>
            <p className="text-sm font-bold">{formatNumber(team.totalPower)}</p>
          </div>
          <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-2 border border-[hsl(var(--border))]">
            <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Reliability</p>
            <p className={cn("text-sm font-bold", getReliabilityColor(team.averageReliability))}>{team.averageReliability}%</p>
          </div>
        </div>
        {team.captainId && (
          <div className="text-xs text-[hsl(var(--muted-foreground))]">
            Captain: <span className="text-[hsl(var(--foreground))] font-medium">{members.find(m => m.id === team.captainId)?.inGameName}</span>
          </div>
        )}
        <div className="space-y-2">
          {team.members.map(tm => {
            const member = members.find(m => m.id === tm.memberId);
            if (!member) return null;
            return (
              <div key={tm.memberId} className="flex items-center justify-between p-2 rounded bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400 text-[10px] font-bold">
                    {member.inGameName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-medium">{member.inGameName}</p>
                    <p className="text-[10px] text-[hsl(var(--muted-foreground))]">{formatNumber(member.power)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">{tm.role}</Badge>
                  <CheckCircle size={14} className={member.shieldConfirmed === 'yes' ? 'text-emerald-400' : 'text-amber-400'} />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
