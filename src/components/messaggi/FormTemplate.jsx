import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { TemplatMessaggio } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { DESTINATARIO_OPTIONS, TONO_OPTIONS } from '@/data/libreriaTemplate';

const EMPTY = {
  nome: '',
  canale: '',
  categoria: '',
  destinatario: '',
  tono: '',
  oggetto: '',
  corpo: '',
  attivo: true,
};

export default function FormTemplate({ template, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    if (template) {
      setForm({ ...EMPTY, ...template });
    } else {
      setForm(EMPTY);
    }
  }, [template]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErrore('');
    setSaving(true);
    try {
      const payload = {
        nome: form.nome.trim(),
        canale: form.canale,
        categoria: form.categoria || null,
        destinatario: form.destinatario || null,
        tono: form.tono || null,
        oggetto: form.oggetto.trim() || null,
        corpo: form.corpo,
        attivo: form.attivo,
      };
      if (template?.id) {
        await TemplatMessaggio.update(template.id, payload);
      } else {
        await TemplatMessaggio.create(payload);
      }
      onSave?.();
    } catch (err) {
      setErrore(err.message || 'Errore di salvataggio');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 font-inter">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Nome *</Label>
          <Input required value={form.nome} onChange={(e) => set('nome', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Canale *</Label>
          <Select value={form.canale} onValueChange={(v) => set('canale', v)} required>
            <SelectTrigger><SelectValue placeholder="Seleziona" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="whatsapp">WhatsApp</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-xs">Categoria</Label>
        <Select value={form.categoria} onValueChange={(v) => set('categoria', v)}>
          <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="primo_contatto">Primo Contatto</SelectItem>
            <SelectItem value="follow_up">Follow-up</SelectItem>
            <SelectItem value="conferma_visita">Conferma Visita</SelectItem>
            <SelectItem value="promemoria_visita">Promemoria Visita</SelectItem>
            <SelectItem value="proposta">Proposta</SelectItem>
            <SelectItem value="ringraziamento">Ringraziamento</SelectItem>
            <SelectItem value="scadenza_contratto">Scadenza Contratto</SelectItem>
            <SelectItem value="auguri">Auguri</SelectItem>
            <SelectItem value="altro">Altro</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Destinatario</Label>
          <Select value={form.destinatario} onValueChange={(v) => set('destinatario', v)}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {DESTINATARIO_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Tono</Label>
          <Select value={form.tono} onValueChange={(v) => set('tono', v)}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {TONO_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {form.canale === 'email' ? (
        <div>
          <Label className="text-xs">Oggetto</Label>
          <Input value={form.oggetto} onChange={(e) => set('oggetto', e.target.value)} />
        </div>
      ) : null}

      <div>
        <Label className="text-xs">Corpo *</Label>
        <Textarea
          required
          rows={6}
          value={form.corpo}
          onChange={(e) => set('corpo', e.target.value)}
          placeholder="Ciao {{nome}}, ti ringrazio per l'interesse mostrato verso {{immobile}}..."
        />
        <p className="text-xs text-muted-foreground mt-1">
          Variabili disponibili: <code>{'{{nome}}'}</code>, <code>{'{{cognome}}'}</code>, <code>{'{{email}}'}</code>, <code>{'{{telefono}}'}</code>, <code>{'{{immobile}}'}</code>, <code>{'{{data}}'}</code>
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Switch checked={form.attivo} onCheckedChange={(v) => set('attivo', v)} />
        <span className="text-sm">Template attivo</span>
      </div>

      {errore ? <p className="text-sm text-destructive">{errore}</p> : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>Annulla</Button>
        <Button type="submit" disabled={saving} className="bg-gold hover:bg-gold/90 text-white">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {template?.id ? 'Salva modifiche' : 'Crea template'}
        </Button>
      </div>
    </form>
  );
}
