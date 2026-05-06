import { useState, useEffect } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { Immobile, Cliente, Cartella, Progetto } from '@/api/entities';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const EMPTY = {
  titolo: '',
  tipo: '',
  categoria: '',
  stato: 'disponibile',
  indirizzo: '',
  citta: '',
  provincia: '',
  cap: '',
  prezzo: '',
  superficie_mq: '',
  locali: '',
  bagni: '',
  piano: '',
  anno_costruzione: '',
  classe_energetica: '',
  caratteristiche: '',
  descrizione: '',
  note_interne: '',
  foto_urls: [],
  proprietario_id: '',
  cartella_id: '',
  progetto_id: '',
  commissione_perc: '',
  spese_condominiali: '',
};

const BUCKET = 'immobili-foto';

export default function FormImmobile({ immobile, onSave, onClose }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [clienti, setClienti] = useState([]);
  const [cartelle, setCartelle] = useState([]);
  const [progetti, setProgetti] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    Cliente.list('-created_date', 500).then(setClienti).catch(() => setClienti([]));
    Cartella.filter({ categoria: 'immobili' }, 'ordine').then(setCartelle).catch(() => setCartelle([]));
    Progetto.list('-created_date', 200).then(setProgetti).catch(() => setProgetti([]));
  }, []);

  useEffect(() => {
    if (immobile) {
      setForm({
        ...EMPTY,
        ...immobile,
        prezzo: immobile.prezzo ?? '',
        superficie_mq: immobile.superficie_mq ?? '',
        locali: immobile.locali ?? '',
        bagni: immobile.bagni ?? '',
        anno_costruzione: immobile.anno_costruzione ?? '',
        commissione_perc: immobile.commissione_perc ?? '',
        spese_condominiali: immobile.spese_condominiali ?? '',
        caratteristiche: Array.isArray(immobile.caratteristiche) ? immobile.caratteristiche.join(', ') : '',
        foto_urls: immobile.foto_urls || [],
        proprietario_id: immobile.proprietario_id ?? '',
        cartella_id: immobile.cartella_id ?? '',
        progetto_id: immobile.progetto_id ?? '',
      });
    } else {
      setForm(EMPTY);
    }
  }, [immobile]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setErrore('');
    try {
      const uploaded = [];
      for (const file of files) {
        const ext = file.name.split('.').pop();
        const path = `${user?.id || 'anon'}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error } = await supabase.storage.from(BUCKET).upload(path, file);
        if (error) throw error;
        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      set('foto_urls', [...form.foto_urls, ...uploaded]);
    } catch (err) {
      setErrore(err.message || 'Errore upload');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeFoto = (url) => {
    set('foto_urls', form.foto_urls.filter((u) => u !== url));
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrore('');
    setSaving(true);
    try {
      const payload = {
        titolo: form.titolo.trim(),
        tipo: form.tipo,
        categoria: form.categoria,
        stato: form.stato || 'disponibile',
        indirizzo: form.indirizzo.trim() || null,
        citta: form.citta.trim() || null,
        provincia: form.provincia.trim() || null,
        cap: (form.cap || '').trim() || null,
        prezzo: form.prezzo === '' ? null : Number(form.prezzo),
        superficie_mq: form.superficie_mq === '' ? null : Number(form.superficie_mq),
        locali: form.locali === '' ? null : Number(form.locali),
        bagni: form.bagni === '' ? null : Number(form.bagni),
        piano: (form.piano || '').trim() || null,
        anno_costruzione: form.anno_costruzione === '' ? null : parseInt(form.anno_costruzione, 10),
        classe_energetica: form.classe_energetica || null,
        caratteristiche: form.caratteristiche
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        descrizione: (form.descrizione || '').trim() || null,
        note_interne: (form.note_interne || '').trim() || null,
        foto_urls: form.foto_urls,
        proprietario_id: form.proprietario_id || null,
        cartella_id: form.cartella_id || null,
        progetto_id: form.progetto_id || null,
        commissione_perc: form.commissione_perc === '' ? null : Number(form.commissione_perc),
        spese_condominiali: form.spese_condominiali === '' ? null : Number(form.spese_condominiali),
        agente_assegnato: immobile?.agente_assegnato || user?.email || null,
      };
      if (immobile?.id) {
        await Immobile.update(immobile.id, payload);
      } else {
        await Immobile.create(payload);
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
        <Label className="text-xs">Titolo *</Label>
        <Input required value={form.titolo} onChange={(e) => set('titolo', e.target.value)} />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Tipo *</Label>
          <Select value={form.tipo} onValueChange={(v) => set('tipo', v)} required>
            <SelectTrigger><SelectValue placeholder="Seleziona" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="appartamento">Appartamento</SelectItem>
              <SelectItem value="villa">Villa</SelectItem>
              <SelectItem value="ufficio">Ufficio</SelectItem>
              <SelectItem value="negozio">Negozio</SelectItem>
              <SelectItem value="garage">Garage</SelectItem>
              <SelectItem value="terreno">Terreno</SelectItem>
              <SelectItem value="magazzino">Magazzino</SelectItem>
              <SelectItem value="rustico">Rustico</SelectItem>
              <SelectItem value="altro">Altro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Categoria *</Label>
          <Select value={form.categoria} onValueChange={(v) => set('categoria', v)} required>
            <SelectTrigger><SelectValue placeholder="Seleziona" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="vendita">Vendita</SelectItem>
              <SelectItem value="affitto">Affitto</SelectItem>
              <SelectItem value="nuova_costruzione">Nuova Costruzione</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Stato</Label>
          <Select value={form.stato} onValueChange={(v) => set('stato', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="disponibile">Disponibile</SelectItem>
              <SelectItem value="in_trattativa">In Trattativa</SelectItem>
              <SelectItem value="venduto">Venduto</SelectItem>
              <SelectItem value="affittato">Affittato</SelectItem>
              <SelectItem value="ritirato">Ritirato</SelectItem>
              <SelectItem value="archiviato">Archiviato</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Indirizzo</Label>
          <Input value={form.indirizzo} onChange={(e) => set('indirizzo', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Città</Label>
          <Input value={form.citta} onChange={(e) => set('citta', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Provincia</Label>
          <Input value={form.provincia} onChange={(e) => set('provincia', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">CAP</Label>
          <Input value={form.cap} onChange={(e) => set('cap', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Piano</Label>
          <Input value={form.piano} onChange={(e) => set('piano', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Prezzo (€)</Label>
          <Input type="number" value={form.prezzo} onChange={(e) => set('prezzo', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Superficie m²</Label>
          <Input type="number" value={form.superficie_mq} onChange={(e) => set('superficie_mq', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Spese condominiali</Label>
          <Input type="number" value={form.spese_condominiali} onChange={(e) => set('spese_condominiali', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div>
          <Label className="text-xs">Locali</Label>
          <Input type="number" value={form.locali} onChange={(e) => set('locali', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Bagni</Label>
          <Input type="number" value={form.bagni} onChange={(e) => set('bagni', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Anno costr.</Label>
          <Input type="number" value={form.anno_costruzione} onChange={(e) => set('anno_costruzione', e.target.value)} />
        </div>
        <div>
          <Label className="text-xs">Classe en.</Label>
          <Select value={form.classe_energetica} onValueChange={(v) => set('classe_energetica', v)}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {['A4', 'A3', 'A2', 'A1', 'B', 'C', 'D', 'E', 'F', 'G'].map((v) => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-xs">Caratteristiche (separate da virgola)</Label>
        <Input value={form.caratteristiche} onChange={(e) => set('caratteristiche', e.target.value)} placeholder="Aria condizionata, Box auto" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Proprietario</Label>
          <Select value={form.proprietario_id} onValueChange={(v) => set('proprietario_id', v)}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {clienti.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.nome} {c.cognome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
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
        <div>
          <Label className="text-xs">Progetto</Label>
          <Select value={form.progetto_id} onValueChange={(v) => set('progetto_id', v)}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {progetti.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-xs">Commissione (%)</Label>
        <Input type="number" step="0.01" value={form.commissione_perc} onChange={(e) => set('commissione_perc', e.target.value)} />
      </div>

      <div>
        <Label className="text-xs">Descrizione</Label>
        <Textarea rows={3} value={form.descrizione} onChange={(e) => set('descrizione', e.target.value)} />
      </div>

      <div>
        <Label className="text-xs">Note interne</Label>
        <Textarea rows={2} value={form.note_interne} onChange={(e) => set('note_interne', e.target.value)} />
      </div>

      <div>
        <Label className="text-xs">Foto</Label>
        <div className="flex flex-wrap gap-2 mt-1">
          {form.foto_urls.map((url) => (
            <div key={url} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeFoto(url)}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <label className="w-20 h-20 rounded-lg border border-dashed border-border flex items-center justify-center cursor-pointer hover:bg-muted/40">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            ) : (
              <Upload className="w-4 h-4 text-muted-foreground" />
            )}
            <input type="file" accept="image/*" multiple onChange={onUpload} className="hidden" />
          </label>
        </div>
      </div>

      {errore ? <p className="text-sm text-destructive">{errore}</p> : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>Annulla</Button>
        <Button type="submit" disabled={saving} className="bg-gold hover:bg-gold/90 text-white">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {immobile?.id ? 'Salva modifiche' : 'Crea immobile'}
        </Button>
      </div>
    </form>
  );
}
