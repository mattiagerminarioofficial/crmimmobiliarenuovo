import { useState, useEffect } from 'react';
import { Immobile } from '@/api/entities';
import { Plus, Search, Building2, MapPin, Euro, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import FormImmobile from '@/components/immobili/FormImmobile';
import DettaglioImmobile from '@/components/immobili/DettaglioImmobile';

export default function Immobili() {
  const [immobili, setImmobili] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('tutti');
  const [filtroStato, setFiltroStato] = useState('tutti');
  const [showForm, setShowForm] = useState(false);
  const [showDettaglio, setShowDettaglio] = useState(false);
  const [selezionato, setSelezionato] = useState(null);

  const carica = async () => {
    setLoading(true);
    const data = await Immobile.list('-created_date', 200);
    setImmobili(data);
    setLoading(false);
  };

  useEffect(() => { carica(); }, []);

  const filtrati = immobili.filter(i => {
    const matchSearch = !search || i.titolo?.toLowerCase().includes(search.toLowerCase()) || i.citta?.toLowerCase().includes(search.toLowerCase()) || i.indirizzo?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filtroCategoria === 'tutti' || i.categoria === filtroCategoria;
    const matchStato = filtroStato === 'tutti' || i.stato === filtroStato;
    return matchSearch && matchCat && matchStato;
  });

  const categoriaLabel = { vendita: 'Vendita', affitto: 'Affitto', nuova_costruzione: 'Nuova Costruzione' };
  const tipoLabel = { appartamento: 'App.', villa: 'Villa', ufficio: 'Ufficio', negozio: 'Negozio', garage: 'Garage', terreno: 'Terreno', magazzino: 'Magazzino', rustico: 'Rustico', altro: 'Altro' };

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Immobili"
        subtitle={`${immobili.length} immobili nel portafoglio`}
        actions={
          <Button onClick={() => { setSelezionato(null); setShowForm(true); }} className="bg-gold hover:bg-gold/90 text-white shadow-gold gap-2">
            <Plus className="w-4 h-4" /> Nuovo Immobile
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Cerca per titolo, città, indirizzo..." className="pl-9 font-inter" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
          <SelectTrigger className="w-44 font-inter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tutti">Tutte le categorie</SelectItem>
            <SelectItem value="vendita">Vendita</SelectItem>
            <SelectItem value="affitto">Affitto</SelectItem>
            <SelectItem value="nuova_costruzione">Nuova Costruzione</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filtroStato} onValueChange={setFiltroStato}>
          <SelectTrigger className="w-40 font-inter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tutti">Tutti gli stati</SelectItem>
            <SelectItem value="disponibile">Disponibile</SelectItem>
            <SelectItem value="in_trattativa">In Trattativa</SelectItem>
            <SelectItem value="venduto">Venduto</SelectItem>
            <SelectItem value="affittato">Affittato</SelectItem>
            <SelectItem value="archiviato">Archiviato</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-44 bg-card rounded-xl animate-pulse border border-border" />)}</div>
      ) : filtrati.length === 0 ? (
        <EmptyState icon={Building2} title="Nessun immobile trovato" description="Inserisci il tuo primo immobile per iniziare a gestire il portafoglio" action={<Button onClick={() => setShowForm(true)} className="bg-gold hover:bg-gold/90 text-white gap-2"><Plus className="w-4 h-4" /> Aggiungi Immobile</Button>} />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrati.map(i => (
            <div key={i.id} onClick={() => { setSelezionato(i); setShowDettaglio(true); }} className="bg-card rounded-xl border border-border shadow-card hover:shadow-card-hover transition-all group cursor-pointer overflow-hidden">
              {i.foto_urls?.length > 0 && (
                <div className="w-full h-36 overflow-hidden">
                  <img src={i.foto_urls[0]} alt={i.titolo} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium bg-gold-light text-gold px-2 py-0.5 rounded font-inter">{categoriaLabel[i.categoria] || i.categoria}</span>
                      {i.tipo && <span className="text-xs text-muted-foreground font-inter">{tipoLabel[i.tipo] || i.tipo}</span>}
                    </div>
                    <h3 className="font-playfair text-base font-semibold text-foreground leading-tight">{i.titolo}</h3>
                  </div>
                  <StatusBadge status={i.stato} className="flex-shrink-0 ml-2" />
                </div>
                {(i.indirizzo || i.citta) && (
                  <div className="flex items-center gap-1.5 text-muted-foreground text-xs font-inter mb-3">
                    <MapPin className="w-3 h-3 text-gold flex-shrink-0" />
                    {[i.indirizzo, i.citta, i.provincia].filter(Boolean).join(', ')}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Euro className="w-4 h-4 text-gold" />
                    <span className="font-playfair text-lg font-semibold text-foreground">
                      {i.prezzo ? i.prezzo.toLocaleString('it-IT') : '—'}
                    </span>
                    {i.categoria === 'affitto' && <span className="text-xs text-muted-foreground font-inter">/mese</span>}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground font-inter">
                    {i.superficie_mq && <span>{i.superficie_mq} m²</span>}
                    {i.locali && <span>{i.locali} loc.</span>}
                  </div>
                </div>
              </div>
              <div className="px-5 pb-4 pt-0 flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity border-t border-border/50 pt-3">
                <button onClick={(e) => { e.stopPropagation(); setSelezionato(i); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground">
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button onClick={async (e) => { e.stopPropagation(); await Immobile.delete(i.id); carica(); }} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">{selezionato ? 'Modifica Immobile' : 'Nuovo Immobile'}</DialogTitle>
          </DialogHeader>
          <FormImmobile immobile={selezionato} onSave={() => { setShowForm(false); carica(); }} onClose={() => setShowForm(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={showDettaglio} onOpenChange={setShowDettaglio}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">Dettaglio immobile</DialogTitle>
          </DialogHeader>
          {selezionato && (
            <DettaglioImmobile
              immobile={selezionato}
              showOpenPageLink
              onEdit={() => { setShowDettaglio(false); setShowForm(true); }}
              onClose={() => setShowDettaglio(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}