import { cn } from '@/lib/utils';

const statusMap = {
  // Cliente
  attivo: { label: 'Attivo', className: 'status-attivo' },
  inattivo: { label: 'Inattivo', className: 'status-inattivo' },
  in_trattativa: { label: 'In Trattativa', className: 'status-trattativa' },
  chiuso: { label: 'Chiuso', className: 'status-chiuso' },
  archiviato: { label: 'Archiviato', className: 'status-archiviato' },
  // Immobile
  disponibile: { label: 'Disponibile', className: 'status-attivo' },
  venduto: { label: 'Venduto', className: 'status-chiuso' },
  affittato: { label: 'Affittato', className: 'status-chiuso' },
  ritirato: { label: 'Ritirato', className: 'status-inattivo' },
  // Contratto
  bozza: { label: 'Bozza', className: 'status-inattivo' },
  inviato: { label: 'Inviato', className: 'status-trattativa' },
  firmato: { label: 'Firmato', className: 'status-chiuso' },
  scaduto: { label: 'Scaduto', className: 'status-archiviato' },
  annullato: { label: 'Annullato', className: 'status-archiviato' },
  // Visita
  programmata: { label: 'Programmata', className: 'status-trattativa' },
  completata: { label: 'Completata', className: 'status-chiuso' },
  rinviata: { label: 'Rinviata', className: 'status-inattivo' },
  // Progetto
  pianificazione: { label: 'Pianificazione', className: 'status-inattivo' },
  in_costruzione: { label: 'In Costruzione', className: 'status-trattativa' },
  completato: { label: 'Completato', className: 'status-chiuso' },
};

export default function StatusBadge({ status, className }) {
  const s = statusMap[status] || { label: status, className: 'status-inattivo' };
  return (
    <span className={cn('px-2 py-0.5 rounded-md text-xs font-medium font-inter', s.className, className)}>
      {s.label}
    </span>
  );
}