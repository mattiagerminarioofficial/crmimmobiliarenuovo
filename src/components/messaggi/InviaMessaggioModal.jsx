import { useState, useEffect } from 'react';
import { Loader2, Send } from 'lucide-react';
import { Comunicazione, TemplatMessaggio } from '@/api/entities';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { LIBRERIA_TEMPLATE, TIPO_TO_DESTINATARIO } from '@/data/libreriaTemplate';

function applica(testo, cliente) {
  if (!testo) return '';
  return testo
    .replace(/\{\{nome\}\}/g, cliente?.nome || '')
    .replace(/\{\{cognome\}\}/g, cliente?.cognome || '')
    .replace(/\{\{email\}\}/g, cliente?.email || '')
    .replace(/\{\{telefono\}\}/g, cliente?.telefono || '');
}

export default function InviaMessaggioModal({ clienti = [], template, onClose }) {
  const { user } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [templateId, setTemplateId] = useState(template?.id || '');
  const [canale, setCanale] = useState(template?.canale || 'email');
  const [oggetto, setOggetto] = useState(template?.oggetto || '');
  const [testo, setTesto] = useState(template?.corpo || '');
  const [sending, setSending] = useState(false);
  const [errore, setErrore] = useState('');
  const [mostraTutti, setMostraTutti] = useState(false);

  useEffect(() => {
    TemplatMessaggio.filter({ attivo: true }, '-created_date').then(setTemplates).catch(() => setTemplates([]));
  }, []);

  const tuttiTemplate = [...LIBRERIA_TEMPLATE, ...templates];

  useEffect(() => {
    if (template) {
      setTemplateId(template.id);
      setCanale(template.canale);
      setOggetto(template.oggetto || '');
      setTesto(template.corpo || '');
    }
  }, [template]);

  const cliente = clienti.find((c) => c.id === clienteId);
  const oggettoApplicato = applica(oggetto, cliente);
  const testoApplicato = applica(testo, cliente);
  const destinatarioCliente = cliente ? TIPO_TO_DESTINATARIO[cliente.tipo] : null;
  const templatesPerDropdown = (!mostraTutti && destinatarioCliente)
    ? tuttiTemplate.filter((t) => !t.destinatario || t.destinatario === destinatarioCliente)
    : tuttiTemplate;

  const onSelectTemplate = (id) => {
    setTemplateId(id);
    const t = tuttiTemplate.find((x) => x.id === id);
    if (t) {
      setCanale(t.canale);
      setOggetto(t.oggetto || '');
      setTesto(t.corpo || '');
    }
  };

  const apriCanale = () => {
    if (!cliente) return;
    if (canale === 'email' && cliente.email) {
      const url = `mailto:${cliente.email}?subject=${encodeURIComponent(oggettoApplicato)}&body=${encodeURIComponent(testoApplicato)}`;
      window.open(url);
    } else if (canale === 'whatsapp' && (cliente.whatsapp || cliente.telefono)) {
      const num = (cliente.whatsapp || cliente.telefono).replace(/\D/g, '');
      window.open(`https://wa.me/${num}?text=${encodeURIComponent(testoApplicato)}`);
    } else if (canale === 'sms' && cliente.telefono) {
      window.open(`sms:${cliente.telefono}?body=${encodeURIComponent(testoApplicato)}`);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrore('');
    setSending(true);
    try {
      await Comunicazione.create({
        cliente_id: clienteId,
        canale,
        direzione: 'inviato',
        oggetto: oggettoApplicato || null,
        testo: testoApplicato,
        data_invio: new Date().toISOString(),
        stato: 'inviato',
        template_id: (templateId && !templateId.startsWith('lib-')) ? templateId : null,
        agente: user?.email || null,
      });
      apriCanale();
      onClose?.();
    } catch (err) {
      setErrore(err.message || 'Errore invio');
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 font-inter">
      <div>
        <Label className="text-xs">Cliente *</Label>
        <Select value={clienteId} onValueChange={setClienteId} required>
          <SelectTrigger><SelectValue placeholder="Seleziona cliente" /></SelectTrigger>
          <SelectContent>
            {clienti.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.nome} {c.cognome}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Template (opzionale)</Label>
          <Select value={templateId} onValueChange={onSelectTemplate}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {templatesPerDropdown.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.nome}{t._isLibrary ? ' • Libreria' : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {cliente && destinatarioCliente && (
            <label className="flex items-center gap-2 mt-1 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={mostraTutti}
                onChange={(e) => setMostraTutti(e.target.checked)}
                className="rounded"
              />
              Mostra tutti i template
            </label>
          )}
        </div>
        <div>
          <Label className="text-xs">Canale *</Label>
          <Select value={canale} onValueChange={setCanale} required>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="whatsapp">WhatsApp</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
              <SelectItem value="telefono">Telefono</SelectItem>
              <SelectItem value="altro">Altro</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {canale === 'email' ? (
        <div>
          <Label className="text-xs">Oggetto</Label>
          <Input value={oggetto} onChange={(e) => setOggetto(e.target.value)} />
          {cliente && oggetto !== oggettoApplicato ? (
            <p className="text-xs text-muted-foreground mt-1">Anteprima: {oggettoApplicato}</p>
          ) : null}
        </div>
      ) : null}

      <div>
        <Label className="text-xs">Testo *</Label>
        <Textarea required rows={6} value={testo} onChange={(e) => setTesto(e.target.value)} />
        {cliente && testo !== testoApplicato ? (
          <div className="mt-2 p-3 bg-muted/40 rounded-lg text-xs text-muted-foreground whitespace-pre-wrap">
            <p className="font-medium mb-1">Anteprima:</p>
            {testoApplicato}
          </div>
        ) : null}
      </div>

      {errore ? <p className="text-sm text-destructive">{errore}</p> : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>Annulla</Button>
        <Button type="submit" disabled={sending || !clienteId} className="bg-gold hover:bg-gold/90 text-white gap-2">
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          Invia e registra
        </Button>
      </div>
    </form>
  );
}
