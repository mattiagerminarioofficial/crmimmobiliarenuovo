import { useState, useEffect } from 'react';
import { TemplatMessaggio, Comunicazione, Cliente } from '@/api/entities';
import { Plus, Search, MessageSquare, Mail, Phone, Trash2, Send, Wand2, User, Copy, Library, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import FormTemplate from '@/components/messaggi/FormTemplate';
import InviaMessaggioModal from '@/components/messaggi/InviaMessaggioModal';
import { LIBRERIA_TEMPLATE, DESTINATARIO_OPTIONS, TONO_OPTIONS } from '@/data/libreriaTemplate';

export default function Messaggi() {
  const [templates, setTemplates] = useState([]);
  const [comunicazioni, setComunicazioni] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtroDestinatario, setFiltroDestinatario] = useState('tutti');
  const [filtroTono, setFiltroTono] = useState('tutti');
  const [showFormTemplate, setShowFormTemplate] = useState(false);
  const [showInvia, setShowInvia] = useState(false);
  const [templateSelezionato, setTemplateSelezionato] = useState(null);
  const { toast } = useToast();

  const carica = async () => {
    setLoading(true);
    const [t, c, cl] = await Promise.all([
      TemplatMessaggio.list('-created_date', 100),
      Comunicazione.list('-created_date', 100),
      Cliente.list('-created_date', 500),
    ]);
    setTemplates(t);
    setComunicazioni(c);
    setClienti(cl);
    setLoading(false);
  };

  useEffect(() => { carica(); }, []);

  const canaleBadge = {
    email: { label: 'Email', icon: Mail, color: 'text-blue-600 bg-blue-50 border-blue-200' },
    whatsapp: { label: 'WhatsApp', icon: MessageSquare, color: 'text-green-600 bg-green-50 border-green-200' },
    sms: { label: 'SMS', icon: Phone, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  };

  const categoriaLabel = {
    primo_contatto: 'Primo Contatto', follow_up: 'Follow-up', conferma_visita: 'Conferma Visita',
    promemoria_visita: 'Promemoria Visita', proposta: 'Proposta', ringraziamento: 'Ringraziamento',
    scadenza_contratto: 'Scadenza Contratto', auguri: 'Auguri', altro: 'Altro'
  };

  const getCliente = (id) => clienti.find(c => c.id === id);

  const tuttiTemplate = [...LIBRERIA_TEMPLATE, ...templates];
  const templatesFiltrati = tuttiTemplate.filter(t => {
    const matchSearch = !search
      || t.nome?.toLowerCase().includes(search.toLowerCase())
      || t.corpo?.toLowerCase().includes(search.toLowerCase());
    const matchDest = filtroDestinatario === 'tutti' || !t.destinatario || t.destinatario === filtroDestinatario;
    const matchTono = filtroTono === 'tutti' || !t.tono || t.tono === filtroTono;
    return matchSearch && matchDest && matchTono;
  });

  const copiaTemplate = async (t) => {
    const blocco = t.canale === 'email' && t.oggetto
      ? `Oggetto: ${t.oggetto}\n\n${t.corpo}`
      : t.corpo;
    try {
      await navigator.clipboard.writeText(blocco);
      toast({
        title: 'Copiato negli appunti',
        description: t.canale === 'email' ? 'Oggetto e corpo pronti da incollare' : 'Messaggio pronto da incollare',
      });
    } catch {
      toast({ title: 'Copia non riuscita', description: 'Il browser ha bloccato l\'accesso agli appunti', variant: 'destructive' });
    }
  };

  const personalizza = (t) => {
    const { id: _id, _isLibrary, ...resto } = t;
    setTemplateSelezionato({ ...resto, nome: `${resto.nome} (copia)` });
    setShowFormTemplate(true);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        title="Messaggi & Automazioni"
        subtitle="Template, comunicazioni e invii ai clienti"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => { setShowInvia(true); }} variant="outline" className="gap-2 text-xs sm:text-sm">
              <Send className="w-4 h-4" /> <span className="hidden sm:inline">Invia </span>Messaggio
            </Button>
            <Button onClick={() => { setTemplateSelezionato(null); setShowFormTemplate(true); }} className="bg-gold hover:bg-gold/90 text-white shadow-gold gap-2 text-xs sm:text-sm">
              <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Nuovo </span>Template
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="templates" className="w-full">
        <TabsList className="mb-6 bg-muted">
          <TabsTrigger value="templates" className="font-inter">Template Messaggi</TabsTrigger>
          <TabsTrigger value="storico" className="font-inter">Storico Comunicazioni</TabsTrigger>
        </TabsList>

        {/* Tab Template */}
        <TabsContent value="templates">
          <div className="flex flex-col sm:flex-row gap-2 mb-5">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Cerca template..." className="pl-9 font-inter" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={filtroDestinatario} onValueChange={setFiltroDestinatario}>
              <SelectTrigger className="w-full sm:w-56 font-inter"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="tutti">Tutti i destinatari</SelectItem>
                {DESTINATARIO_OPTIONS.map(o => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filtroTono} onValueChange={setFiltroTono}>
              <SelectTrigger className="w-full sm:w-48 font-inter"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="tutti">Tutti i toni</SelectItem>
                {TONO_OPTIONS.map(o => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-card rounded-xl animate-pulse border border-border" />)}</div>
          ) : templatesFiltrati.length === 0 ? (
            <EmptyState icon={Wand2} title="Nessun template trovato" description="Crea template di messaggi riutilizzabili per comunicare velocemente con i clienti" action={<Button onClick={() => setShowFormTemplate(true)} className="bg-gold hover:bg-gold/90 text-white gap-2"><Plus className="w-4 h-4" /> Crea Template</Button>} />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templatesFiltrati.map(t => {
                const canale = canaleBadge[t.canale];
                const CanaleIcon = canale?.icon || MessageSquare;
                const cardClass = t._isLibrary
                  ? 'bg-amber-50/30 border-amber-200/60'
                  : 'bg-card border-border';
                return (
                  <div key={t.id} className={`rounded-xl border shadow-card p-5 hover:shadow-card-hover transition-all ${cardClass}`}>
                    <div className="flex items-start justify-between gap-2 mb-3 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded border text-xs font-medium font-inter ${canale?.color}`}>
                          <CanaleIcon className="w-3 h-3" />
                          {canale?.label || t.canale}
                        </div>
                        {t._isLibrary && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded border border-amber-300 bg-amber-50 text-amber-700 text-xs font-medium font-inter">
                            <Library className="w-3 h-3" /> Libreria
                          </span>
                        )}
                        {t.categoria && <span className="text-xs text-muted-foreground font-inter">{categoriaLabel[t.categoria] || t.categoria}</span>}
                      </div>
                    </div>
                    <h3 className="font-playfair text-base font-semibold text-foreground mb-2">{t.nome}</h3>
                    {t.oggetto && <p className="text-xs text-muted-foreground font-inter mb-2">Oggetto: {t.oggetto}</p>}
                    <p className="text-sm text-muted-foreground font-inter line-clamp-3 whitespace-pre-line">{t.corpo}</p>
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/50">
                      <Button size="sm" onClick={() => copiaTemplate(t)} className="text-xs gap-1.5 flex-1 bg-gold hover:bg-gold/90 text-white">
                        <Copy className="w-3 h-3" /> Copia
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => { setTemplateSelezionato(t); setShowInvia(true); }} className="text-xs gap-1.5">
                        <Send className="w-3 h-3" /> Usa
                      </Button>
                      {t._isLibrary ? (
                        <button onClick={() => personalizza(t)} title="Personalizza (clona in libreria personale)" className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <>
                          <button onClick={() => { setTemplateSelezionato(t); setShowFormTemplate(true); }} title="Modifica" className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground">
                            <Wand2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={async () => { await TemplatMessaggio.delete(t.id); carica(); }} title="Elimina" className="p-1.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Tab Storico */}
        <TabsContent value="storico">
          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-card rounded-xl animate-pulse border border-border" />)}</div>
          ) : comunicazioni.length === 0 ? (
            <EmptyState icon={MessageSquare} title="Nessuna comunicazione" description="Le comunicazioni inviate ai clienti appariranno qui" />
          ) : (
            <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
              {comunicazioni.map((c, i) => {
                const cliente = getCliente(c.cliente_id);
                const canale = canaleBadge[c.canale];
                const CanaleIcon = canale?.icon || MessageSquare;
                return (
                  <div key={c.id} className={`flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 ${i !== 0 ? 'border-t border-border' : ''}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${canale?.color || 'bg-muted text-muted-foreground border-border'}`}>
                      <CanaleIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium font-inter text-sm text-foreground">{c.oggetto || 'Messaggio'}</span>
                        {c.direzione === 'ricevuto' && <span className="text-xs bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded font-inter">Ricevuto</span>}
                      </div>
                      <div className="text-xs text-muted-foreground font-inter mt-0.5 flex items-center gap-2">
                        {cliente && <span className="flex items-center gap-1"><User className="w-3 h-3" />{cliente.nome} {cliente.cognome}</span>}
                        {c.data_invio && <span>{new Date(c.data_invio).toLocaleDateString('it-IT')}</span>}
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded border font-inter ${c.stato === 'letto' ? 'text-green-600 bg-green-50 border-green-200' : c.stato === 'fallito' ? 'text-red-600 bg-red-50 border-red-200' : 'text-amber-600 bg-amber-50 border-amber-200'}`}>
                      {c.stato}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <Dialog open={showFormTemplate} onOpenChange={setShowFormTemplate}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">{templateSelezionato ? 'Modifica Template' : 'Nuovo Template'}</DialogTitle>
          </DialogHeader>
          <FormTemplate template={templateSelezionato} onSave={() => { setShowFormTemplate(false); carica(); }} onClose={() => setShowFormTemplate(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={showInvia} onOpenChange={setShowInvia}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">Invia Messaggio</DialogTitle>
          </DialogHeader>
          <InviaMessaggioModal
            clienti={clienti}
            template={templateSelezionato}
            onClose={() => { setShowInvia(false); setTemplateSelezionato(null); carica(); }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}