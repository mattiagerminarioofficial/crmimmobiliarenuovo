import { useState, useEffect } from 'react';
import { Settings, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/shared/PageHeader';
import { useAuth } from '@/lib/AuthContext';

export default function Impostazioni() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ full_name: '', email: '' });
  const [saving, setSaving] = useState(false);
  const [salvato, setSalvato] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.user_metadata?.full_name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const utente = user
    ? {
        full_name: user.user_metadata?.full_name,
        email: user.email,
      }
    : null;

  const salva = async () => {
    setSaving(true);
    const { error } = await updateProfile({ full_name: form.full_name });
    setSaving(false);
    if (!error) {
      setSalvato(true);
      setTimeout(() => setSalvato(false), 2000);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader title="Impostazioni" subtitle="Gestisci il tuo profilo e le preferenze del CRM" />

      <Tabs defaultValue="profilo" className="w-full max-w-2xl">
        <TabsList className="mb-6 bg-muted">
          <TabsTrigger value="profilo" className="font-inter"><User className="w-3.5 h-3.5 mr-1.5" /> Profilo</TabsTrigger>
          <TabsTrigger value="sistema" className="font-inter"><Settings className="w-3.5 h-3.5 mr-1.5" /> Sistema</TabsTrigger>
        </TabsList>

        <TabsContent value="profilo">
          <div className="bg-card rounded-xl border border-border shadow-card p-6 space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-border">
              <div className="w-16 h-16 rounded-full bg-gold-light flex items-center justify-center text-gold font-playfair text-2xl font-semibold">
                {utente?.full_name?.[0] || utente?.email?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <p className="font-playfair text-xl text-foreground">{utente?.full_name || 'Agente'}</p>
                <p className="text-sm text-muted-foreground font-inter">{utente?.email}</p>
                <span className="text-xs bg-gold-light text-gold px-2 py-0.5 rounded font-inter">Agente</span>
              </div>
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Nome Completo</Label>
              <Input className="mt-1 font-inter" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email</Label>
              <Input className="mt-1 font-inter" value={form.email} disabled />
              <p className="text-xs text-muted-foreground mt-1 font-inter">L'email non può essere modificata</p>
            </div>
            <Button onClick={salva} disabled={saving} className="bg-gold hover:bg-gold/90 text-white">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {salvato ? '✓ Salvato!' : 'Salva Modifiche'}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="sistema">
          <div className="bg-card rounded-xl border border-border shadow-card p-6">
            <h3 className="font-playfair text-lg mb-4">Informazioni CRM</h3>
            <div className="space-y-3 text-sm font-inter text-muted-foreground">
              <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                <span>Versione</span>
                <span className="text-foreground font-medium">ImmoCRM v1.0</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                <span>Lingua</span>
                <span className="text-foreground font-medium">Italiano</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                <span>Valuta</span>
                <span className="text-foreground font-medium">Euro (€)</span>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}