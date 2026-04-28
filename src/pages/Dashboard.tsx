import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/store/appStore';
import { formatNumber, getReliabilityColor, getStatusColor } from '@/lib/utils';
import {
  Users, Activity, AlertTriangle, Zap, Sword, Trophy, Shield, MapPin,
  UserPlus, Globe, ClipboardList, TrendingUp, TrendingDown, Info
} from 'lucide-react';

export default function Dashboard() {
  const { state } = useApp();
  const members = state.members;
  const events = state.events;
  const incidents = state.incidents;
  const tasks = state.tasks;
  const recruitment = state.recruitment;
  const dsTeams = state.dsTeams;

  const totalMembers = members.length;
  const activeMembers = members.filter(m => m.status === 'Active').length;
  const atRiskMembers = members.filter(m => m.status === 'At Risk' || m.status === 'Inactive').length;
  const avgPower = Math.round(members.reduce((s, m) => s + m.power, 0) / totalMembers);
  const totalPower = members.reduce((s, m) => s + m.power, 0);
  const r4r5Count = members.filter(m => m.rank === 'R4' || m.rank === 'R5').length;
  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date('2025-04-28')).slice(0, 3);
  const openIncidents = incidents.filter(i => i.status === 'Open' || i.status.startsWith('Escalated')).length;
  const recruitmentPipeline = recruitment.filter(r => r.status === 'Identified' || r.status === 'Contacted' || r.status === 'Interested').length;
  const warningsTotal = members.reduce((s, m) => s + m.warningCount, 0);
  const missedLastEvent = members.filter(m => m.desertStormAttendance[m.desertStormAttendance.length - 1] === 0).length;

  const teamAPower = dsTeams.find(t => t.name === 'Team A')?.totalPower || 0;
  const teamBPower = dsTeams.find(t => t.name === 'Team B')?.totalPower || 0;
  const teamAWeak = teamBPower > 0 && teamAPower < teamBPower * 1.1;
  const teamBWeak = teamAPower > 0 && teamBPower < teamAPower * 0.82;

  const insights = [
    { icon: Sword, text: `3 key players have not confirmed Desert Storm availability.`, type: 'warning' },
    { icon: Trophy, text: `Team B is weaker than Team A by ${teamAPower > 0 ? Math.round(((teamAPower - teamBPower) / teamAPower) * 100) : 0}% total power.`, type: 'warning' },
    { icon: Activity, text: `${members.filter(m => m.tags.includes('Weak contributor')).length} members are below weekly contribution target.`, type: 'warning' },
    { icon: AlertTriangle, text: `${openIncidents} incidents remain unresolved.`, type: 'danger' },
    { icon: UserPlus, text: `Recruitment pipeline is ${recruitmentPipeline < 3 ? 'weak' : 'good'} this week.`, type: recruitmentPipeline < 3 ? 'warning' : 'info' },
    { icon: Shield, text: `${members.filter(m => m.shieldConfirmed === 'unknown').length} members have unconfirmed shield status.`, type: 'warning' },
  ] as const;

  const statCards = [
    { label: 'Total Members', value: totalMembers, sub: `${activeMembers} active`, icon: Users, color: 'text-blue-400' },
    { label: 'At Risk', value: atRiskMembers, sub: 'need attention', icon: AlertTriangle, color: 'text-red-400' },
    { label: 'Avg Power', value: formatNumber(avgPower), sub: `Total: ${formatNumber(totalPower)}`, icon: Zap, color: 'text-purple-400' },
    { label: 'R4/R5 Officers', value: r4r5Count, sub: 'leadership core', icon: Users, color: 'text-emerald-400' },
    { label: 'DS Readiness', value: '85%', sub: '2 teams ready', icon: Sword, color: 'text-amber-400' },
    { label: 'Duel Score', value: 'Pending', sub: 'Week 18 vs WAR', icon: Trophy, color: 'text-blue-400' },
    { label: 'Open Incidents', value: openIncidents, sub: 'require action', icon: AlertTriangle, color: 'text-red-400' },
    { label: 'Recruitment', value: recruitmentPipeline, sub: 'in pipeline', icon: UserPlus, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">Alliance command overview and key metrics</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
              <CardContent className="p-4 flex items-start justify-between">
                <div>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wider">{stat.label}</p>
                  <p className={cn("text-2xl font-bold mt-1", stat.color)}>{stat.value}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{stat.sub}</p>
                </div>
                <div className={cn("p-2 rounded-lg bg-opacity-10", stat.color.replace('text-', 'bg-'))}>
                  <Icon size={20} className={stat.color} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Leadership Summary */}
      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Info size={18} className="text-blue-400" />
            Leadership Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {insights.map((insight, i) => {
            const Icon = insight.icon;
            const colorClass = insight.type === 'danger' ? 'text-red-400' : insight.type === 'warning' ? 'text-amber-400' : 'text-blue-400';
            return (
              <div key={i} className="flex items-start gap-3 p-3 rounded-md bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                <Icon size={18} className={cn("mt-0.5 shrink-0", colorClass)} />
                <p className="text-sm">{insight.text}</p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Upcoming Events & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Upcoming Events</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingEvents.map(event => (
              <div key={event.id} className="flex items-center justify-between p-3 rounded-md bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                <div>
                  <p className="text-sm font-semibold">{event.title}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">{event.date} · {event.serverTime}</p>
                </div>
                <span className={cn("text-xs font-medium px-2 py-1 rounded-full border", getStatusColor(event.priority))}>
                  {event.priority}
                </span>
              </div>
            ))}
            {upcomingEvents.length === 0 && (
              <p className="text-sm text-[hsl(var(--muted-foreground))]">No upcoming events.</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Open Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasks.filter(t => t.status !== 'Done').slice(0, 5).map(task => (
              <div key={task.id} className="flex items-center justify-between p-3 rounded-md bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                <div>
                  <p className="text-sm font-semibold">{task.title}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Assigned: {task.assignedOfficer || 'Unassigned'}</p>
                </div>
                <span className={cn("text-xs font-medium px-2 py-1 rounded-full border", getStatusColor(task.status))}>
                  {task.status}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Member Quick View */}
      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Members Needing Attention</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] text-left text-[hsl(var(--muted-foreground))]">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Rank</th>
                  <th className="pb-2 font-medium">Power</th>
                  <th className="pb-2 font-medium">Reliability</th>
                  <th className="pb-2 font-medium">Warnings</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {members
                  .filter(m => m.status === 'At Risk' || m.status === 'Inactive' || m.warningCount > 0)
                  .sort((a, b) => b.warningCount - a.warningCount || a.reliabilityScore - b.reliabilityScore)
                  .slice(0, 6)
                  .map(m => (
                    <tr key={m.id} className="hover:bg-[hsl(var(--secondary))]/30">
                      <td className="py-2 font-medium">{m.inGameName}</td>
                      <td className="py-2">{m.rank}</td>
                      <td className="py-2">{formatNumber(m.power)}</td>
                      <td className={cn("py-2 font-semibold", getReliabilityColor(m.reliabilityScore))}>{m.reliabilityScore}%</td>
                      <td className="py-2">{m.warningCount}</td>
                      <td className="py-2">
                        <span className={cn("text-xs px-2 py-0.5 rounded-full border", getStatusColor(m.status))}>{m.status}</span>
                      </td>
                      <td className="py-2 text-[hsl(var(--muted-foreground))]">
                        {m.warningCount >= 3 ? 'Kick candidate' : m.reliabilityScore < 60 ? 'Keep under review' : m.status === 'Inactive' ? 'Inactive warning' : 'Needs warning'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
