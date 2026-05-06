import { useState, useEffect } from 'react';
import { Cliente, Immobile, Contratto, Visita, Attivita } from '@/api/entities';
import { useNavigate } from 'react-router-dom';
import { Users, Building2, FileText, Calendar, Clock, AlertCircle, Plus, ArrowRight } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ clienti: 0, immobili: 0, contratti: 0, visite: 0 });
  const [ultimiClienti, setUltimiClienti] = useState([]);
  const [visiteOggi, setVisiteOggi] = useState([]);
  const [attivitaPendenti, setAttivitaPendenti] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [clienti, immobili, contratti, visite, attivita] = await Promise.all([
        Cliente.list('-created_date', 100),
        Immobile.list('-created_date', 100),
        Contratto.list('-created_date', 100),
        Visita.list('-data', 50),
        Attivita.filter({ stato: 'da_fare' }, '-data_scadenza', 10),
      ]);
      const oggi = new Date().toISOString().split('T')[0];
      setStats({
        clienti: clienti.length,
        immobili: immobili.filter(i => i.stato === 'disponibile').length,
        contratti: contratti.filter(c => c.stato === 'firmato').length,
        visite: visite.filter(v => v.data === oggi).length,
      });
      setUltimiClienti(clienti.slice(0, 5));
      setVisiteOggi(visite.filter(v => v.data === oggi).slice(0, 5));
      setAttivitaPendenti(attivita.slice(0, 5));
      setLoading(false);
    }
    loadData();
  }, []);

  const oggi = format(new Date(), "EEEE d MMMM yyyy", { locale: it });

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Dashboard"
        subtitle={`Buongiorno — ${oggi}`}
        actions={
          <Button onClick={() => navigate('/clienti')} className="bg-gold hover:bg-gold/90 text-white shadow-gold gap-2">
            <Plus className="w-4 h-4" /> Nuovo Cliente
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Clienti Attivi" value={loading ? '—' : stats.clienti} icon={Users} color="gold" onClick={() => navigate('/clienti')} />
        <StatCard label="Immobili Disponibili" value={loading ? '—' : stats.immobili} icon={Building2} color="blue" onClick={() => navigate('/immobili')} />
        <StatCard label="Contratti Firmati" value={loading ? '—' : stats.contratti} icon={FileText} color="green" onClick={() => navigate('/contratti')} />
        <StatCard label="Visite Oggi" value={loading ? '—' : stats.visite} icon={Calendar} color="purple" onClick={() => navigate('/calendario')} />
      </div>

      {/* Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Ultimi Clienti */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border shadow-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-playfair text-xl text-foreground">Ultimi Clienti</h2>
            <button onClick={() => navigate('/clienti')} className="text-xs text-gold hover:underline flex items-center gap-1 font-inter">
              Vedi tutti <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {loading ? (
            <div className="space-y-3">{[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />
            ))}</div>
          ) : ultimiClienti.length === 0 ? (
            <p className="text-muted-foreground text-sm font-inter text-center py-8">Nessun cliente ancora</p>
          ) : (
            <div className="space-y-2">
              {ultimiClienti.map(c => (
                <div key={c.id} onClick={() => navigate('/clienti')} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 cursor-pointer group transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gold-light flex items-center justify-center text-gold text-sm font-semibold font-playfair">
                      {c.nome?.[0]}{c.cognome?.[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium font-inter text-foreground">{c.nome} {c.cognome}</p>
                      <p className="text-xs text-muted-foreground font-inter">{c.email || c.telefono}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={c.stato} />
                    <ArrowRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Colonna Destra */}
        <div className="space-y-6">
          {/* Visite Oggi */}
          <div className="bg-card rounded-xl border border-border shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-playfair text-lg text-foreground">Visite Oggi</h2>
              <Calendar className="w-4 h-4 text-gold" />
            </div>
            {loading ? (
              <div className="space-y-2">{[...Array(2)].map((_, i) => <div key={i} className="h-10 bg-muted rounded animate-pulse" />)}</div>
            ) : visiteOggi.length === 0 ? (
              <p className="text-muted-foreground text-xs font-inter text-center py-4">Nessuna visita programmata oggi</p>
            ) : (
              <div className="space-y-2">
                {visiteOggi.map(v => (
                  <div key={v.id} className="flex items-center gap-3 p-2.5 bg-muted/40 rounded-lg">
                    <Clock className="w-4 h-4 text-gold flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium font-inter">{v.ora || 'Orario da definire'}</p>
                      <StatusBadge status={v.stato} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attività Pendenti */}
          <div className="bg-card rounded-xl border border-border shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-playfair text-lg text-foreground">Da Fare</h2>
              <AlertCircle className="w-4 h-4 text-amber-500" />
            </div>
            {loading ? (
              <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-10 bg-muted rounded animate-pulse" />)}</div>
            ) : attivitaPendenti.length === 0 ? (
              <p className="text-muted-foreground text-xs font-inter text-center py-4">Nessuna attività pendente</p>
            ) : (
              <div className="space-y-2">
                {attivitaPendenti.map(a => (
                  <div key={a.id} className="flex items-center gap-3 p-2.5 bg-muted/40 rounded-lg">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${a.priorita === 'alta' ? 'bg-red-500' : a.priorita === 'media' ? 'bg-amber-500' : 'bg-green-500'}`} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium font-inter truncate">{a.titolo}</p>
                      {a.data_scadenza && <p className="text-xs text-muted-foreground font-inter">{a.data_scadenza}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}