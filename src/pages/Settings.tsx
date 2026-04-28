import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useApp } from '@/store/appStore';
import { Settings, Save, AlertTriangle } from 'lucide-react';

export default function SettingsPage() {
  const { state } = useApp();

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">Configure alliance and app preferences</p>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Settings size={18} className="text-blue-400" /> Alliance Info</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Alliance Name</label>
              <Input defaultValue={state.settings.allianceName} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Alliance Tag</label>
              <Input defaultValue={state.settings.allianceTag} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Server ID</label>
              <Input defaultValue={state.settings.serverId} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">R5 Name</label>
              <Input defaultValue={state.settings.r5Name} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Default Language</label>
              <Input defaultValue={state.settings.defaultLanguage} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Default Time Zone</label>
              <Input defaultValue={state.settings.defaultTimeZone} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Server Reset Time</label>
              <Input defaultValue={state.settings.serverResetTime} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Discord Webhook URL</label>
              <Input defaultValue={state.settings.discordWebhookUrl} placeholder="Optional" className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3"><CardTitle className="text-base">Assembly Point</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">X Coordinate</label>
              <Input type="number" defaultValue={state.settings.assemblyPointX} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Y Coordinate</label>
              <Input type="number" defaultValue={state.settings.assemblyPointY} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3"><CardTitle className="text-base">Member Score Thresholds</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Promotion</label>
              <Input type="number" defaultValue={state.settings.memberScoreThresholds.promotion} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Warning</label>
              <Input type="number" defaultValue={state.settings.memberScoreThresholds.warning} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Kick</label>
              <Input type="number" defaultValue={state.settings.memberScoreThresholds.kick} className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><AlertTriangle size={18} className="text-amber-400" /> External API (Optional)</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3 p-3 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <p>This is optional and third-party only. Never provide your Last War login credentials. The app works fully without this.</p>
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm">Enable External Lookup</label>
            <Switch defaultChecked={state.settings.enableExternalApi} />
          </div>
          <div>
            <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">API Base URL</label>
            <Input defaultValue={state.settings.apiBaseUrl} placeholder="https://api.example.com" className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
          </div>
          <div>
            <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">API Key</label>
            <Input type="password" defaultValue={state.settings.apiKey} placeholder="Your API key" className="bg-[hsl(var(--secondary))] border-[hsl(var(--border))]" />
          </div>
          <Button variant="outline" size="sm">Test Connection</Button>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button className="gap-2 bg-blue-600 hover:bg-blue-700"><Save size={16} /> Save Settings</Button>
      </div>
    </div>
  );
}
