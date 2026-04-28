import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useApp } from '@/store/appStore';
import { formatNumber, getReliabilityColor, getStatusColor } from '@/lib/utils';
import { FileText, Download, TrendingUp, TrendingDown, Users, AlertTriangle, UserPlus, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

export default function Reports() {
  const { state } = useApp();
  const report = state.reports[0];

  const memberScores = state.members.map(m => ({
    name: m.inGameName,
    reliability: m.reliabilityScore,
    power: m.power / 1_000_000,
    attendance: m.attendanceScore,
  }));

  const statusData = [
    { name: 'Active', value: state.members.filter(m => m.status === 'Active').length, color: '#10b981' },
    { name: 'At Risk', value: state.members.filter(m => m.status === 'At Risk').length, color: '#f59e0b' },
    { name: 'Inactive', value: state.members.filter(m => m.status === 'Inactive').length, color: '#ef4444' },
    { name: 'New', value: state.members.filter(m => m.status === 'New').length, color: '#3b82f6' },
  ];

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Weekly and event reports</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2"><Download size={16} /> Export PDF</Button>
      </div>

      <Tabs defaultValue="weekly">
        <TabsList className="bg-[hsl(var(--secondary))]">
          <TabsTrigger value="weekly">Weekly Report</TabsTrigger>
          <TabsTrigger value="members">Member Stats</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
        </TabsList>

        <TabsContent value="weekly" className="space-y-4 mt-4">
          {report && (
            <>
              <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText size={18} className="text-blue-400" />
                    Weekly Alliance Report - Week of {report.weekStart}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Alliance Health Score</p>
                      <p className="text-2xl font-bold text-blue-400">{report.allianceHealthScore}%</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Open Incidents</p>
                      <p className="text-2xl font-bold text-red-400">{report.openIncidents}</p>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">No-Shows</p>
                      <p className="text-2xl font-bold text-amber-400">{report.noShows.length}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2 flex items-center gap-1"><TrendingUp size={14} className="text-emerald-400" /> Top Contributors</p>
                      <div className="space-y-1">
                        {report.topContributors.map((c, i) => {
                          const member = state.members.find(m => m.id === c.memberId);
                          return (
                            <div key={i} className="flex items-center justify-between p-1.5 rounded bg-[hsl(var(--background))]">
                              <span className="text-sm">{i + 1}. {member?.inGameName || c.memberId}</span>
                              <span className="text-sm font-semibold text-emerald-400">{formatNumber(c.score)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2 flex items-center gap-1"><TrendingDown size={14} className="text-red-400" /> Weak Contributors</p>
                      <div className="space-y-1">
                        {report.weakContributors.map((c, i) => {
                          const member = state.members.find(m => m.id === c.memberId);
                          return (
                            <div key={i} className="flex items-center justify-between p-1.5 rounded bg-[hsl(var(--background))]">
                              <span className="text-sm">{i + 1}. {member?.inGameName || c.memberId}</span>
                              <span className="text-sm font-semibold text-red-400">{formatNumber(c.score)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Recommended Actions</p>
                    <div className="space-y-1">
                      {report.recommendedActions.map((action, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm p-1.5 rounded bg-[hsl(var(--background))]">
                          <CheckCircle size={14} className="text-blue-400 shrink-0" />
                          {action}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Recruitment Progress</p>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="bg-[hsl(var(--background))] rounded p-2">
                        <p className="text-lg font-bold">{report.recruitmentProgress.identified}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Identified</p>
                      </div>
                      <div className="bg-[hsl(var(--background))] rounded p-2">
                        <p className="text-lg font-bold">{report.recruitmentProgress.contacted}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Contacted</p>
                      </div>
                      <div className="bg-[hsl(var(--background))] rounded p-2">
                        <p className="text-lg font-bold">{report.recruitmentProgress.invited}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Invited</p>
                      </div>
                      <div className="bg-[hsl(var(--background))] rounded p-2">
                        <p className="text-lg font-bold">{report.recruitmentProgress.joined}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Joined</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
          {!report && <p className="text-center py-12 text-[hsl(var(--muted-foreground))]">No reports generated yet.</p>}
        </TabsContent>

        <TabsContent value="members" className="space-y-4 mt-4">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader className="pb-3"><CardTitle className="text-base">Promotion Candidates</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[hsl(var(--border))] text-left text-[hsl(var(--muted-foreground))]">
                      <th className="p-2 font-medium">Member</th>
                      <th className="p-2 font-medium">Reliability</th>
                      <th className="p-2 font-medium">Power</th>
                      <th className="p-2 font-medium">Score</th>
                      <th className="p-2 font-medium">Recommendation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[hsl(var(--border))]">
                    {state.members
                      .filter(m => m.reliabilityScore >= 85 && m.rank !== 'R4' && m.rank !== 'R5')
                      .sort((a, b) => b.reliabilityScore - a.reliabilityScore)
                      .map(m => (
                        <tr key={m.id} className="hover:bg-[hsl(var(--secondary))]/30">
                          <td className="p-2 font-medium">{m.inGameName}</td>
                          <td className={cn("p-2 font-semibold", getReliabilityColor(m.reliabilityScore))}>{m.reliabilityScore}%</td>
                          <td className="p-2">{formatNumber(m.power)}</td>
                          <td className="p-2">{formatNumber(m.duelAverageScore)}</td>
                          <td className="p-2"><Badge variant="outline" className={getStatusColor('Promotion candidate')}>Promote candidate</Badge></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader className="pb-3"><CardTitle className="text-base">Kick Candidates</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[hsl(var(--border))] text-left text-[hsl(var(--muted-foreground))]">
                      <th className="p-2 font-medium">Member</th>
                      <th className="p-2 font-medium">Reliability</th>
                      <th className="p-2 font-medium">Warnings</th>
                      <th className="p-2 font-medium">Status</th>
                      <th className="p-2 font-medium">Recommendation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[hsl(var(--border))]">
                    {state.members
                      .filter(m => m.reliabilityScore < 60 || m.warningCount >= 3 || m.status === 'Inactive')
                      .sort((a, b) => a.reliabilityScore - b.reliabilityScore)
                      .map(m => (
                        <tr key={m.id} className="hover:bg-[hsl(var(--secondary))]/30">
                          <td className="p-2 font-medium">{m.inGameName}</td>
                          <td className={cn("p-2 font-semibold", getReliabilityColor(m.reliabilityScore))}>{m.reliabilityScore}%</td>
                          <td className="p-2">{m.warningCount}</td>
                          <td className="p-2"><span className={cn("text-xs px-2 py-0.5 rounded-full border", getStatusColor(m.status))}>{m.status}</span></td>
                          <td className="p-2"><Badge variant="outline" className={getStatusColor('High')}>Kick candidate</Badge></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
              <CardHeader className="pb-3"><CardTitle className="text-base">Member Status Distribution</CardTitle></CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-3 justify-center mt-2">
                  {statusData.map(d => (
                    <div key={d.name} className="flex items-center gap-1 text-xs">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                      {d.name}: {d.value}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
              <CardHeader className="pb-3"><CardTitle className="text-base">Power vs Reliability</CardTitle></CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={memberScores}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-30} textAnchor="end" height={60} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                      <Bar dataKey="reliability" fill="#3b82f6" name="Reliability %" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
