import { useState, useEffect } from 'react';
import { Cliente } from '@/api/entities';
import { Plus, Search, Filter, User, Mail, Phone, ChevronRight, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import FormCliente from '@/components/clienti/FormCliente';
import DettaglioCliente from '@/components/clienti/DettaglioCliente';

export default function Clienti() {
  const [clienti, setClienti] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtroStato, setFiltroStato] = useState('tutti');
  const [filtroTipo, setFiltroTipo] = useState('tutti');
  const [showForm, setShowForm] = useState(false);
  const [clienteSelezionato, setClienteSelezionato] = useState(null);
  const [showDettaglio, setShowDettaglio] = useState(false);

  const carica = async () => {
    setLoading(true);
    const data = await Cliente.list('-created_date', 200);
    setClienti(data);
    setLoading(false);
  };

  useEffect(() => { carica(); }, []);

  const clientiFiltrati = clienti.filter(c => {
    const matchSearch = !search || 
      `${c.nome} ${c.cognome}`.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.telefono?.includes(search);
    const matchStato = filtroStato === 'tutti' || c.stato === filtroStato;
    const matchTipo = filtroTipo === 'tutti' || c.tipo === filtroTipo;
    return matchSearch && matchStato && matchTipo;
  });

  const apriDettaglio = (c) => { setClienteSelezionato(c); setShowDettaglio(true); };

  const elimina = async (id) => {
    await Cliente.delete(id);
    carica();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Clienti"
        subtitle={`${clienti.length} clienti nel portafoglio`}
        actions={
          <Button onClick={() => { setClienteSelezionato(null); setShowForm(true); }} className="bg-gold hover:bg-gold/90 text-white shadow-gold gap-2">
            <Plus className="w-4 h-4" /> Nuovo Cliente
          </Button>
        }
      />

      {/* Filtri */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Cerca per nome, email, telefono..." className="pl-9 font-inter" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filtroStato} onValueChange={setFiltroStato}>
          <SelectTrigger className="w-40 font-inter">
            <Filter className="w-3 h-3 mr-2" /><SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tutti">Tutti gli stati</SelectItem>
            <SelectItem value="attivo">Attivo</SelectItem>
            <SelectItem value="in_trattativa">In Trattativa</SelectItem>
            <SelectItem value="chiuso">Chiuso</SelectItem>
            <SelectItem value="inattivo">Inattivo</SelectItem>
            <SelectItem value="archiviato">Archiviato</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filtroTipo} onValueChange={setFiltroTipo}>
          <SelectTrigger className="w-40 font-inter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tutti">Tutti i tipi</SelectItem>
            <SelectItem value="acquirente">Acquirente</SelectItem>
            <SelectItem value="venditore">Venditore</SelectItem>
            <SelectItem value="affittuario">Affittuario</SelectItem>
            <SelectItem value="proprietario">Proprietario</SelectItem>
            <SelectItem value="investitore">Investitore</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-card rounded-xl animate-pulse border border-border" />)}</div>
      ) : clientiFiltrati.length === 0 ? (
        <EmptyState
          icon={User}
          title="Nessun cliente trovato"
          description="Aggiungi il tuo primo cliente per iniziare a gestire il tuo portafoglio"
          action={<Button onClick={() => setShowForm(true)} className="bg-gold hover:bg-gold/90 text-white gap-2"><Plus className="w-4 h-4" /> Aggiungi Cliente</Button>}
        />
      ) : (
        <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
          {clientiFiltrati.map((c, i) => (
            <div key={c.id} className={`flex items-center gap-4 px-5 py-4 hover:bg-muted/30 cursor-pointer group transition-all ${i !== 0 ? 'border-t border-border' : ''}`}>
              <div onClick={() => apriDettaglio(c)} className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gold-light flex items-center justify-center text-gold font-semibold font-playfair text-sm flex-shrink-0">
                  {c.nome?.[0]}{c.cognome?.[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium font-inter text-foreground text-sm">{c.nome} {c.cognome}</p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {c.email && <span className="text-xs text-muted-foreground hidden sm:flex items-center gap-1"><Mail className="w-3 h-3" />{c.email}</span>}
                    {c.telefono && <span className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />{c.telefono}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {c.tipo && <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded font-inter capitalize hidden sm:inline">{c.tipo}</span>}
                  <StatusBadge status={c.stato} />
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button onClick={() => { setClienteSelezionato(c); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground">
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => elimina(c.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">{clienteSelezionato ? 'Modifica Cliente' : 'Nuovo Cliente'}</DialogTitle>
          </DialogHeader>
          <FormCliente cliente={clienteSelezionato} onSave={() => { setShowForm(false); carica(); }} onClose={() => setShowForm(false)} />
        </DialogContent>
      </Dialog>

      {/* Dettaglio Dialog */}
      <Dialog open={showDettaglio} onOpenChange={setShowDettaglio}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DettaglioCliente cliente={clienteSelezionato} onEdit={() => { setShowDettaglio(false); setShowForm(true); }} onClose={() => setShowDettaglio(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}