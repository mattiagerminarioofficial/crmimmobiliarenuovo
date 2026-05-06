import { useState, useEffect } from 'react';
import { Folder, X } from 'lucide-react';
import { Cliente, Immobile, Contratto, Progetto } from '@/api/entities';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/shared/StatusBadge';

const ENTITY_BY_CATEGORIA = {
  clienti: { entity: Cliente, label: (c) => `${c.nome} ${c.cognome}` },
  immobili: { entity: Immobile, label: (i) => i.titolo },
  contratti: { entity: Contratto, label: (c) => c.numero || c.tipo },
  progetti: { entity: Progetto, label: (p) => p.nome },
};

export default function DettaglioCartella({ cartella, onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!cartella) return;
    const cfg = ENTITY_BY_CATEGORIA[cartella.categoria];
    if (!cfg) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    cfg.entity
      .filter({ cartella_id: cartella.id }, '-created_date')
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [cartella?.id, cartella?.categoria]);

  if (!cartella) return null;

  const cfg = ENTITY_BY_CATEGORIA[cartella.categoria];

  return (
    <div className="font-inter">
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: `${cartella.colore || '#C9A96E'}20`,
              border: `1px solid ${cartella.colore || '#C9A96E'}40`,
            }}
          >
            <Folder className="w-5 h-5" style={{ color: cartella.colore || '#C9A96E' }} />
          </div>
          <div>
            <h2 className="font-playfair text-2xl text-foreground">{cartella.nome}</h2>
            <p className="text-xs text-muted-foreground capitalize">{cartella.categoria}</p>
            {cartella.descrizione ? (
              <p className="text-sm text-muted-foreground mt-1">{cartella.descrizione}</p>
            ) : null}
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div>
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-3">
          Contenuto ({items.length})
        </h3>

        {!cfg ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            Cartella generale: aggiungi elementi assegnandoli a questa cartella dai rispettivi form.
          </p>
        ) : loading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            Nessun elemento in questa cartella.
          </p>
        ) : (
          <ul className="space-y-2">
            {items.map((it) => (
              <li
                key={it.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/40"
              >
                <span className="text-sm font-medium">{cfg.label(it)}</span>
                {it.stato ? <StatusBadge status={it.stato} /> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
