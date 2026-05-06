import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Edit, X, ExternalLink, MapPin, Euro, Building2, Image as ImageIcon } from 'lucide-react';
import { Visita, Contratto, Cliente } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import StatusBadge from '@/components/shared/StatusBadge';

const categoriaLabel = { vendita: 'Vendita', affitto: 'Affitto', nuova_costruzione: 'Nuova Costruzione' };
const tipoLabel = { appartamento: 'Appartamento', villa: 'Villa', ufficio: 'Ufficio', negozio: 'Negozio', garage: 'Garage', terreno: 'Terreno', magazzino: 'Magazzino', rustico: 'Rustico', altro: 'Altro' };

export default function DettaglioImmobile({ immobile, onEdit, onClose, showOpenPageLink = false, proprietario }) {
  const [visite, setVisite] = useState([]);
  const [contratti, setContratti] = useState([]);
  const [owner, setOwner] = useState(proprietario || null);

  useEffect(() => {
    if (!immobile?.id) return;
    Visita.filter({ immobile_id: immobile.id }, '-data').then(setVisite).catch(() => setVisite([]));
    Contratto.filter({ immobile_id: immobile.id }, '-created_date').then(setContratti).catch(() => setContratti([]));
    if (!proprietario && immobile.proprietario_id) {
      Cliente.get(immobile.proprietario_id).then(setOwner).catch(() => setOwner(null));
    } else if (proprietario) {
      setOwner(proprietario);
    } else {
      setOwner(null);
    }
  }, [immobile?.id, proprietario]);

  if (!immobile) return null;

  const fotoCount = immobile.foto_urls?.length ?? 0;
  const indirizzoCompleto = [immobile.indirizzo, immobile.cap, immobile.citta, immobile.provincia].filter(Boolean).join(', ');
  const caratteristicheText = Array.isArray(immobile.caratteristiche)
    ? immobile.caratteristiche.join(', ')
    : (immobile.caratteristiche || '—');

  return (
    <div className="font-inter">
      <div className="flex items-start justify-between mb-5 gap-3">
        <div className="flex items-start gap-4 min-w-0">
          {fotoCount > 0 ? (
            <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
              <img src={immobile.foto_urls[0]} alt={immobile.titolo} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-xl bg-gold-light flex items-center justify-center flex-shrink-0">
              <Building2 className="w-8 h-8 text-gold" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-playfair text-2xl text-foreground leading-tight">{immobile.titolo}</h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <StatusBadge status={immobile.stato} />
              <span className="text-xs font-medium bg-gold-light text-gold px-2 py-0.5 rounded">
                {categoriaLabel[immobile.categoria] || immobile.categoria}
              </span>
              {immobile.tipo && (
                <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded">
                  {tipoLabel[immobile.tipo] || immobile.tipo}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <Euro className="w-4 h-4 text-gold" />
              <span className="font-playfair text-xl font-semibold text-foreground">
                {immobile.prezzo ? immobile.prezzo.toLocaleString('it-IT') : '—'}
              </span>
              {immobile.categoria === 'affitto' && (
                <span className="text-xs text-muted-foreground">/mese</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {onEdit && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="w-3.5 h-3.5 mr-1" /> Modifica
            </Button>
          )}
          {showOpenPageLink && (
            <Button asChild variant="outline" size="sm">
              <Link to={`/immobili/${immobile.id}`}>
                <ExternalLink className="w-3.5 h-3.5 mr-1" /> Apri pagina
              </Link>
            </Button>
          )}
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {indirizzoCompleto && (
        <div className="flex items-center gap-2 p-2 bg-muted/40 rounded-lg text-sm mb-4">
          <MapPin className="w-3.5 h-3.5 text-gold flex-shrink-0" />
          <span className="truncate">{indirizzoCompleto}</span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 mb-5">
        <div className="p-2 bg-muted/40 rounded-lg text-center">
          <p className="text-xs text-muted-foreground">Superficie</p>
          <p className="text-sm font-medium">{immobile.superficie_mq ? `${immobile.superficie_mq} m²` : '—'}</p>
        </div>
        <div className="p-2 bg-muted/40 rounded-lg text-center">
          <p className="text-xs text-muted-foreground">Locali</p>
          <p className="text-sm font-medium">{immobile.locali ?? '—'}</p>
        </div>
        <div className="p-2 bg-muted/40 rounded-lg text-center">
          <p className="text-xs text-muted-foreground">Bagni</p>
          <p className="text-sm font-medium">{immobile.bagni ?? '—'}</p>
        </div>
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="foto">Foto ({fotoCount})</TabsTrigger>
          <TabsTrigger value="visite">Visite ({visite.length})</TabsTrigger>
          <TabsTrigger value="contratti">Contratti ({contratti.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-4 space-y-3 text-sm">
          <Field label="Indirizzo" value={indirizzoCompleto || '—'} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prezzo" value={immobile.prezzo ? `€ ${immobile.prezzo.toLocaleString('it-IT')}` : '—'} />
            <Field label="Commissione" value={immobile.commissione_perc != null ? `${immobile.commissione_perc} %` : '—'} />
            <Field label="Spese condominiali" value={immobile.spese_condominiali != null ? `€ ${immobile.spese_condominiali}` : '—'} />
            <Field label="Piano" value={immobile.piano || '—'} />
            <Field label="Anno costruzione" value={immobile.anno_costruzione || '—'} />
            <Field label="Classe energetica" value={immobile.classe_energetica || '—'} />
          </div>
          <Field label="Caratteristiche" value={caratteristicheText} />
          <Field label="Descrizione" value={immobile.descrizione || '—'} multiline />
          <Field label="Note interne" value={immobile.note_interne || '—'} multiline />
          <Field
            label="Proprietario"
            value={owner ? `${owner.nome || ''} ${owner.cognome || ''}`.trim() || '—' : '—'}
          />
        </TabsContent>

        <TabsContent value="foto" className="mt-4">
          {fotoCount === 0 ? (
            <div className="py-10 text-center text-muted-foreground text-sm flex flex-col items-center gap-2">
              <ImageIcon className="w-8 h-8 opacity-50" />
              <p>Nessuna foto caricata</p>
            </div>
          ) : fotoCount === 1 ? (
            <img src={immobile.foto_urls[0]} alt={immobile.titolo} className="w-full h-80 object-cover rounded-lg" />
          ) : (
            <Carousel className="w-full">
              <CarouselContent>
                {immobile.foto_urls.map((url, idx) => (
                  <CarouselItem key={idx}>
                    <img src={url} alt={`${immobile.titolo} ${idx + 1}`} className="w-full h-80 object-cover rounded-lg" />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          )}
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
                    {c.valore ? <p className="text-xs text-muted-foreground">€ {Number(c.valore).toLocaleString('it-IT')}</p> : null}
                  </div>
                  <StatusBadge status={c.stato} />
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
