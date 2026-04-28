import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useApp } from '@/store/appStore';
import { formatNumber, getStatusColor } from '@/lib/utils';
import { Trophy, TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle, MessageSquare, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function AllianceDuel() {
  const { state } = useApp();
  const duel = state.duelWeek;
  const [activeDay, setActiveDay] = useState(duel?.days[0]?.day || 'Monday');

  if (!duel) {
    return (
      <div className="max-w-7xl mx-auto text-center py-20 text-[hsl(var(--muted-foreground))]">
        <Trophy size={40} className="mx-auto mb-3" />
        <p>No Alliance Duel week configured.</p>
      </div>
    );
  }

  const currentDay = duel.days.find(d => d.day === activeDay);
  const memberScores = duel.days.flatMap(d => d.scores).reduce((acc, s) => {
    acc[s.memberId] = (acc[s.memberId] || 0) + s.score;
    return acc;
  }, {} as Record<string, number>);

  const sortedContributors = Object.entries(memberScores)
    .map(([memberId, score]) => ({ memberId, score, member: state.members.find(m => m.id === memberId) }))
    .sort((a, b) => b.score - a.score);

  const chartData = duel.days.map(d => ({
    day: d.day.slice(0, 3),
    target: d.minExpectedPoints * state.members.length,
    actual: d.scores.reduce((s, x) => s + x.score, 0),
  }));

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Alliance Duel</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Week {duel.id.replace('dw', '')} vs {duel.opponentAlliance || 'Unknown'}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={duel.winLoss === 'Win' ? 'bg-emerald-500/20 text-emerald-400' : duel.winLoss === 'Loss' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}>
            {duel.winLoss || 'Pending'}
          </Badge>
          <Button variant="outline" size="sm" className="gap-2"><MessageSquare size={16} /> Daily Message</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase">Top Contributor</p>
            <p className="text-lg font-bold mt-1">{sortedContributors[0]?.member?.inGameName || 'N/A'}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{formatNumber(sortedContributors[0]?.score || 0)} points</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase">Total Points</p>
            <p className="text-lg font-bold mt-1">{formatNumber(Object.values(memberScores).reduce((s, v) => s + v, 0))}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Combined alliance score</p>
          </CardContent>
        </Card>
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase">Below Target</p>
            <p className="text-lg font-bold mt-1">{sortedContributors.filter(c => c.score < (duel.memberTargets.find(t => t.memberId === c.memberId)?.target || 0)).length}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Members underperforming</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="daily">
        <TabsList className="bg-[hsl(var(--secondary))]">
          <TabsTrigger value="daily">Daily Planner</TabsTrigger>
          <TabsTrigger value="scores">Scores</TabsTrigger>
          <TabsTrigger value="chart">Chart</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-4 mt-4">
          <div className="flex flex-wrap gap-2">
            {duel.days.map(d => (
              <Button key={d.day} variant={activeDay === d.day ? 'default' : 'outline'} size="sm" onClick={() => setActiveDay(d.day)} className={activeDay === d.day ? 'bg-blue-600 hover:bg-blue-700' : ''}>
                {d.day}
              </Button>
            ))}
          </div>
          {currentDay && (
            <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Target size={18} className="text-blue-400" />
                  {currentDay.day}: {currentDay.theme}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Instructions</p>
                    <p className="text-sm">{currentDay.instructions}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Strategy Notes</p>
                    <p className="text-sm">{currentDay.strategyNotes}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Save Resources</p>
                    <p className="text-sm">{currentDay.saveResources}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Spend Resources</p>
                    <p className="text-sm">{currentDay.spendResources}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Min Expected Points</p>
                    <p className="text-sm font-bold">{formatNumber(currentDay.minExpectedPoints)} per member</p>
                  </div>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Discord Reminder Message</p>
                  <pre className="text-xs bg-[hsl(var(--background))] p-2 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">{currentDay.reminderMessage}</pre>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="scores" className="space-y-4 mt-4">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader><CardTitle className="text-base">Member Scores</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[hsl(var(--border))] text-left text-[hsl(var(--muted-foreground))]">
                      <th className="p-2 font-medium">Member</th>
                      <th className="p-2 font-medium">Target</th>
                      <th className="p-2 font-medium">Current</th>
                      <th className="p-2 font-medium">Progress</th>
                      <th className="p-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[hsl(var(--border))]">
                    {sortedContributors.map(c => {
                      const target = duel.memberTargets.find(t => t.memberId === c.memberId)?.target || 0;
                      const progress = target > 0 ? Math.round((c.score / target) * 100) : 0;
                      return (
                        <tr key={c.memberId} className="hover:bg-[hsl(var(--secondary))]/30">
                          <td className="p-2 font-medium">{c.member?.inGameName || c.memberId}</td>
                          <td className="p-2">{formatNumber(target)}</td>
                          <td className="p-2">{formatNumber(c.score)}</td>
                          <td className="p-2">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-[hsl(var(--muted))] rounded-full overflow-hidden max-w-[100px]">
                                <div className={cn("h-full rounded-full", progress >= 100 ? 'bg-emerald-500' : progress >= 60 ? 'bg-amber-500' : 'bg-red-500')} style={{ width: `${Math.min(progress, 100)}%` }} />
                              </div>
                              <span className="text-xs">{progress}%</span>
                            </div>
                          </td>
                          <td className="p-2">
                            <span className={cn("text-xs px-2 py-0.5 rounded-full border", progress >= 100 ? getStatusColor('Active') : progress >= 60 ? getStatusColor('At Risk') : getStatusColor('Inactive'))}>
                              {progress >= 100 ? 'On Target' : progress >= 60 ? 'Behind' : 'At Risk'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chart" className="space-y-4 mt-4">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader><CardTitle className="text-base">Day-by-Day Score</CardTitle></CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={v => formatNumber(v)} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                    <Bar dataKey="target" fill="hsl(var(--muted))" name="Target" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual" fill="#3b82f6" name="Actual" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
