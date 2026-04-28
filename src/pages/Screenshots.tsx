import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useApp } from '@/store/appStore';
import { Camera, Upload, Eye, CheckCircle, AlertTriangle, ImageIcon } from 'lucide-react';

const screenshotTypes = [
  'Alliance member list',
  'Alliance Duel ranking',
  'Desert Storm registration',
  'Battle report',
  'Incident proof',
  'Map coordinates',
  'Power ranking'
];

export default function Screenshots() {
  const { state } = useApp();
  const [uploadType, setUploadType] = useState('Alliance member list');
  const [extracted, setExtracted] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState(false);

  function simulateOCR() {
    const mock: Record<string, string> = {
      'Player 1': 'Nuno - 485M',
      'Player 2': 'Phoenixts - 392M',
      'Player 3': 'Bangle96 - 356M',
      'Player 4': 'Sasattack - 378M',
      'Player 5': 'PlayerOne - 298M',
    };
    setExtracted(mock);
    setConfirmed(false);
  }

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Screenshot Import / OCR</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">Upload screenshots and extract data manually</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="pb-3"><CardTitle className="text-base">Upload Screenshot</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="border-2 border-dashed border-[hsl(var(--border))] rounded-lg p-8 text-center hover:border-blue-500/50 transition-colors cursor-pointer">
              <Camera size={32} className="mx-auto mb-2 text-[hsl(var(--muted-foreground))]" />
              <p className="text-sm font-medium">Drag & drop or click to upload</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">PNG, JPG up to 10MB</p>
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Screenshot Type</label>
              <select value={uploadType} onChange={e => setUploadType(e.target.value)} className="w-full bg-[hsl(var(--secondary))] border border-[hsl(var(--border))] rounded-md px-3 py-2 text-sm">
                {screenshotTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={simulateOCR}>
              <Upload size={16} className="mr-2" /> Simulate OCR Extraction
            </Button>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">In production, upload a real image. The system will attempt OCR extraction for confirmation.</p>
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="pb-3"><CardTitle className="text-base">Extracted Data</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {Object.keys(extracted).length === 0 ? (
              <div className="text-center py-8 text-[hsl(var(--muted-foreground))]">
                <ImageIcon size={24} className="mx-auto mb-2" />
                <p className="text-sm">No data extracted yet.</p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {Object.entries(extracted).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between p-2 rounded bg-[hsl(var(--secondary))]/50 border border-[hsl(var(--border))]">
                      <span className="text-sm">{key}</span>
                      <Input value={value} className="w-48 bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm" />
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="confirm" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="rounded border-[hsl(var(--border))]" />
                  <label htmlFor="confirm" className="text-sm">I have reviewed and confirmed the extracted data</label>
                </div>
                <Button className="w-full" disabled={!confirmed} variant={confirmed ? 'default' : 'outline'}>
                  <CheckCircle size={16} className="mr-2" /> Save to Database
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="pb-3"><CardTitle className="text-base">Important Notice</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-start gap-3 p-3 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <div className="text-sm space-y-1">
              <p className="font-medium">Manual confirmation required</p>
              <p>Always verify extracted data before saving. This module does not access the game directly. All data comes from screenshots uploaded by you.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
