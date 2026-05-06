import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Cliente, Cartella } from '@/api/entities';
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
  cognome: '',
  email: '',
  telefono: '',
  whatsapp: '',
  tipo: '',
  stato: 'attivo',
  budget_min: '',
  budget_max: '',
  zone_interesse: '',
  note: '',
  cartella_id: '',
  fonte: '',
  priorita: 'media',
  data_primo_contatto: '',
  tags: '',
};

export default function FormCliente({ cliente, onSave, onClose }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [cartelle, setCartelle] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    Cartella.filter({ categoria: 'clienti' }, 'ordine').then(setCartelle).catch(() => setCartelle([]));
  }, []);

  useEffect(() => {
    if (cliente) {
      setForm({
        nome: cliente.nome ?? '',
        cognome: cliente.cognome ?? '',
        email: cliente.email ?? '',
        telefono: cliente.telefono ?? '',
        whatsapp: cliente.whatsapp ?? '',
        tipo: cliente.tipo ?? '',
        stato: cliente.stato ?? 'attivo',
        budget_min: cliente.budget_min ?? '',
        budget_max: cliente.budget_max ?? '',
        zone_interesse: cliente.zone_interesse ?? '',
        note: cliente.note ?? '',
        cartella_id: cliente.cartella_id ?? '',
        fonte: cliente.fonte ?? '',
        priorita: cliente.priorita ?? 'media',
        data_primo_contatto: cliente.data_primo_contatto ?? '',
        tags: Array.isArray(cliente.tags) ? cliente.tags.join(', ') : '',
      });
    } else {
      setForm(EMPTY);
    }
  }, [cliente]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErrore('');
    setSaving(true);
    try {
      const payload = {
        nome: form.nome.trim(),
        cognome: form.cognome.trim(),
        email: form.email.trim() || null,
        telefono: form.telefono.trim() || null,
        whatsapp: form.whatsapp.trim() || null,
        tipo: form.tipo || null,
        stato: form.stato || 'attivo',
        budget_min: form.budget_min === '' ? null : Number(form.budget_min),
        budget_max: form.budget_max === '' ? null : Number(form.budget_max),
        zone_interesse: form.zone_interesse.trim() || null,
        note: form.note.trim() || null,
        cartella_id: form.cartella_id || null,
        fonte: form.fonte || null,
        priorita: form.priorita || 'media',
        data_primo_contatto: form.data_primo_contatto || null,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        agente_assegnato: cliente?.agente_assegnato || user?.email || null,
      };
      if (cliente?.id) {
        await Cliente.update(cliente.id, payload);
      } else {
        await Cliente.create(payload);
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
          <Label className="text-xs">Cognome *</Label>
          <Input required value={form.cognome} onChange={(e) => set('cognome', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Email</Label>
          <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Telefono</Label>
          <Input value={form.telefono} onChange={(e) => set('telefono', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">WhatsApp</Label>
          <Input value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Data primo contatto</Label>
          <Input type="date" value={form.data_primo_contatto} onChange={(e) => set('data_primo_contatto', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Tipo</Label>
          <Select value={form.tipo} onValueChange={(v) => set('tipo', v)}>
            <SelectTrigger><SelectValue placeholder="Seleziona" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="acquirente">Acquirente</SelectItem>
              <SelectItem value="venditore">Venditore</SelectItem>
              <SelectItem value="affittuario">Affittuario</SelectItem>
              <SelectItem value="proprietario">Proprietario</SelectItem>
              <SelectItem value="investitore">Investitore</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Stato</Label>
          <Select value={form.stato} onValueChange={(v) => set('stato', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="attivo">Attivo</SelectItem>
              <SelectItem value="in_trattativa">In Trattativa</SelectItem>
              <SelectItem value="chiuso">Chiuso</SelectItem>
              <SelectItem value="archiviato">Archiviato</SelectItem>
              <SelectItem value="inattivo">Inattivo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Priorità</Label>
          <Select value={form.priorita} onValueChange={(v) => set('priorita', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="alta">Alta</SelectItem>
              <SelectItem value="media">Media</SelectItem>
              <SelectItem value="bassa">Bassa</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Budget min (€)</Label>
          <Input type="number" value={form.budget_min} onChange={(e) => set('budget_min', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Budget max (€)</Label>
          <Input type="number" value={form.budget_max} onChange={(e) => set('budget_max', e.target.value)} />
        </div>
      </div>

      <div>
        <Label className="text-xs">Zone di interesse</Label>
        <Input value={form.zone_interesse} onChange={(e) => set('zone_interesse', e.target.value)} placeholder="Es. Roma centro, Trastevere" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Fonte</Label>
          <Select value={form.fonte} onValueChange={(v) => set('fonte', v)}>
            <SelectTrigger><SelectValue placeholder="Seleziona" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="passaparola">Passaparola</SelectItem>
              <SelectItem value="portale_web">Portale web</SelectItem>
              <SelectItem value="social">Social</SelectItem>
              <SelectItem value="agenzia">Agenzia</SelectItem>
              <SelectItem value="telefono">Telefono</SelectItem>
              <SelectItem value="altro">Altro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Cartella</Label>
          <Select value={form.cartella_id} onValueChange={(v) => set('cartella_id', v)}>
            <SelectTrigger><SelectValue placeholder="Nessuna" /></SelectTrigger>
            <SelectContent>
              {cartelle.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-xs">Tag (separati da virgola)</Label>
        <Input value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="vip, follow-up" />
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
          {cliente?.id ? 'Salva modifiche' : 'Crea cliente'}
        </Button>
      </div>
    </form>
  );
}
