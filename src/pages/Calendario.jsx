import { useState, useEffect } from 'react';
import { Visita, Cliente, Immobile } from '@/api/entities';
import { Plus, Calendar, Clock, User, Building2, CheckCircle, XCircle, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import FormVisita from '@/components/calendario/FormVisita';
import { format, parseISO, isToday, isTomorrow, isPast } from 'date-fns';
import { it } from 'date-fns/locale';

export default function Calendario() {
  const [visite, setVisite] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [immobili, setImmobili] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selezionata, setSelezionata] = useState(null);
  const [filtro, setFiltro] = useState('tutte');

  const carica = async () => {
    setLoading(true);
    const [v, c, i] = await Promise.all([
      Visita.list('-data', 200),
      Cliente.list('-created_date', 500),
      Immobile.list('-created_date', 500),
    ]);
    setVisite(v);
    setClienti(c);
    setImmobili(i);
    setLoading(false);
  };

  useEffect(() => { carica(); }, []);

  const getCliente = (id) => clienti.find(c => c.id === id);
  const getImmobile = (id) => immobili.find(i => i.id === id);

  const filtrateVisite = visite.filter(v => {
    if (filtro === 'oggi') return v.data === new Date().toISOString().split('T')[0];
    if (filtro === 'programmate') return v.stato === 'programmata';
    if (filtro === 'completate') return v.stato === 'completata';
    return true;
  });

  const aggiornaStato = async (visita, stato) => {
    await Visita.update(visita.id, { stato });
    carica();
  };

  const getLabelData = (data) => {
    if (!data) return '';
    const d = parseISO(data);
    if (isToday(d)) return 'Oggi';
    if (isTomorrow(d)) return 'Domani';
    return format(d, 'EEEE d MMMM', { locale: it });
  };

  // Raggruppa per data
  const grouped = filtrateVisite.reduce((acc, v) => {
    const key = v.data || 'Senza data';
    if (!acc[key]) acc[key] = [];
    acc[key].push(v);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Calendario & Visite"
        subtitle="Gestisci tutte le visite e gli appuntamenti"
        actions={
          <Button onClick={() => { setSelezionata(null); setShowForm(true); }} className="bg-gold hover:bg-gold/90 text-white shadow-gold gap-2">
            <Plus className="w-4 h-4" /> Nuova Visita
          </Button>
        }
      />

      {/* Filtri */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1 -mx-1 px-1">
        {[
          { key: 'tutte', label: 'Tutte' },
          { key: 'oggi', label: 'Oggi' },
          { key: 'programmate', label: 'Programmate' },
          { key: 'completate', label: 'Completate' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFiltro(f.key)}
            className={`px-4 py-2 rounded-lg text-sm font-inter font-medium transition-all ${filtro === f.key ? 'bg-gold text-white shadow-gold' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}
          >
            {f.label}
          </button>
        ))}
        <div className="ml-auto text-sm text-muted-foreground font-inter self-center">
          {filtrateVisite.length} visite
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-card rounded-xl animate-pulse border border-border" />)}</div>
      ) : filtrateVisite.length === 0 ? (
        <EmptyState icon={Calendar} title="Nessuna visita trovata" description="Programma la tua prima visita per iniziare a tracciare gli appuntamenti" action={<Button onClick={() => setShowForm(true)} className="bg-gold hover:bg-gold/90 text-white gap-2"><Plus className="w-4 h-4" /> Programma Visita</Button>} />
      ) : (
        <div className="space-y-6">
          {sortedDates.map(data => (
            <div key={data}>
              <div className="flex items-center gap-3 mb-3">
                <div className="text-sm font-semibold font-inter text-foreground capitalize">{getLabelData(data)}</div>
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground font-inter">{grouped[data].length} visite</span>
              </div>
              <div className="space-y-2">
                {grouped[data].map(v => {
                  const cliente = getCliente(v.cliente_id);
                  const immobile = getImmobile(v.immobile_id);
                  const isPassata = v.data && isPast(parseISO(v.data)) && !isToday(parseISO(v.data));
                  return (
                    <div key={v.id} className={`bg-card rounded-xl border shadow-card p-4 flex items-start gap-4 group transition-all hover:shadow-card-hover ${isPassata && v.stato === 'programmata' ? 'border-amber-200 bg-amber-50/30' : 'border-border'}`}>
                      <div className="w-10 h-10 rounded-lg bg-gold-light flex items-center justify-center flex-shrink-0">
                        <Clock className="w-5 h-5 text-gold" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          {v.ora && <span className="font-semibold font-inter text-sm text-foreground">{v.ora}</span>}
                          <StatusBadge status={v.stato} />
                          {v.esito && <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded font-inter">{v.esito?.replace(/_/g, ' ')}</span>}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-inter text-muted-foreground">
                          {cliente && <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-gold" />{cliente.nome} {cliente.cognome}</span>}
                          {immobile && <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-gold" />{immobile.titolo}</span>}
                        </div>
                        {v.note && <p className="text-xs text-muted-foreground font-inter mt-1">{v.note}</p>}
                      </div>
                      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        {v.stato === 'programmata' && (
                          <>
                            <button onClick={() => aggiornaStato(v, 'completata')} className="p-1.5 rounded-lg hover:bg-green-50 text-muted-foreground hover:text-green-600" title="Segna completata">
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => aggiornaStato(v, 'annullata')} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500" title="Annulla">
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button onClick={() => { setSelezionata(v); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={async () => { await Visita.delete(v.id); carica(); }} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">{selezionata ? 'Modifica Visita' : 'Nuova Visita'}</DialogTitle>
          </DialogHeader>
          <FormVisita visita={selezionata} clienti={clienti} immobili={immobili} onSave={() => { setShowForm(false); carica(); }} onClose={() => setShowForm(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}