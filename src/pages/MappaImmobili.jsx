import { useState, useEffect } from 'react';
import { Immobile } from '@/api/entities';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Building2, MapPin, Euro, X } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const tipoLabel = {
  appartamento: 'Appartamento', villa: 'Villa', ufficio: 'Ufficio',
  negozio: 'Negozio', garage: 'Garage', terreno: 'Terreno',
  magazzino: 'Magazzino', rustico: 'Rustico', altro: 'Altro',
};

const categoriaLabel = { vendita: 'Vendita', affitto: 'Affitto', nuova_costruzione: 'Nuova Costruzione' };

async function geocode(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&countrycodes=it`;
  const res = await fetch(url, { headers: { 'Accept-Language': 'it' } });
  const data = await res.json();
  if (data.length > 0) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
  return null;
}

export default function MappaImmobili() {
  const [immobili, setImmobili] = useState([]);
  const [geocoded, setGeocoded] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroCategoria, setFiltroCategoria] = useState('tutti');
  const [filtroStato, setFiltroStato] = useState('tutti');
  const [search, setSearch] = useState('');
  const [selezionato, setSelezionato] = useState(null);

  useEffect(() => {
    Immobile.list('-created_date', 200).then(async (list) => {
      setImmobili(list);
      const results = await Promise.all(
        list.map(async (imm) => {
          const addr = [imm.indirizzo, imm.citta, imm.provincia].filter(Boolean).join(', ');
          if (!addr) return null;
          const coords = await geocode(addr);
          if (!coords) return null;
          return { ...imm, lat: coords.lat, lng: coords.lng };
        })
      );
      setGeocoded(results.filter(Boolean));
      setLoading(false);
    });
  }, []);

  const filtrati = geocoded.filter(imm => {
    const matchCat = filtroCategoria === 'tutti' || imm.categoria === filtroCategoria;
    const matchStato = filtroStato === 'tutti' || imm.stato === filtroStato;
    const matchSearch = !search || imm.titolo?.toLowerCase().includes(search.toLowerCase()) || imm.citta?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchStato && matchSearch;
  });

  const center = filtrati.length > 0
    ? [filtrati.reduce((s, i) => s + i.lat, 0) / filtrati.length, filtrati.reduce((s, i) => s + i.lng, 0) / filtrati.length]
    : [41.9, 12.5];

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Mappa Immobili"
        subtitle={`${filtrati.length} immobili geolocalizzati`}
      />

      {/* Filtri */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Cerca per titolo o città..." className="pl-9 font-inter" value={search} onChange={e => setSearch(e.target.value)} />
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
          </SelectContent>
        </Select>
      </div>

      {/* Layout mappa + dettaglio */}
      <div className="flex gap-5 h-[calc(100vh-280px)] min-h-[400px]">
        {/* Mappa */}
        <div className="flex-1 rounded-2xl overflow-hidden border border-border shadow-card relative">
          {loading && (
            <div className="absolute inset-0 z-10 bg-card/80 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground font-inter">Geolocalizzazione immobili...</p>
            </div>
          )}
          <MapContainer center={center} zoom={6} style={{ width: '100%', height: '100%' }} key={center.toString()}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filtrati.map(imm => (
              <Marker key={imm.id} position={[imm.lat, imm.lng]} eventHandlers={{ click: () => setSelezionato(imm) }}>
                <Popup>
                  <div className="font-inter text-sm">
                    <p className="font-semibold mb-1">{imm.titolo}</p>
                    <p className="text-xs text-gray-500">{imm.indirizzo}, {imm.citta}</p>
                    {imm.prezzo && <p className="text-xs font-medium text-amber-700 mt-1">€ {imm.prezzo.toLocaleString('it-IT')}</p>}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Pannello dettaglio */}
        {selezionato && (
          <div className="w-80 flex-shrink-0 bg-card border border-border rounded-2xl shadow-card overflow-y-auto">
            <div className="relative">
              {selezionato.foto_urls?.[0] ? (
                <img src={selezionato.foto_urls[0]} alt={selezionato.titolo} className="w-full h-44 object-cover" />
              ) : (
                <div className="w-full h-44 bg-gold-light flex items-center justify-center">
                  <Building2 className="w-12 h-12 text-gold" />
                </div>
              )}
              <button onClick={() => setSelezionato(null)} className="absolute top-3 right-3 w-7 h-7 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <h3 className="font-playfair text-lg text-foreground leading-snug">{selezionato.titolo}</h3>
                <p className="text-sm text-muted-foreground font-inter flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                  {[selezionato.indirizzo, selezionato.citta, selezionato.provincia].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={selezionato.stato} />
                {selezionato.categoria && <span className="text-xs bg-gold-light text-gold px-2 py-0.5 rounded font-inter">{categoriaLabel[selezionato.categoria]}</span>}
                {selezionato.tipo && <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded font-inter capitalize">{tipoLabel[selezionato.tipo]}</span>}
              </div>
              {selezionato.prezzo && (
                <div className="flex items-center gap-2 bg-gold-light rounded-xl px-4 py-3">
                  <Euro className="w-5 h-5 text-gold" />
                  <span className="font-playfair text-xl text-foreground">{selezionato.prezzo.toLocaleString('it-IT')}</span>
                  {selezionato.categoria === 'affitto' && <span className="text-xs text-muted-foreground font-inter">/mese</span>}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 text-sm font-inter">
                {selezionato.superficie_mq && <div className="bg-muted/50 rounded-lg p-3 text-center"><p className="text-xs text-muted-foreground">Superficie</p><p className="font-medium">{selezionato.superficie_mq} m²</p></div>}
                {selezionato.locali && <div className="bg-muted/50 rounded-lg p-3 text-center"><p className="text-xs text-muted-foreground">Locali</p><p className="font-medium">{selezionato.locali}</p></div>}
                {selezionato.bagni && <div className="bg-muted/50 rounded-lg p-3 text-center"><p className="text-xs text-muted-foreground">Bagni</p><p className="font-medium">{selezionato.bagni}</p></div>}
                {selezionato.piano && <div className="bg-muted/50 rounded-lg p-3 text-center"><p className="text-xs text-muted-foreground">Piano</p><p className="font-medium">{selezionato.piano}</p></div>}
              </div>
              {selezionato.descrizione && (
                <div>
                  <p className="text-xs text-muted-foreground font-inter uppercase tracking-wide mb-1">Descrizione</p>
                  <p className="text-sm font-inter text-foreground leading-relaxed line-clamp-4">{selezionato.descrizione}</p>
                </div>
              )}
              {selezionato.classe_energetica && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-inter">Classe energetica:</span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded font-inter">{selezionato.classe_energetica}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}