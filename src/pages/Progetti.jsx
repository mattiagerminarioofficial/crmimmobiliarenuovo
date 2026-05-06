import { useState, useEffect } from 'react';
import { Progetto } from '@/api/entities';
import { Plus, Search, Briefcase, MapPin, Building2, Trash2, Edit, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import FormProgetto from '@/components/progetti/FormProgetto';

export default function Progetti() {
  const [progetti, setProgetti] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtroStato, setFiltroStato] = useState('tutti');
  const [showForm, setShowForm] = useState(false);
  const [selezionato, setSelezionato] = useState(null);

  const carica = async () => {
    setLoading(true);
    const data = await Progetto.list('-created_date', 200);
    setProgetti(data);
    setLoading(false);
  };

  useEffect(() => { carica(); }, []);

  const filtrati = progetti.filter(p => {
    const matchSearch = !search || p.nome?.toLowerCase().includes(search.toLowerCase()) || p.citta?.toLowerCase().includes(search.toLowerCase()) || p.costruttore?.toLowerCase().includes(search.toLowerCase());
    const matchStato = filtroStato === 'tutti' || p.stato === filtroStato;
    return matchSearch && matchStato;
  });

  const tipoLabel = { nuova_costruzione: 'Nuova Costruzione', ristrutturazione: 'Ristrutturazione', lottizzazione: 'Lottizzazione', complesso_residenziale: 'Complesso Residenziale', commerciale: 'Commerciale' };

  const progressoPercent = (p) => {
    if (!p.unita_totali || p.unita_totali === 0) return 0;
    const vendute = p.unita_totali - (p.unita_disponibili || 0);
    return Math.round((vendute / p.unita_totali) * 100);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Progetti & Cantieri"
        subtitle={`${progetti.length} progetti in gestione`}
        actions={
          <Button onClick={() => { setSelezionato(null); setShowForm(true); }} className="bg-gold hover:bg-gold/90 text-white shadow-gold gap-2">
            <Plus className="w-4 h-4" /> Nuovo Progetto
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Cerca per nome, città, costruttore..." className="pl-9 font-inter" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filtroStato} onValueChange={setFiltroStato}>
          <SelectTrigger className="w-44 font-inter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tutti">Tutti gli stati</SelectItem>
            <SelectItem value="pianificazione">Pianificazione</SelectItem>
            <SelectItem value="in_costruzione">In Costruzione</SelectItem>
            <SelectItem value="completato">Completato</SelectItem>
            <SelectItem value="venduto">Venduto</SelectItem>
            <SelectItem value="archiviato">Archiviato</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-5">{[...Array(4)].map((_, i) => <div key={i} className="h-52 bg-card rounded-xl animate-pulse border border-border" />)}</div>
      ) : filtrati.length === 0 ? (
        <EmptyState icon={Briefcase} title="Nessun progetto trovato" description="Aggiungi un progetto edilizio o cantiere per iniziare a gestire le nuove costruzioni" action={<Button onClick={() => setShowForm(true)} className="bg-gold hover:bg-gold/90 text-white gap-2"><Plus className="w-4 h-4" /> Aggiungi Progetto</Button>} />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtrati.map(p => {
            const progresso = progressoPercent(p);
            return (
              <div key={p.id} className="bg-card rounded-xl border border-border shadow-card hover:shadow-card-hover transition-all group">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs bg-gold-light text-gold px-2 py-0.5 rounded font-inter font-medium">{tipoLabel[p.tipo] || p.tipo}</span>
                        <StatusBadge status={p.stato} />
                      </div>
                      <h3 className="font-playfair text-lg font-semibold text-foreground">{p.nome}</h3>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                      <button onClick={() => { setSelezionato(p); setShowForm(true); }} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground"><Edit className="w-3.5 h-3.5" /></button>
                      <button onClick={async () => { await Progetto.delete(p.id); carica(); }} className="p-1.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  {(p.indirizzo || p.citta) && (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground font-inter mb-3">
                      <MapPin className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                      {[p.indirizzo, p.citta, p.provincia].filter(Boolean).join(', ')}
                    </div>
                  )}
                  {p.costruttore && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-inter mb-3">
                      <Building2 className="w-3.5 h-3.5 text-gold" /> {p.costruttore}
                    </div>
                  )}
                  {/* Unità */}
                  {p.unita_totali && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs font-inter text-muted-foreground mb-1.5">
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {p.unita_disponibili || 0} disponibili / {p.unita_totali} totali</span>
                        <span className="text-gold font-medium">{progresso}% venduto</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-gold rounded-full transition-all" style={{ width: `${progresso}%` }} />
                      </div>
                    </div>
                  )}
                  {(p.prezzo_min || p.prezzo_max) && (
                    <div className="text-sm font-inter text-muted-foreground">
                      da €{p.prezzo_min?.toLocaleString('it-IT') || '—'} a €{p.prezzo_max?.toLocaleString('it-IT') || '—'}
                    </div>
                  )}
                  {p.data_fine_prevista && (
                    <div className="text-xs text-muted-foreground font-inter mt-2">Consegna prevista: {p.data_fine_prevista}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">{selezionato ? 'Modifica Progetto' : 'Nuovo Progetto'}</DialogTitle>
          </DialogHeader>
          <FormProgetto progetto={selezionato} onSave={() => { setShowForm(false); carica(); }} onClose={() => setShowForm(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}