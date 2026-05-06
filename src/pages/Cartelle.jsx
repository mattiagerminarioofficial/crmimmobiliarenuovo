import { useState, useEffect } from 'react';
import { Cartella, Cliente, Immobile, Contratto, Progetto } from '@/api/entities';
import { Plus, Folder, Trash2, Edit, Users, Building2, FileText, Briefcase, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import DettaglioCartella from '@/components/cartelle/DettaglioCartella';

const COLORI = ['#C9A96E', '#3B82F6', '#10B981', '#8B5CF6', '#EF4444', '#F59E0B', '#EC4899', '#6B7280'];

const categoriaIcona = {
  clienti: Users,
  immobili: Building2,
  contratti: FileText,
  progetti: Briefcase,
  generale: Folder,
};

export default function Cartelle() {
  const [cartelle, setCartelle] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selezionata, setSelezionata] = useState(null);
  const [cartellaDettaglio, setCartellaDettaglio] = useState(null);
  const [contatorePerCartella, setContatorePerCartella] = useState({});
  const [form, setForm] = useState({ nome: '', categoria: 'clienti', colore: '#C9A96E', descrizione: '' });

  const carica = async () => {
    setLoading(true);
    const [c, clienti, immobili, contratti, progetti] = await Promise.all([
      Cartella.list('ordine', 200),
      Cliente.list('-created_date', 500),
      Immobile.list('-created_date', 500),
      Contratto.list('-created_date', 500),
      Progetto.list('-created_date', 500),
    ]);
    setCartelle(c);
    // Conta elementi per cartella
    const contatori = {};
    c.forEach(cartella => {
      const clientiInCartella = clienti.filter(x => x.cartella_id === cartella.id).length;
      const immobiliInCartella = immobili.filter(x => x.cartella_id === cartella.id).length;
      const contrattiInCartella = contratti.filter(x => x.cartella_id === cartella.id).length;
      const progettiInCartella = progetti.filter(x => x.cartella_id === cartella.id).length;
      contatori[cartella.id] = clientiInCartella + immobiliInCartella + contrattiInCartella + progettiInCartella;
    });
    setContatorePerCartella(contatori);
    setLoading(false);
  };

  useEffect(() => { carica(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const apriModifica = (c) => {
    setSelezionata(c);
    setForm({ nome: c.nome, categoria: c.categoria, colore: c.colore || '#C9A96E', descrizione: c.descrizione || '' });
    setShowForm(true);
  };

  const nuovaCartella = () => {
    setSelezionata(null);
    setForm({ nome: '', categoria: 'clienti', colore: '#C9A96E', descrizione: '' });
    setShowForm(true);
  };

  const salva = async () => {
    if (selezionata) await Cartella.update(selezionata.id, form);
    else await Cartella.create(form);
    setShowForm(false);
    carica();
  };

  const elimina = async (id) => {
    await Cartella.delete(id);
    carica();
  };

  // Raggruppa per categoria
  const grouped = cartelle.reduce((acc, c) => {
    if (!acc[c.categoria]) acc[c.categoria] = [];
    acc[c.categoria].push(c);
    return acc;
  }, {});

  const categoriaLabel = { clienti: 'Clienti', immobili: 'Immobili', contratti: 'Contratti', progetti: 'Progetti', generale: 'Generale' };

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Cartelle"
        subtitle="Organizza i tuoi dati in cartelle personalizzate"
        actions={
          <Button onClick={nuovaCartella} className="bg-gold hover:bg-gold/90 text-white shadow-gold gap-2">
            <Plus className="w-4 h-4" /> Nuova Cartella
          </Button>
        }
      />

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <div key={i} className="h-28 bg-card rounded-xl animate-pulse border border-border" />)}</div>
      ) : cartelle.length === 0 ? (
        <EmptyState icon={Folder} title="Nessuna cartella" description="Crea cartelle per organizzare clienti, immobili, contratti e progetti" action={<Button onClick={nuovaCartella} className="bg-gold hover:bg-gold/90 text-white gap-2"><Plus className="w-4 h-4" /> Crea Cartella</Button>} />
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([cat, items]) => {
            const CatIcon = categoriaIcona[cat] || Folder;
            return (
              <div key={cat}>
                <div className="flex items-center gap-2 mb-4">
                  <CatIcon className="w-4 h-4 text-muted-foreground" />
                  <h2 className="font-playfair text-lg text-foreground">{categoriaLabel[cat] || cat}</h2>
                  <span className="text-xs text-muted-foreground font-inter">({items.length})</span>
                </div>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {items.map(c => {
                    const Icon = categoriaIcona[c.categoria] || Folder;
                    const count = contatorePerCartella[c.id] || 0;
                    return (
                      <div key={c.id} className="bg-card rounded-xl border border-border shadow-card p-4 group hover:shadow-card-hover transition-all cursor-pointer" onClick={() => setCartellaDettaglio(c)}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${c.colore || '#C9A96E'}20`, border: `1px solid ${c.colore || '#C9A96E'}40` }}>
                            <Icon className="w-5 h-5" style={{ color: c.colore || '#C9A96E' }} />
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={e => { e.stopPropagation(); apriModifica(c); }} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"><Edit className="w-3.5 h-3.5" /></button>
                            <button onClick={e => { e.stopPropagation(); elimina(c.id); }} className="p-1 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                        <h3 className="font-inter font-semibold text-foreground text-sm mb-1">{c.nome}</h3>
                        {c.descrizione && <p className="text-xs text-muted-foreground font-inter line-clamp-1 mb-2">{c.descrizione}</p>}
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-muted-foreground font-inter">
                            {count} {count === 1 ? 'elemento' : 'elementi'}
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dettaglio Cartella */}
      <Dialog open={!!cartellaDettaglio} onOpenChange={v => !v && setCartellaDettaglio(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DettaglioCartella
            cartella={cartellaDettaglio}
            onClose={() => setCartellaDettaglio(null)}
            onUpdate={carica}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">{selezionata ? 'Modifica Cartella' : 'Nuova Cartella'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 font-inter py-2">
            <div>
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Nome *</Label>
              <Input className="mt-1" value={form.nome} onChange={e => set('nome', e.target.value)} placeholder="es. Clienti VIP" />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Categoria</Label>
              <Select value={form.categoria} onValueChange={v => set('categoria', v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="clienti">Clienti</SelectItem>
                  <SelectItem value="immobili">Immobili</SelectItem>
                  <SelectItem value="contratti">Contratti</SelectItem>
                  <SelectItem value="progetti">Progetti</SelectItem>
                  <SelectItem value="generale">Generale</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Colore</Label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {COLORI.map(c => (
                  <button key={c} onClick={() => set('colore', c)} className={`w-8 h-8 rounded-lg transition-all ${form.colore === c ? 'ring-2 ring-offset-2 ring-foreground scale-110' : 'hover:scale-110'}`} style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Descrizione</Label>
              <Input className="mt-1" value={form.descrizione} onChange={e => set('descrizione', e.target.value)} placeholder="Descrizione opzionale" />
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t border-border">
              <Button variant="outline" onClick={() => setShowForm(false)}>Annulla</Button>
              <Button onClick={salva} disabled={!form.nome} className="bg-gold hover:bg-gold/90 text-white">
                {selezionata ? 'Aggiorna' : 'Crea Cartella'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}