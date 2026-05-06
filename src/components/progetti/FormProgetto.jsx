import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Progetto, Cartella } from '@/api/entities';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const EMPTY = {
  nome: '',
  tipo: '',
  stato: 'pianificazione',
  indirizzo: '',
  citta: '',
  provincia: '',
  costruttore: '',
  data_inizio: '',
  data_fine_prevista: '',
  unita_totali: '',
  unita_disponibili: '',
  prezzo_min: '',
  prezzo_max: '',
  descrizione: '',
  note: '',
  cartella_id: '',
};

export default function FormProgetto({ progetto, onSave, onClose }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [cartelle, setCartelle] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    Cartella.filter({ categoria: 'progetti' }, 'ordine').then(setCartelle).catch(() => setCartelle([]));
  }, []);

  useEffect(() => {
    if (progetto) {
      setForm({
        ...EMPTY,
        ...progetto,
        unita_totali: progetto.unita_totali ?? '',
        unita_disponibili: progetto.unita_disponibili ?? '',
        prezzo_min: progetto.prezzo_min ?? '',
        prezzo_max: progetto.prezzo_max ?? '',
        cartella_id: progetto.cartella_id ?? '',
      });
    } else {
      setForm(EMPTY);
    }
  }, [progetto]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErrore('');
    setSaving(true);
    try {
      const payload = {
        nome: form.nome.trim(),
        tipo: form.tipo,
        stato: form.stato || 'pianificazione',
        indirizzo: form.indirizzo.trim() || null,
        citta: form.citta.trim() || null,
        provincia: form.provincia.trim() || null,
        costruttore: form.costruttore.trim() || null,
        data_inizio: form.data_inizio || null,
        data_fine_prevista: form.data_fine_prevista || null,
        unita_totali: form.unita_totali === '' ? null : Number(form.unita_totali),
        unita_disponibili: form.unita_disponibili === '' ? null : Number(form.unita_disponibili),
        prezzo_min: form.prezzo_min === '' ? null : Number(form.prezzo_min),
        prezzo_max: form.prezzo_max === '' ? null : Number(form.prezzo_max),
        descrizione: form.descrizione.trim() || null,
        note: form.note.trim() || null,
        cartella_id: form.cartella_id || null,
        agente_assegnato: progetto?.agente_assegnato || user?.email || null,
      };
      if (progetto?.id) {
        await Progetto.update(progetto.id, payload);
      } else {
        await Progetto.create(payload);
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
          <Label className="text-xs">Tipo *</Label>
          <Select value={form.tipo} onValueChange={(v) => set('tipo', v)} required>
            <SelectTrigger><SelectValue placeholder="Seleziona" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="nuova_costruzione">Nuova Costruzione</SelectItem>
              <SelectItem value="ristrutturazione">Ristrutturazione</SelectItem>
              <SelectItem value="lottizzazione">Lottizzazione</SelectItem>
              <SelectItem value="complesso_residenziale">Complesso Residenziale</SelectItem>
              <SelectItem value="commerciale">Commerciale</SelectItem>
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
              <SelectItem value="pianificazione">Pianificazione</SelectItem>
              <SelectItem value="in_costruzione">In Costruzione</SelectItem>
              <SelectItem value="completato">Completato</SelectItem>
              <SelectItem value="venduto">Venduto</SelectItem>
              <SelectItem value="archiviato">Archiviato</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Inizio</Label>
          <Input type="date" value={form.data_inizio} onChange={(e) => set('data_inizio', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Fine prevista</Label>
          <Input type="date" value={form.data_fine_prevista} onChange={(e) => set('data_fine_prevista', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Indirizzo</Label>
          <Input value={form.indirizzo} onChange={(e) => set('indirizzo', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Città</Label>
          <Input value={form.citta} onChange={(e) => set('citta', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Provincia</Label>
          <Input value={form.provincia} onChange={(e) => set('provincia', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Costruttore</Label>
          <Input value={form.costruttore} onChange={(e) => set('costruttore', e.target.value)} />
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

      <div className="grid grid-cols-4 gap-3">
        <div>
          <Label className="text-xs">Unità totali</Label>
          <Input type="number" value={form.unita_totali} onChange={(e) => set('unita_totali', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Unità disponibili</Label>
          <Input type="number" value={form.unita_disponibili} onChange={(e) => set('unita_disponibili', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Prezzo min (€)</Label>
          <Input type="number" value={form.prezzo_min} onChange={(e) => set('prezzo_min', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Prezzo max (€)</Label>
          <Input type="number" value={form.prezzo_max} onChange={(e) => set('prezzo_max', e.target.value)} />
        </div>
      </div>

      <div>
        <Label className="text-xs">Descrizione</Label>
        <Textarea rows={3} value={form.descrizione} onChange={(e) => set('descrizione', e.target.value)} />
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
          {progetto?.id ? 'Salva modifiche' : 'Crea progetto'}
        </Button>
      </div>
    </form>
  );
}
