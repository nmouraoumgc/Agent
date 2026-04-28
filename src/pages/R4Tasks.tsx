import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/store/appStore';
import { getStatusColor } from '@/lib/utils';
import { ClipboardList, Plus, Search, GripVertical, Calendar, User, AlertTriangle } from 'lucide-react';
import type { R4Task } from '@/types';

type Column = 'To do' | 'In progress' | 'Waiting' | 'Done';

const columns: Column[] = ['To do', 'In progress', 'Waiting', 'Done'];

export default function R4Tasks() {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [officerFilter, setOfficerFilter] = useState<string>('All');

  const filtered = state.tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchesOfficer = officerFilter === 'All' || t.assignedOfficer === officerFilter;
    return matchesSearch && matchesOfficer;
  });

  const officers = Array.from(new Set(state.tasks.map(t => t.assignedOfficer).filter(Boolean)));

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">R4 Task Board</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Leadership task management</p>
        </div>
        <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700"><Plus size={16} /> Add Task</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <Input placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--card))] border-[hsl(var(--border))]" />
        </div>
        <Select value={officerFilter} onValueChange={setOfficerFilter}>
          <SelectTrigger className="w-48 bg-[hsl(var(--card))] border-[hsl(var(--border))]"><SelectValue placeholder="Officer" /></SelectTrigger>
          <SelectContent><SelectItem value="All">All Officers</SelectItem>{officers.map(o => <SelectItem key={o} value={o!}>{o}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map(col => (
          <div key={col} className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <GripVertical size={14} className="text-[hsl(var(--muted-foreground))]" />
                {col}
              </h3>
              <Badge variant="outline" className="text-[10px]">{filtered.filter(t => t.status === col).length}</Badge>
            </div>
            {filtered.filter(t => t.status === col).map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
            {filtered.filter(t => t.status === col).length === 0 && (
              <div className="text-center py-6 text-xs text-[hsl(var(--muted-foreground))] border border-dashed border-[hsl(var(--border))] rounded-md">
                No tasks
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function TaskCard({ task }: { task: R4Task }) {
  return (
    <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:border-blue-500/50 transition-colors">
      <CardContent className="p-3 space-y-2">
        <div className="flex items-start justify-between">
          <p className="text-sm font-semibold">{task.title}</p>
          <Badge variant="outline" className={getStatusColor(task.priority)}>{task.priority}</Badge>
        </div>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">{task.description}</p>
        <div className="flex flex-wrap gap-2 text-[10px] text-[hsl(var(--muted-foreground))]">
          {task.assignedOfficer && <span className="flex items-center gap-1"><User size={10} /> {task.assignedOfficer}</span>}
          {task.dueDate && <span className="flex items-center gap-1"><Calendar size={10} /> {task.dueDate}</span>}
        </div>
      </CardContent>
    </Card>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
