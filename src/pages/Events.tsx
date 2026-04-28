import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApp } from '@/store/appStore';
import { getStatusColor } from '@/lib/utils';
import { Calendar, Clock, Users, CheckCircle, AlertCircle, ChevronRight, Plus } from 'lucide-react';
import type { AllianceEvent, AvailabilityPoll } from '@/types';

export default function Events() {
  const { state } = useApp();
  const [selectedEvent, setSelectedEvent] = useState<AllianceEvent | null>(null);
  const [selectedPoll, setSelectedPoll] = useState<AvailabilityPoll | null>(null);

  const today = new Date('2025-04-28');
  const thisWeekEvents = state.events.filter(e => {
    const d = new Date(e.date);
    const diff = (d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= -1 && diff <= 7;
  });

  const upcoming = state.events.filter(e => new Date(e.date) >= today).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Event Calendar</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Plan and track alliance events</p>
        </div>
        <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700"><Plus size={16} /> Create Event</Button>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList className="bg-[hsl(var(--secondary))]">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="thisweek">This Week</TabsTrigger>
          <TabsTrigger value="all">All Events</TabsTrigger>
          <TabsTrigger value="polls">Availability Polls</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-3 mt-4">
          {upcoming.map(event => (
            <EventCard key={event.id} event={event} onClick={() => setSelectedEvent(event)} poll={state.polls.find(p => p.eventId === event.id)} onPollClick={() => setSelectedPoll(state.polls.find(p => p.eventId === event.id) || null)} />
          ))}
          {upcoming.length === 0 && <EmptyState />}
        </TabsContent>

        <TabsContent value="thisweek" className="space-y-3 mt-4">
          {thisWeekEvents.map(event => (
            <EventCard key={event.id} event={event} onClick={() => setSelectedEvent(event)} poll={state.polls.find(p => p.eventId === event.id)} onPollClick={() => setSelectedPoll(state.polls.find(p => p.eventId === event.id) || null)} />
          ))}
          {thisWeekEvents.length === 0 && <EmptyState />}
        </TabsContent>

        <TabsContent value="all" className="space-y-3 mt-4">
          {state.events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(event => (
            <EventCard key={event.id} event={event} onClick={() => setSelectedEvent(event)} poll={state.polls.find(p => p.eventId === event.id)} onPollClick={() => setSelectedPoll(state.polls.find(p => p.eventId === event.id) || null)} />
          ))}
        </TabsContent>

        <TabsContent value="polls" className="space-y-3 mt-4">
          {state.polls.map(poll => {
            const event = state.events.find(e => e.id === poll.eventId);
            return (
              <Card key={poll.id} className="bg-[hsl(var(--card))] border-[hsl(var(--border))] cursor-pointer hover:border-blue-500/50 transition-colors" onClick={() => setSelectedPoll(poll)}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Availability Poll: {event?.title || 'Unknown Event'}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{poll.timeSlots.length} time slots · Best slot: {poll.timeSlots.find(s => s.id === poll.bestSlotId)?.time || 'TBD'}</p>
                    </div>
                    <ChevronRight size={18} className="text-[hsl(var(--muted-foreground))]" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {state.polls.length === 0 && <EmptyState />}
        </TabsContent>
      </Tabs>

      {/* Event Detail Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent className="max-w-2xl bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Calendar size={20} className="text-blue-400" />
                  {selectedEvent.title}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className={getStatusColor(selectedEvent.type)}>{selectedEvent.type}</Badge>
                  <Badge variant="outline" className={getStatusColor(selectedEvent.priority)}>{selectedEvent.priority}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Date</p>
                    <p className="font-semibold">{selectedEvent.date}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Server Time</p>
                    <p className="font-semibold">{selectedEvent.serverTime}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Assigned Officer</p>
                    <p className="font-semibold">{selectedEvent.assignedOfficer || 'Unassigned'}</p>
                  </div>
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Required Participants</p>
                    <p className="font-semibold">{selectedEvent.requiredParticipants || 'Any'}</p>
                  </div>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Description</p>
                  <p className="text-sm">{selectedEvent.description}</p>
                </div>
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Preparation Checklist</p>
                  <div className="space-y-1">
                    {selectedEvent.preparationChecklist.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle size={14} className="text-emerald-400" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
                {selectedEvent.attendanceList.length > 0 && (
                  <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Attendance</p>
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      {selectedEvent.attendanceList.map(a => {
                        const member = state.members.find(m => m.id === a.memberId);
                        return (
                          <div key={a.memberId} className="flex items-center justify-between p-1.5 rounded bg-[hsl(var(--background))]">
                            <span>{member?.inGameName || a.memberId}</span>
                            <span className={getStatusColor(a.status)}>{a.status}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">Notes</p>
                  <p className="text-sm">{selectedEvent.notes}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Poll Detail Dialog */}
      <Dialog open={!!selectedPoll} onOpenChange={() => setSelectedPoll(null)}>
        <DialogContent className="max-w-2xl bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
          {selectedPoll && (
            <>
              <DialogHeader>
                <DialogTitle>Availability Poll</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                {selectedPoll.timeSlots.map(slot => (
                  <div key={slot.id} className={cn("rounded-md p-3 border", slot.id === selectedPoll.bestSlotId ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-[hsl(var(--border))] bg-[hsl(var(--secondary))]/50')}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold flex items-center gap-2">
                        <Clock size={16} />
                        {slot.time}
                        {slot.id === selectedPoll.bestSlotId && <Badge className="bg-emerald-500 text-white">Best Slot</Badge>}
                      </p>
                      <span className="text-xs text-[hsl(var(--muted-foreground))]">{slot.responses.filter(r => r.status === 'Available' || r.status === 'Preferred' || r.status === 'Confirmed').length} available</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 text-xs">
                      {slot.responses.map(r => {
                        const member = state.members.find(m => m.id === r.memberId);
                        return (
                          <div key={r.memberId} className="flex items-center justify-between p-1.5 rounded bg-[hsl(var(--background))]">
                            <span>{member?.inGameName || r.memberId}</span>
                            <span className={cn("px-1.5 py-0.5 rounded border text-[10px]", getStatusColor(r.status))}>{r.status}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <div className="bg-[hsl(var(--secondary))]/50 rounded-md p-3 border border-[hsl(var(--border))]">
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Discord Message</p>
                  <pre className="text-xs bg-[hsl(var(--background))] p-2 rounded border border-[hsl(var(--border))] whitespace-pre-wrap">
                    {`@everyone Desert Storm availability poll is open! Please react with your preferred time:
• 18:00 UTC
• 20:00 UTC

Confirm your availability ASAP so we can build balanced teams.`}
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

function EventCard({ event, onClick, poll, onPollClick }: { event: AllianceEvent; onClick: () => void; poll?: AvailabilityPoll; onPollClick: () => void }) {
  return (
    <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:border-blue-500/50 transition-colors">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 cursor-pointer" onClick={onClick}>
            <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400 shrink-0">
              <Calendar size={20} />
            </div>
            <div>
              <p className="font-semibold">{event.title}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">{event.date} · {event.serverTime} · {event.type}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{event.assignedOfficer ? `Officer: ${event.assignedOfficer}` : 'No officer assigned'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={getStatusColor(event.priority)}>{event.priority}</Badge>
            {poll && (
              <Button variant="outline" size="sm" className="gap-1 text-xs" onClick={onPollClick}>
                <Users size={14} /> Poll
              </Button>
            )}
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClick}><ChevronRight size={16} /></Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12 text-[hsl(var(--muted-foreground))]">
      <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
      <p className="text-sm">No events found.</p>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
