import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Contratto, Immobile, Cartella } from '@/api/entities';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const EMPTY = {
  numero: '',
  tipo: '',
  stato: 'bozza',
  cliente_id: '',
  immobile_id: '',
  data_stipula: '',
  data_scadenza: '',
  valore: '',
  commissione: '',
  note: '',
  cartella_id: '',
  notaio: '',
  condizioni: '',
};

export default function FormContratto({ contratto, clienti = [], onSave, onClose }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [immobili, setImmobili] = useState([]);
  const [cartelle, setCartelle] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    Immobile.list('-created_date', 500).then(setImmobili).catch(() => setImmobili([]));
    Cartella.filter({ categoria: 'contratti' }, 'ordine').then(setCartelle).catch(() => setCartelle([]));
  }, []);

  useEffect(() => {
    if (contratto) {
      setForm({
        ...EMPTY,
        ...contratto,
        valore: contratto.valore ?? '',
        commissione: contratto.commissione ?? '',
        cliente_id: contratto.cliente_id ?? '',
        immobile_id: contratto.immobile_id ?? '',
        cartella_id: contratto.cartella_id ?? '',
      });
    } else {
      setForm(EMPTY);
    }
  }, [contratto]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErrore('');
    setSaving(true);
    try {
      const payload = {
        numero: form.numero.trim() || null,
        tipo: form.tipo,
        stato: form.stato || 'bozza',
        cliente_id: form.cliente_id || null,
        immobile_id: form.immobile_id || null,
        data_stipula: form.data_stipula || null,
        data_scadenza: form.data_scadenza || null,
        valore: form.valore === '' ? null : Number(form.valore),
        commissione: form.commissione === '' ? null : Number(form.commissione),
        note: form.note.trim() || null,
        cartella_id: form.cartella_id || null,
        notaio: form.notaio.trim() || null,
        condizioni: form.condizioni.trim() || null,
        agente_assegnato: contratto?.agente_assegnato || user?.email || null,
      };
      if (contratto?.id) {
        await Contratto.update(contratto.id, payload);
      } else {
        await Contratto.create(payload);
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
          <Label className="text-xs">Numero</Label>
          <Input value={form.numero} onChange={(e) => set('numero', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Tipo *</Label>
          <Select value={form.tipo} onValueChange={(v) => set('tipo', v)} required>
            <SelectTrigger><SelectValue placeholder="Seleziona" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="proposta_acquisto">Proposta d'Acquisto</SelectItem>
              <SelectItem value="compromesso">Compromesso</SelectItem>
              <SelectItem value="rogito">Rogito</SelectItem>
              <SelectItem value="contratto_affitto">Contratto d'Affitto</SelectItem>
              <SelectItem value="mandato_vendita">Mandato di Vendita</SelectItem>
              <SelectItem value="mandato_affitto">Mandato d'Affitto</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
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
          <Label className="text-xs">Immobile</Label>
          <Select value={form.immobile_id} onValueChange={(v) => set('immobile_id', v)}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {immobili.map((i) => (
                <SelectItem key={i.id} value={i.id}>{i.titolo}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Stato</Label>
          <Select value={form.stato} onValueChange={(v) => set('stato', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="bozza">Bozza</SelectItem>
              <SelectItem value="inviato">Inviato</SelectItem>
              <SelectItem value="firmato">Firmato</SelectItem>
              <SelectItem value="scaduto">Scaduto</SelectItem>
              <SelectItem value="annullato">Annullato</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Data stipula</Label>
          <Input type="date" value={form.data_stipula} onChange={(e) => set('data_stipula', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Data scadenza</Label>
          <Input type="date" value={form.data_scadenza} onChange={(e) => set('data_scadenza', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Valore (€)</Label>
          <Input type="number" value={form.valore} onChange={(e) => set('valore', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Commissione (€)</Label>
          <Input type="number" value={form.commissione} onChange={(e) => set('commissione', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Notaio</Label>
          <Input value={form.notaio} onChange={(e) => set('notaio', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Cartella</Label>
          <Select value={form.cartella_id} onValueChange={(v) => set('cartella_id', v)}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {cartelle.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-xs">Condizioni</Label>
        <Textarea rows={2} value={form.condizioni} onChange={(e) => set('condizioni', e.target.value)} />
      </div>

      <div>
        <Label className="text-xs">Note</Label>
        <Textarea rows={2} value={form.note} onChange={(e) => set('note', e.target.value)} />
      </div>

      {errore ? <p className="text-sm text-destructive">{errore}</p> : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>Annulla</Button>
        <Button type="submit" disabled={saving} className="bg-gold hover:bg-gold/90 text-white">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {contratto?.id ? 'Salva modifiche' : 'Crea contratto'}
        </Button>
      </div>
    </form>
  );
}
