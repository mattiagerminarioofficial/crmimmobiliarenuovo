import { useState, useEffect } from 'react';
import { Mail, Phone, MessageCircle, Edit, X } from 'lucide-react';
import { Visita, Contratto, Comunicazione } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StatusBadge from '@/components/shared/StatusBadge';

export default function DettaglioCliente({ cliente, onEdit, onClose }) {
  const [visite, setVisite] = useState([]);
  const [contratti, setContratti] = useState([]);
  const [comunicazioni, setComunicazioni] = useState([]);

  useEffect(() => {
    if (!cliente?.id) return;
    Visita.filter({ cliente_id: cliente.id }, '-data').then(setVisite).catch(() => setVisite([]));
    Contratto.filter({ cliente_id: cliente.id }, '-created_date').then(setContratti).catch(() => setContratti([]));
    Comunicazione.filter({ cliente_id: cliente.id }, '-data_invio').then(setComunicazioni).catch(() => setComunicazioni([]));
  }, [cliente?.id]);

  if (!cliente) return null;

  return (
    <div className="font-inter">
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gold-light flex items-center justify-center text-gold font-playfair text-xl font-semibold">
            {cliente.nome?.[0]}{cliente.cognome?.[0]}
          </div>
          <div>
            <h2 className="font-playfair text-2xl text-foreground">
              {cliente.nome} {cliente.cognome}
            </h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <StatusBadge status={cliente.stato} />
              {cliente.tipo ? (
                <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded capitalize">
                  {cliente.tipo}
                </span>
              ) : null}
              {cliente.priorita ? (
                <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded capitalize">
                  Priorità {cliente.priorita}
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Edit className="w-3.5 h-3.5 mr-1" /> Modifica
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-5">
        {cliente.email ? (
          <a href={`mailto:${cliente.email}`} className="flex items-center gap-2 p-2 bg-muted/40 rounded-lg text-sm hover:bg-muted">
            <Mail className="w-3.5 h-3.5 text-gold" />
            <span className="truncate">{cliente.email}</span>
          </a>
        ) : null}
        {cliente.telefono ? (
          <a href={`tel:${cliente.telefono}`} className="flex items-center gap-2 p-2 bg-muted/40 rounded-lg text-sm hover:bg-muted">
            <Phone className="w-3.5 h-3.5 text-gold" />
            <span>{cliente.telefono}</span>
          </a>
        ) : null}
        {cliente.whatsapp ? (
          <a href={`https://wa.me/${cliente.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 p-2 bg-muted/40 rounded-lg text-sm hover:bg-muted">
            <MessageCircle className="w-3.5 h-3.5 text-green-600" />
            <span>{cliente.whatsapp}</span>
          </a>
        ) : null}
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="visite">Visite ({visite.length})</TabsTrigger>
          <TabsTrigger value="contratti">Contratti ({contratti.length})</TabsTrigger>
          <TabsTrigger value="comunicazioni">Comunicazioni ({comunicazioni.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-4 space-y-3 text-sm">
          <Field label="Budget" value={
            cliente.budget_min || cliente.budget_max
              ? `€ ${cliente.budget_min || 0} – € ${cliente.budget_max || 0}`
              : '—'
          } />
          <Field label="Zone di interesse" value={cliente.zone_interesse || '—'} />
          <Field label="Fonte" value={cliente.fonte || '—'} />
          <Field label="Data primo contatto" value={cliente.data_primo_contatto || '—'} />
          <Field label="Agente assegnato" value={cliente.agente_assegnato || '—'} />
          <Field label="Tag" value={cliente.tags?.length ? cliente.tags.join(', ') : '—'} />
          <Field label="Note" value={cliente.note || '—'} multiline />
        </TabsContent>

        <TabsContent value="visite" className="mt-4">
          {visite.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Nessuna visita</p>
          ) : (
            <ul className="space-y-2">
              {visite.map((v) => (
                <li key={v.id} className="p-3 rounded-lg bg-muted/40 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{v.data} {v.ora ? `· ${v.ora}` : ''}</p>
                    {v.note ? <p className="text-xs text-muted-foreground">{v.note}</p> : null}
                  </div>
                  <StatusBadge status={v.stato} />
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="contratti" className="mt-4">
          {contratti.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Nessun contratto</p>
          ) : (
            <ul className="space-y-2">
              {contratti.map((c) => (
                <li key={c.id} className="p-3 rounded-lg bg-muted/40 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{c.numero || c.tipo}</p>
                    {c.valore ? <p className="text-xs text-muted-foreground">€ {c.valore}</p> : null}
                  </div>
                  <StatusBadge status={c.stato} />
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="comunicazioni" className="mt-4">
          {comunicazioni.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Nessuna comunicazione</p>
          ) : (
            <ul className="space-y-2">
              {comunicazioni.map((m) => (
                <li key={m.id} className="p-3 rounded-lg bg-muted/40">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {m.canale} · {m.direzione}
                    </p>
                    <span className="text-xs text-muted-foreground">
                      {m.data_invio ? new Date(m.data_invio).toLocaleString('it-IT') : ''}
                    </span>
                  </div>
                  {m.oggetto ? <p className="text-sm font-medium">{m.oggetto}</p> : null}
                  {m.testo ? <p className="text-sm text-muted-foreground">{m.testo}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Field({ label, value, multiline }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-0.5">{label}</p>
      <p className={`text-sm ${multiline ? 'whitespace-pre-wrap' : ''}`}>{value}</p>
    </div>
  );
}
