import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useApp } from '@/store/appStore';
import { Megaphone, Copy, MessageSquare, Globe, Languages } from 'lucide-react';

const messageTypes = [
  'Daily briefing', 'Desert Storm availability', 'Desert Storm final teams', 'Desert Storm reminder',
  'Alliance Duel instructions', 'Enemy Buster warning', 'Shield reminder', 'Base relocation reminder',
  'Recruitment post', 'Victory announcement', 'Warning message', 'Kick warning', 'NAP reminder',
  'Diplomatic message', 'R4 internal note', 'New member welcome', 'Promotion announcement',
  'Demotion announcement', 'Inactivity warning'
];

const tones = ['Short and direct', 'Friendly', 'Strict', 'Motivational', 'Diplomatic', 'Formal', 'High-energy', 'Calm and serious'];
const languages = ['English', 'Portuguese', 'Spanish', 'French', 'German', 'Italian', 'Turkish', 'Arabic', 'Russian', 'Indonesian'];
const formats = ['In-game short', 'Discord long', 'Officer-only'];

export default function Announcements() {
  const { state } = useApp();
  const [messageType, setMessageType] = useState('Daily briefing');
  const [tone, setTone] = useState('Friendly');
  const [length, setLength] = useState('Medium');
  const [audience, setAudience] = useState('@everyone');
  const [language, setLanguage] = useState('English');
  const [outputFormat, setOutputFormat] = useState('Discord long');
  const [event, setEvent] = useState('');
  const [keyFacts, setKeyFacts] = useState('');
  const [deadline, setDeadline] = useState('');
  const [cta, setCta] = useState('');
  const [generated, setGenerated] = useState('');

  function generateMessage() {
    const msgs: Record<string, string> = {
      'Daily briefing': `[${state.settings.allianceTag}] Daily Briefing\n\nGood day alliance!\n\nToday's focus: ${keyFacts || 'Stay active and contribute.'}\n\n${deadline ? `Deadline: ${deadline}\n` : ''}${cta || 'Let\'s keep pushing together!'}`,
      'Desert Storm availability': `@everyone Desert Storm Availability Poll\n\nPlease react with your preferred time:\n• 18:00 UTC\n• 20:00 UTC\n\nConfirm ASAP so we can build balanced teams.`,
      'Desert Storm final teams': `@everyone Desert Storm Final Teams\n\nTeam A: Nuno, Phoenixts, Sasattack, NightFalcon, ShadowFox\nTeam B: Bangle96, PlayerOne, QueenBee, TitanX, StormRider\nReserves: IronWolf, GhostBlade\n\nBe online 15 minutes early.`,
      'Alliance Duel instructions': `@everyone Alliance Duel - ${keyFacts || 'Research Day'}\n\n${keyFacts || 'Use research speedups and upgrade tech today.'}\n\nSave: ${event || 'Construction speedups, training resources'}\nSpend: ${event || 'Research speedups, tech cores'}\n\nTarget: ${cta || '8,000+ points per member'}`,
      'Enemy Buster warning': `@everyone ENEMY BUSTER ALERT\n\nEnemy Buster event is active.\n\nIf you are NOT participating, ACTIVATE YOUR SHIELD NOW.\n\nRally leaders have assigned targets. Follow R4 instructions.`,
      'Shield reminder': `@everyone Shield Reminder\n\nIf you're not joining war, please activate your shield.\n\nPing any R4 if you need help.`,
      'Base relocation reminder': `@everyone Base Relocation Order\n\nAssembly point: X:${state.settings.assemblyPointX}, Y:${state.settings.assemblyPointY}\n\nUse your FREE teleport to move close.\n\nDeadline: ${deadline || 'Before next war event'}`,
      'Warning message': `@everyone Warning\n\n${keyFacts || 'Some members have been found violating alliance rules.'}\n\nThis is a formal warning. Further violations may result in removal.`,
      'Kick warning': `@everyone Final Notice\n\n${keyFacts || 'Repeated inactivity and rule violations have been noted.'}\n\nYou have ${deadline || '7 days'} to improve or you will be removed from the alliance.`,
      'New member welcome': `Welcome to ${state.settings.allianceName} [${state.settings.allianceTag}]!\n\nWe're glad to have you. Please:\n1. Join our Discord\n2. Read alliance rules\n3. Set shield reminders\n4. Ask any R4 if you need help`,
      'Victory announcement': `@everyone VICTORY!\n\nWe won! Great work everyone!\n\n${keyFacts || 'Top performers will be recognized shortly.'}\n\n${cta || 'Keep up the momentum!'}`,
    };
    setGenerated(msgs[messageType] || `[${state.settings.allianceTag}] ${messageType}\n\n${keyFacts}\n\n${deadline ? `Deadline: ${deadline}\n` : ''}${cta}`);
  }

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Announcement Generator</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">Create alliance messages and announcements</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader className="pb-3"><CardTitle className="text-base">Message Settings</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Message Type</label>
                  <Select value={messageType} onValueChange={setMessageType}>
                    <SelectTrigger className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]"><SelectValue /></SelectTrigger>
                    <SelectContent>{messageTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Tone</label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]"><SelectValue /></SelectTrigger>
                    <SelectContent>{tones.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Length</label>
                  <Select value={length} onValueChange={setLength}>
                    <SelectTrigger className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Short">Short</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Long">Long</SelectItem></SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Output Format</label>
                  <Select value={outputFormat} onValueChange={setOutputFormat}>
                    <SelectTrigger className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]"><SelectValue /></SelectTrigger>
                    <SelectContent>{formats.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Language</label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]"><SelectValue /></SelectTrigger>
                    <SelectContent>{languages.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Audience</label>
                  <Input value={audience} onChange={e => setAudience(e.target.value)} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
                </div>
              </div>
              <div>
                <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Key Facts / Instructions</label>
                <Textarea value={keyFacts} onChange={e => setKeyFacts(e.target.value)} placeholder="Enter key facts or instructions..." className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))] min-h-[80px]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Deadline</label>
                  <Input value={deadline} onChange={e => setDeadline(e.target.value)} placeholder="e.g. Friday 18:00" className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
                </div>
                <div>
                  <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Call to Action</label>
                  <Input value={cta} onChange={e => setCta(e.target.value)} placeholder="e.g. Confirm now!" className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
                </div>
              </div>
              <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={generateMessage}>
                <Megaphone size={16} className="mr-2" /> Generate Message
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3">
          <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2"><MessageSquare size={16} /> Generated Message</span>
                <Button variant="outline" size="sm" className="gap-1" onClick={() => navigator.clipboard.writeText(generated)}><Copy size={14} /> Copy</Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-sm bg-[hsl(var(--background))] p-3 rounded border border-[hsl(var(--border))] whitespace-pre-wrap min-h-[200px]">
                {generated || 'Click "Generate Message" to create your announcement.'}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
