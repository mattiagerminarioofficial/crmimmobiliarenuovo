import { useState, useEffect } from 'react';
import { Contratto, Cliente } from '@/api/entities';
import { Plus, Search, FileText, Trash2, Edit, Euro, Calendar, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import FormContratto from '@/components/contratti/FormContratto';
import { differenceInDays, parseISO } from 'date-fns';

export default function Contratti() {
  const [contratti, setContratti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('tutti');
  const [filtroStato, setFiltroStato] = useState('tutti');
  const [showForm, setShowForm] = useState(false);
  const [selezionato, setSelezionato] = useState(null);

  const carica = async () => {
    setLoading(true);
    const [c, cl] = await Promise.all([
      Contratto.list('-created_date', 200),
      Cliente.list('-created_date', 500),
    ]);
    setContratti(c);
    setClienti(cl);
    setLoading(false);
  };

  useEffect(() => { carica(); }, []);

  const getCliente = (id) => clienti.find(c => c.id === id);

  const tipoLabel = {
    proposta_acquisto: 'Proposta d\'Acquisto',
    compromesso: 'Compromesso',
    rogito: 'Rogito',
    contratto_affitto: 'Contratto d\'Affitto',
    mandato_vendita: 'Mandato di Vendita',
    mandato_affitto: 'Mandato d\'Affitto',
  };

  const filtrati = contratti.filter(c => {
    const cliente = getCliente(c.cliente_id);
    const matchSearch = !search || 
      c.numero?.toLowerCase().includes(search.toLowerCase()) ||
      `${cliente?.nome} ${cliente?.cognome}`.toLowerCase().includes(search.toLowerCase());
    const matchTipo = filtroTipo === 'tutti' || c.tipo === filtroTipo;
    const matchStato = filtroStato === 'tutti' || c.stato === filtroStato;
    return matchSearch && matchTipo && matchStato;
  });

  const giorniScadenza = (data) => {
    if (!data) return null;
    return differenceInDays(parseISO(data), new Date());
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Contratti"
        subtitle={`${contratti.length} contratti totali`}
        actions={
          <Button onClick={() => { setSelezionato(null); setShowForm(true); }} className="bg-gold hover:bg-gold/90 text-white shadow-gold gap-2">
            <Plus className="w-4 h-4" /> Nuovo Contratto
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Cerca per numero, cliente..." className="pl-9 font-inter" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filtroTipo} onValueChange={setFiltroTipo}>
          <SelectTrigger className="w-48 font-inter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tutti">Tutti i tipi</SelectItem>
            <SelectItem value="proposta_acquisto">Proposta d'Acquisto</SelectItem>
            <SelectItem value="compromesso">Compromesso</SelectItem>
            <SelectItem value="rogito">Rogito</SelectItem>
            <SelectItem value="contratto_affitto">Contratto d'Affitto</SelectItem>
            <SelectItem value="mandato_vendita">Mandato di Vendita</SelectItem>
            <SelectItem value="mandato_affitto">Mandato d'Affitto</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filtroStato} onValueChange={setFiltroStato}>
          <SelectTrigger className="w-40 font-inter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tutti">Tutti gli stati</SelectItem>
            <SelectItem value="bozza">Bozza</SelectItem>
            <SelectItem value="inviato">Inviato</SelectItem>
            <SelectItem value="firmato">Firmato</SelectItem>
            <SelectItem value="scaduto">Scaduto</SelectItem>
            <SelectItem value="annullato">Annullato</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-card rounded-xl animate-pulse border border-border" />)}</div>
      ) : filtrati.length === 0 ? (
        <EmptyState icon={FileText} title="Nessun contratto trovato" description="Crea il tuo primo contratto per tracciare le pratiche" action={<Button onClick={() => setShowForm(true)} className="bg-gold hover:bg-gold/90 text-white gap-2"><Plus className="w-4 h-4" /> Aggiungi Contratto</Button>} />
      ) : (
        <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
          {filtrati.map((c, i) => {
            const cliente = getCliente(c.cliente_id);
            const gg = giorniScadenza(c.data_scadenza);
            const scadePresto = gg !== null && gg >= 0 && gg <= 30;
            const scaduto = gg !== null && gg < 0;
            return (
              <div key={c.id} className={`flex items-center gap-4 px-5 py-4 hover:bg-muted/30 group transition-all ${i !== 0 ? 'border-t border-border' : ''}`}>
                <div className="w-10 h-10 rounded-lg bg-gold-light flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-gold" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium font-inter text-foreground">{tipoLabel[c.tipo] || c.tipo}</span>
                    {c.numero && <span className="text-xs text-muted-foreground font-inter">#{c.numero}</span>}
                    <StatusBadge status={c.stato} />
                    {scadePresto && <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-inter"><AlertTriangle className="w-3 h-3" /> Scade in {gg}gg</span>}
                    {scaduto && <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200 font-inter">Scaduto</span>}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground font-inter">
                    {cliente && <span>{cliente.nome} {cliente.cognome}</span>}
                    {c.valore && <span className="flex items-center gap-1"><Euro className="w-3 h-3" />{c.valore.toLocaleString('it-IT')} €</span>}
                    {c.data_stipula && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{c.data_stipula}</span>}
                    {c.data_scadenza && <span>Scadenza: {c.data_scadenza}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <button onClick={() => { setSelezionato(c); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={async () => { await Contratto.delete(c.id); carica(); }} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">{selezionato ? 'Modifica Contratto' : 'Nuovo Contratto'}</DialogTitle>
          </DialogHeader>
          <FormContratto contratto={selezionato} clienti={clienti} onSave={() => { setShowForm(false); carica(); }} onClose={() => setShowForm(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}