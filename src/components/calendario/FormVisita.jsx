import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Visita } from '@/api/entities';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const EMPTY = {
  cliente_id: '',
  immobile_id: '',
  data: '',
  ora: '',
  durata_minuti: 60,
  stato: 'programmata',
  esito: '',
  note: '',
};

export default function FormVisita({ visita, clienti = [], immobili = [], onSave, onClose }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    if (visita) {
      setForm({
        ...EMPTY,
        ...visita,
        cliente_id: visita.cliente_id ?? '',
        immobile_id: visita.immobile_id ?? '',
        durata_minuti: visita.durata_minuti ?? 60,
      });
    } else {
      setForm(EMPTY);
    }
  }, [visita]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErrore('');
    setSaving(true);
    try {
      const payload = {
        cliente_id: form.cliente_id || null,
        immobile_id: form.immobile_id || null,
        data: form.data,
        ora: form.ora.trim() || null,
        durata_minuti: form.durata_minuti === '' ? null : Number(form.durata_minuti),
        stato: form.stato || 'programmata',
        esito: form.esito || null,
        note: form.note.trim() || null,
        agente_assegnato: visita?.agente_assegnato || user?.email || null,
      };
      if (visita?.id) {
        await Visita.update(visita.id, payload);
      } else {
        await Visita.create(payload);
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
      <div>
        <Label className="text-xs">Cliente *</Label>
        <Select value={form.cliente_id} onValueChange={(v) => set('cliente_id', v)} required>
          <SelectTrigger><SelectValue placeholder="Seleziona cliente" /></SelectTrigger>
          <SelectContent>
            {clienti.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.nome} {c.cognome}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs">Immobile *</Label>
        <Select value={form.immobile_id} onValueChange={(v) => set('immobile_id', v)} required>
          <SelectTrigger><SelectValue placeholder="Seleziona immobile" /></SelectTrigger>
          <SelectContent>
            {immobili.map((i) => (
              <SelectItem key={i.id} value={i.id}>{i.titolo}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Data *</Label>
          <Input type="date" required value={form.data} onChange={(e) => set('data', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Ora</Label>
          <Input type="time" value={form.ora} onChange={(e) => set('ora', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Durata (min)</Label>
          <Input type="number" value={form.durata_minuti} onChange={(e) => set('durata_minuti', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Stato</Label>
          <Select value={form.stato} onValueChange={(v) => set('stato', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="programmata">Programmata</SelectItem>
              <SelectItem value="completata">Completata</SelectItem>
              <SelectItem value="annullata">Annullata</SelectItem>
              <SelectItem value="rinviata">Rinviata</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Esito</Label>
          <Select value={form.esito} onValueChange={(v) => set('esito', v)}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="molto_interessato">Molto interessato</SelectItem>
              <SelectItem value="interessato">Interessato</SelectItem>
              <SelectItem value="non_interessato">Non interessato</SelectItem>
              <SelectItem value="in_valutazione">In valutazione</SelectItem>
              <SelectItem value="offerta_presentata">Offerta presentata</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-xs">Note</Label>
        <Textarea rows={3} value={form.note} onChange={(e) => set('note', e.target.value)} />
      </div>

      {errore ? <p className="text-sm text-destructive">{errore}</p> : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>Annulla</Button>
        <Button type="submit" disabled={saving} className="bg-gold hover:bg-gold/90 text-white">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {visita?.id ? 'Salva modifiche' : 'Crea visita'}
        </Button>
      </div>
    </form>
  );
}
