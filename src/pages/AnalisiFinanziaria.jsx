import { useState, useEffect } from 'react';
import { Contratto, Cliente, Immobile } from '@/api/entities';
import { TrendingUp, TrendingDown, Euro, FileText, Users, Target, Award, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';

const COLORS = ['#C9A96E', '#10B981', '#EF4444', '#6366F1', '#F59E0B', '#3B82F6'];

function KpiCard({ icon: Icon, label, value, sub, trend, color = 'gold' }) {
  const colorMap = {
    gold: 'bg-gold-light text-gold',
    green: 'bg-emerald-100 text-emerald-600',
    red: 'bg-red-100 text-red-500',
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
    amber: 'bg-amber-100 text-amber-600',
  };
  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-card">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <span className={`flex items-center gap-1 text-xs font-inter font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-2xl font-playfair font-semibold text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground font-inter mt-0.5">{label}</p>
      {sub && <p className="text-xs text-muted-foreground font-inter mt-1 border-t border-border pt-1">{sub}</p>}
    </div>
  );
}

export default function AnalisiFinanziaria() {
  const [contratti, setContratti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [immobili, setImmobili] = useState([]);
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState('12');

  useEffect(() => {
    Promise.all([
      Contratto.list('-created_date', 500),
      Cliente.list('-created_date', 500),
      Immobile.list('-created_date', 500),
    ]).then(([c, cl, imm]) => {
      setContratti(c);
      setClienti(cl);
      setImmobili(imm);
      setLoading(false);
    });
  }, []);

  const mesiN = parseInt(periodo);
  const now = new Date();
  const startRange = subMonths(now, mesiN - 1);

  // Contratti nel periodo
  const contrattoPeriodo = contratti.filter(c => {
    const d = c.data_stipula || c.created_date;
    if (!d) return false;
    try { return parseISO(d) >= startOfMonth(startRange); } catch { return false; }
  });

  // KPI
  const firmati = contratti.filter(c => c.stato === 'firmato');
  const annullati = contratti.filter(c => c.stato === 'annullato');
  const scaduti = contratti.filter(c => c.stato === 'scaduto');
  const inCorso = contratti.filter(c => ['bozza', 'inviato'].includes(c.stato));

  const fatturatoTotale = firmati.reduce((s, c) => s + (c.commissione || 0), 0);
  const valoreTotale = firmati.reduce((s, c) => s + (c.valore || 0), 0);
  const commissioneMedia = firmati.length > 0 ? fatturatoTotale / firmati.length : 0;
  const tassoConversione = contratti.length > 0 ? Math.round((firmati.length / contratti.length) * 100) : 0;

  // Dati mensili
  const mesiData = Array.from({ length: mesiN }, (_, i) => {
    const mese = subMonths(now, mesiN - 1 - i);
    const start = startOfMonth(mese);
    const end = endOfMonth(mese);
    const label = format(mese, 'MMM yy', { locale: it });
    const cFirmati = contratti.filter(c => {
      const d = c.data_stipula || c.created_date;
      if (!d) return false;
      try { const p = parseISO(d); return isWithinInterval(p, { start, end }) && c.stato === 'firmato'; } catch { return false; }
    });
    const cAnnullati = contratti.filter(c => {
      const d = c.data_stipula || c.created_date;
      if (!d) return false;
      try { const p = parseISO(d); return isWithinInterval(p, { start, end }) && c.stato === 'annullato'; } catch { return false; }
    });
    return {
      name: label,
      firmati: cFirmati.length,
      annullati: cAnnullati.length,
      commissioni: Math.round(cFirmati.reduce((s, c) => s + (c.commissione || 0), 0)),
      valore: Math.round(cFirmati.reduce((s, c) => s + (c.valore || 0), 0)),
    };
  });

  // Distribuzione per tipo contratto
  const tipoMap = {};
  firmati.forEach(c => {
    tipoMap[c.tipo] = (tipoMap[c.tipo] || 0) + 1;
  });
  const tipoData = Object.entries(tipoMap).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    value,
  }));

  // Clienti per tipo
  const clientiTipoMap = {};
  clienti.forEach(c => { clientiTipoMap[c.tipo] = (clientiTipoMap[c.tipo] || 0) + 1; });
  const clientiTipoData = Object.entries(clientiTipoMap).map(([name, value]) => ({ name: name || 'N/D', value }));

  // Immobili per stato
  const immStato = {
    disponibile: immobili.filter(i => i.stato === 'disponibile').length,
    in_trattativa: immobili.filter(i => i.stato === 'in_trattativa').length,
    venduto: immobili.filter(i => i.stato === 'venduto').length,
    affittato: immobili.filter(i => i.stato === 'affittato').length,
    ritirato: immobili.filter(i => i.stato === 'ritirato').length,
  };

  const fmt = (n) => n >= 1000000 ? `€${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `€${(n / 1000).toFixed(0)}K` : `€${n.toLocaleString('it-IT')}`;

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
        <PageHeader title="Analisi Finanziaria" subtitle="Caricamento dati..." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(8)].map((_, i) => <div key={i} className="h-28 bg-card rounded-xl animate-pulse border border-border" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Analisi Finanziaria"
        subtitle="Panoramica performance e contratti"
        actions={
          <Select value={periodo} onValueChange={setPeriodo}>
            <SelectTrigger className="w-40 font-inter"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="6">Ultimi 6 mesi</SelectItem>
              <SelectItem value="12">Ultimi 12 mesi</SelectItem>
              <SelectItem value="24">Ultimi 24 mesi</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      {/* KPI principali */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard icon={Euro} label="Fatturato Commissioni" value={fmt(fatturatoTotale)} sub={`Su ${firmati.length} contratti firmati`} color="gold" />
        <KpiCard icon={TrendingUp} label="Valore Portafoglio" value={fmt(valoreTotale)} sub="Valore totale rogiti/vendite" color="green" />
        <KpiCard icon={Target} label="Tasso Conversione" value={`${tassoConversione}%`} sub={`${firmati.length} firmati / ${contratti.length} totali`} color="blue" />
        <KpiCard icon={Award} label="Commissione Media" value={fmt(commissioneMedia)} sub="Per contratto firmato" color="purple" />
      </div>

      {/* KPI secondari */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span className="text-xs text-muted-foreground font-inter">Firmati</span>
          </div>
          <p className="text-2xl font-playfair font-semibold text-emerald-600">{firmati.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-muted-foreground font-inter">In Corso</span>
          </div>
          <p className="text-2xl font-playfair font-semibold text-amber-600">{inCorso.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-xs text-muted-foreground font-inter">Annullati</span>
          </div>
          <p className="text-2xl font-playfair font-semibold text-red-500">{annullati.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-muted-foreground font-inter">Scaduti</span>
          </div>
          <p className="text-2xl font-playfair font-semibold text-gray-500">{scaduti.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-blue-500" />
            <span className="text-xs text-muted-foreground font-inter">Clienti Totali</span>
          </div>
          <p className="text-2xl font-playfair font-semibold text-blue-600">{clienti.length}</p>
        </div>
      </div>

      {/* Grafici riga 1 */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Contratti mensili */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl shadow-card p-5">
          <h3 className="font-playfair text-lg text-foreground mb-4">Contratti Mensili</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mesiData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'Inter' }} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'Inter' }} />
              <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid hsl(var(--border))' }} />
              <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'Inter' }} />
              <Bar dataKey="firmati" name="Firmati" fill="#10B981" radius={[3, 3, 0, 0]} />
              <Bar dataKey="annullati" name="Annullati" fill="#EF4444" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distribuzione tipi contratto */}
        <div className="bg-card border border-border rounded-xl shadow-card p-5">
          <h3 className="font-playfair text-lg text-foreground mb-4">Tipi Contratto Firmati</h3>
          {tipoData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm font-inter">Nessun dato</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={tipoData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {tipoData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} formatter={(v, n) => [v, n.replace(/_/g, ' ')]} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="mt-2 space-y-1">
            {tipoData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2 text-xs font-inter">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="capitalize text-muted-foreground truncate">{d.name}</span>
                <span className="ml-auto font-medium text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grafici riga 2 */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Andamento commissioni */}
        <div className="bg-card border border-border rounded-xl shadow-card p-5">
          <h3 className="font-playfair text-lg text-foreground mb-4">Andamento Commissioni (€)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={mesiData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'Inter' }} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'Inter' }} tickFormatter={v => v >= 1000 ? `${v / 1000}K` : v} />
              <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} formatter={(v) => [`€${v.toLocaleString('it-IT')}`, 'Commissioni']} />
              <Line type="monotone" dataKey="commissioni" stroke="#C9A96E" strokeWidth={2.5} dot={{ r: 3, fill: '#C9A96E' }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Stato immobili */}
        <div className="bg-card border border-border rounded-xl shadow-card p-5">
          <h3 className="font-playfair text-lg text-foreground mb-4">Stato Portafoglio Immobili</h3>
          <div className="space-y-3">
            {[
              { label: 'Disponibili', val: immStato.disponibile, total: immobili.length, color: 'bg-emerald-500' },
              { label: 'In Trattativa', val: immStato.in_trattativa, total: immobili.length, color: 'bg-amber-500' },
              { label: 'Venduti', val: immStato.venduto, total: immobili.length, color: 'bg-blue-500' },
              { label: 'Affittati', val: immStato.affittato, total: immobili.length, color: 'bg-purple-500' },
              { label: 'Ritirati', val: immStato.ritirato, total: immobili.length, color: 'bg-gray-400' },
            ].map(({ label, val, total, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs font-inter mb-1">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium text-foreground">{val} <span className="text-muted-foreground font-normal">/ {total}</span></span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: total > 0 ? `${(val / total) * 100}%` : '0%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Clienti per tipo */}
      <div className="bg-card border border-border rounded-xl shadow-card p-5">
        <h3 className="font-playfair text-lg text-foreground mb-4">Distribuzione Clienti per Tipo</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {clientiTipoData.map((d, i) => (
            <div key={d.name} className="rounded-xl p-4 text-center" style={{ backgroundColor: `${COLORS[i % COLORS.length]}18`, border: `1px solid ${COLORS[i % COLORS.length]}30` }}>
              <p className="text-2xl font-playfair font-semibold" style={{ color: COLORS[i % COLORS.length] }}>{d.value}</p>
              <p className="text-xs text-muted-foreground font-inter capitalize mt-1">{d.name}</p>
              <p className="text-xs font-inter font-medium mt-0.5" style={{ color: COLORS[i % COLORS.length] }}>
                {clienti.length > 0 ? Math.round((d.value / clienti.length) * 100) : 0}%
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}