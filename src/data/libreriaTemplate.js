export const DESTINATARIO_OPTIONS = [
  { value: 'acquirente', label: 'Acquirente' },
  { value: 'venditore_proprietario', label: 'Venditore / Proprietario' },
  { value: 'affittuario_inquilino', label: 'Affittuario / Inquilino' },
  { value: 'investitore', label: 'Investitore' },
];

export const TONO_OPTIONS = [
  { value: 'formale', label: 'Formale' },
  { value: 'cordiale', label: 'Cordiale / Amichevole' },
  { value: 'diretto', label: 'Diretto / Sintetico' },
  { value: 'urgente', label: 'Urgente / Persuasivo' },
];

export const TIPO_TO_DESTINATARIO = {
  acquirente: 'acquirente',
  venditore: 'venditore_proprietario',
  proprietario: 'venditore_proprietario',
  affittuario: 'affittuario_inquilino',
  investitore: 'investitore',
};

export const LIBRERIA_TEMPLATE = [
  // ---------- ACQUIRENTE ----------
  {
    id: 'lib-001',
    _isLibrary: true,
    nome: 'Primo contatto acquirente — formale',
    canale: 'email',
    categoria: 'primo_contatto',
    destinatario: 'acquirente',
    tono: 'formale',
    oggetto: 'Riscontro alla Sua richiesta di informazioni',
    corpo: `Gentile {{nome}} {{cognome}},

La ringrazio per il Suo interesse verso l'immobile {{immobile}}. Resto a Sua disposizione per fornirLe ulteriori dettagli, organizzare una visita o approfondire qualsiasi aspetto Lei ritenga utile.

In attesa di un Suo cortese riscontro, Le porgo i miei più cordiali saluti.`,
    attivo: true,
  },
  {
    id: 'lib-002',
    _isLibrary: true,
    nome: 'Primo contatto acquirente — cordiale',
    canale: 'whatsapp',
    categoria: 'primo_contatto',
    destinatario: 'acquirente',
    tono: 'cordiale',
    oggetto: null,
    corpo: `Ciao {{nome}}, grazie per averci contattato per {{immobile}}! Quando preferisce posso chiamarLa per due chiacchiere e capire meglio cosa sta cercando? A presto`,
    attivo: true,
  },
  {
    id: 'lib-003',
    _isLibrary: true,
    nome: 'Primo contatto acquirente — diretto',
    canale: 'sms',
    categoria: 'primo_contatto',
    destinatario: 'acquirente',
    tono: 'diretto',
    oggetto: null,
    corpo: `Ciao {{nome}}, sono in merito a {{immobile}}. Quando può sentirci? Mi richiami al suo comodo.`,
    attivo: true,
  },
  {
    id: 'lib-004',
    _isLibrary: true,
    nome: 'Follow-up acquirente — cordiale',
    canale: 'email',
    categoria: 'follow_up',
    destinatario: 'acquirente',
    tono: 'cordiale',
    oggetto: 'Ha avuto modo di valutare l\'immobile?',
    corpo: `Buongiorno {{nome}},

Volevo capire se ha avuto occasione di riflettere sull'immobile {{immobile}} che abbiamo visto insieme. Se ha dubbi o desidera rivedere la proprietà, sono a disposizione.

Resto in attesa di un Suo riscontro.
A presto`,
    attivo: true,
  },
  {
    id: 'lib-005',
    _isLibrary: true,
    nome: 'Conferma visita acquirente — formale',
    canale: 'email',
    categoria: 'conferma_visita',
    destinatario: 'acquirente',
    tono: 'formale',
    oggetto: 'Conferma appuntamento di visita',
    corpo: `Gentile {{nome}} {{cognome}},

confermo l'appuntamento per la visita all'immobile {{immobile}} in data {{data}}. La attendo all'ingresso pochi minuti prima dell'orario concordato.

Per qualsiasi necessità mi può contattare al {{telefono}}.

Cordialmente`,
    attivo: true,
  },
  {
    id: 'lib-006',
    _isLibrary: true,
    nome: 'Promemoria visita acquirente — diretto',
    canale: 'whatsapp',
    categoria: 'promemoria_visita',
    destinatario: 'acquirente',
    tono: 'diretto',
    oggetto: null,
    corpo: `Ciao {{nome}}, le ricordo l'appuntamento di domani per {{immobile}} alle {{data}}. Confermi pure con un messaggio. Grazie!`,
    attivo: true,
  },
  {
    id: 'lib-007',
    _isLibrary: true,
    nome: 'Proposta accettata — cordiale',
    canale: 'email',
    categoria: 'proposta',
    destinatario: 'acquirente',
    tono: 'cordiale',
    oggetto: 'Ottime notizie sulla Sua proposta',
    corpo: `Buongiorno {{nome}},

ho il piacere di comunicarLe che la Sua proposta per l'immobile {{immobile}} è stata accettata dalla proprietà. Nelle prossime ore Le farò avere il calendario dei passaggi successivi (preliminare, rogito, documentazione).

Complimenti e a prestissimo!`,
    attivo: true,
  },
  {
    id: 'lib-008',
    _isLibrary: true,
    nome: 'Nuovo immobile in linea con la ricerca — urgente',
    canale: 'whatsapp',
    categoria: 'follow_up',
    destinatario: 'acquirente',
    tono: 'urgente',
    oggetto: null,
    corpo: `{{nome}}, è appena entrato in agenzia un immobile che corrisponde esattamente a quello che cerca: {{immobile}}. Sta già attirando interesse — se vuole le organizzo una visita nei prossimi due giorni. Mi confermi?`,
    attivo: true,
  },

  // ---------- VENDITORE / PROPRIETARIO ----------
  {
    id: 'lib-009',
    _isLibrary: true,
    nome: 'Primo contatto venditore — formale',
    canale: 'email',
    categoria: 'primo_contatto',
    destinatario: 'venditore_proprietario',
    tono: 'formale',
    oggetto: 'Valutazione del Suo immobile',
    corpo: `Gentile {{nome}} {{cognome}},

La ringrazio per averci contattato in merito alla vendita del Suo immobile. Sarei lieto di fissare un sopralluogo gratuito per fornirLe una valutazione di mercato accurata e illustrarLe la nostra strategia di vendita.

Resto a disposizione per concordare data e orario.

Cordiali saluti`,
    attivo: true,
  },
  {
    id: 'lib-010',
    _isLibrary: true,
    nome: 'Aggiornamento settimanale venditore — cordiale',
    canale: 'email',
    categoria: 'follow_up',
    destinatario: 'venditore_proprietario',
    tono: 'cordiale',
    oggetto: 'Aggiornamento settimanale sull\'attività di vendita',
    corpo: `Buongiorno {{nome}},

come d'accordo Le invio l'aggiornamento settimanale su {{immobile}}: numero di visualizzazioni dell'annuncio, contatti ricevuti e visite effettuate. Nei prossimi giorni procederemo con [eventuale azione: nuova campagna fotografica / promozione sui portali / open house].

Mi dica pure se ha domande.
A presto`,
    attivo: true,
  },
  {
    id: 'lib-011',
    _isLibrary: true,
    nome: 'Richiesta riduzione prezzo — diretto',
    canale: 'email',
    categoria: 'follow_up',
    destinatario: 'venditore_proprietario',
    tono: 'diretto',
    oggetto: 'Proposta di rivalutazione del prezzo',
    corpo: `Buongiorno {{nome}},

dopo le visite delle ultime settimane su {{immobile}}, il riscontro del mercato è chiaro: il prezzo attuale frena le proposte concrete. Le suggerirei un riallineamento per riportare l'immobile in zona di interesse e generare offerte serie nelle prossime due settimane.

Possiamo sentirci oggi pomeriggio?`,
    attivo: true,
  },
  {
    id: 'lib-012',
    _isLibrary: true,
    nome: 'Proposta ricevuta — urgente',
    canale: 'whatsapp',
    categoria: 'proposta',
    destinatario: 'venditore_proprietario',
    tono: 'urgente',
    oggetto: null,
    corpo: `{{nome}}, abbiamo ricevuto una proposta scritta per {{immobile}}. Le serve una decisione entro 48 ore. Quando posso passare in agenzia o videochiamarla per illustrargliela?`,
    attivo: true,
  },
  {
    id: 'lib-013',
    _isLibrary: true,
    nome: 'Conferma sopralluogo venditore — formale',
    canale: 'email',
    categoria: 'conferma_visita',
    destinatario: 'venditore_proprietario',
    tono: 'formale',
    oggetto: 'Conferma sopralluogo per valutazione',
    corpo: `Gentile {{nome}} {{cognome}},

confermo il sopralluogo presso {{immobile}} in data {{data}}. La visita durerà circa 45 minuti; Le chiederei cortesemente di avere a disposizione la documentazione catastale ed energetica, se in Suo possesso.

Cordialmente`,
    attivo: true,
  },
  {
    id: 'lib-014',
    _isLibrary: true,
    nome: 'Ringraziamento post-rogito venditore — cordiale',
    canale: 'email',
    categoria: 'ringraziamento',
    destinatario: 'venditore_proprietario',
    tono: 'cordiale',
    oggetto: 'Grazie per la fiducia',
    corpo: `Caro {{nome}},

è stato un vero piacere accompagnarLa nella vendita di {{immobile}}. La ringrazio della fiducia e della collaborazione: senza la Sua disponibilità non saremmo arrivati così rapidamente al rogito.

Resto a disposizione per qualsiasi necessità futura — e se conosce qualcuno che potrebbe aver bisogno dei nostri servizi, una Sua segnalazione sarà molto gradita.

Un caro saluto`,
    attivo: true,
  },

  // ---------- AFFITTUARIO / INQUILINO ----------
  {
    id: 'lib-015',
    _isLibrary: true,
    nome: 'Primo contatto affittuario — cordiale',
    canale: 'whatsapp',
    categoria: 'primo_contatto',
    destinatario: 'affittuario_inquilino',
    tono: 'cordiale',
    oggetto: null,
    corpo: `Ciao {{nome}}! Grazie per l'interesse verso {{immobile}}. Per organizzare la visita le servono: documento d'identità, ultime due buste paga (o equivalente) e codice fiscale. Quando preferisce passare a vederlo?`,
    attivo: true,
  },
  {
    id: 'lib-016',
    _isLibrary: true,
    nome: 'Conferma visita affittuario — formale',
    canale: 'email',
    categoria: 'conferma_visita',
    destinatario: 'affittuario_inquilino',
    tono: 'formale',
    oggetto: 'Conferma visita appartamento in locazione',
    corpo: `Gentile {{nome}} {{cognome}},

confermo l'appuntamento per la visita all'appartamento {{immobile}} in data {{data}}. Le ricordo di portare un documento d'identità in corso di validità.

A disposizione per qualsiasi chiarimento.
Cordiali saluti`,
    attivo: true,
  },
  {
    id: 'lib-017',
    _isLibrary: true,
    nome: 'Richiesta documenti affittuario — diretto',
    canale: 'email',
    categoria: 'follow_up',
    destinatario: 'affittuario_inquilino',
    tono: 'diretto',
    oggetto: 'Documenti necessari per la pratica di locazione',
    corpo: `Buongiorno {{nome}},

per procedere con la proposta di locazione di {{immobile}} ho bisogno di:
- copia documento d'identità e codice fiscale
- ultime 2 buste paga o ultimo CUD/Modello Unico
- eventuale lettera del datore di lavoro

Può inviarmi tutto via email entro 48 ore? Grazie.`,
    attivo: true,
  },
  {
    id: 'lib-018',
    _isLibrary: true,
    nome: 'Scadenza contratto inquilino — formale',
    canale: 'email',
    categoria: 'scadenza_contratto',
    destinatario: 'affittuario_inquilino',
    tono: 'formale',
    oggetto: 'Comunicazione scadenza contratto di locazione',
    corpo: `Gentile {{nome}} {{cognome}},

con la presente Le ricordo che il contratto di locazione relativo all'immobile {{immobile}} è in scadenza in data {{data}}. La invito cortesemente a comunicarci la Sua intenzione di rinnovare o di rilasciare l'unità immobiliare entro i termini contrattuali.

Resto a disposizione per concordare i passaggi successivi.

Cordialmente`,
    attivo: true,
  },
  {
    id: 'lib-019',
    _isLibrary: true,
    nome: 'Promemoria visita affittuario — diretto',
    canale: 'sms',
    categoria: 'promemoria_visita',
    destinatario: 'affittuario_inquilino',
    tono: 'diretto',
    oggetto: null,
    corpo: `Ciao {{nome}}, conferma visita {{immobile}} {{data}}. Indirizzo come da messaggio precedente. Grazie!`,
    attivo: true,
  },
  {
    id: 'lib-020',
    _isLibrary: true,
    nome: 'Proposta accettata affittuario — cordiale',
    canale: 'whatsapp',
    categoria: 'proposta',
    destinatario: 'affittuario_inquilino',
    tono: 'cordiale',
    oggetto: null,
    corpo: `{{nome}}, ottima notizia: la proprietà ha accettato la sua proposta per {{immobile}}! Ci sentiamo nelle prossime ore per fissare la firma del contratto. Complimenti!`,
    attivo: true,
  },

  // ---------- INVESTITORE ----------
  {
    id: 'lib-021',
    _isLibrary: true,
    nome: 'Primo contatto investitore — formale',
    canale: 'email',
    categoria: 'primo_contatto',
    destinatario: 'investitore',
    tono: 'formale',
    oggetto: 'Opportunità di investimento immobiliare',
    corpo: `Gentile {{nome}} {{cognome}},

La ringrazio per il Suo interesse. Sulla base del profilo di investimento condiviso, ho selezionato alcune opportunità con rendimento lordo in linea con le Sue aspettative. Sarei lieto di presentargliele in una call dedicata, includendo analisi del rendimento netto, prospettive di rivalutazione e scenari di uscita.

Quando preferisce, sono a Sua disposizione.

Cordiali saluti`,
    attivo: true,
  },
  {
    id: 'lib-022',
    _isLibrary: true,
    nome: 'Nuova opportunità investitore — urgente',
    canale: 'whatsapp',
    categoria: 'follow_up',
    destinatario: 'investitore',
    tono: 'urgente',
    oggetto: null,
    corpo: `{{nome}}, opportunità off-market: {{immobile}}, rendimento lordo stimato sopra la media zona. Già contattati altri 2 investitori — se le interessa, le mando il dossier subito. Mi dica.`,
    attivo: true,
  },
  {
    id: 'lib-023',
    _isLibrary: true,
    nome: 'Analisi di rendimento — diretto',
    canale: 'email',
    categoria: 'follow_up',
    destinatario: 'investitore',
    tono: 'diretto',
    oggetto: 'Analisi rendimento — {{immobile}}',
    corpo: `Buongiorno {{nome}},

riepilogo numeri di {{immobile}}:
- Prezzo richiesto: [importo]
- Canone potenziale mensile: [importo]
- Rendimento lordo annuo: [%]
- Spese condominiali / IMU stimate: [importo]
- Rendimento netto stimato: [%]

Allego dossier completo. Resto in attesa di un Suo feedback.`,
    attivo: true,
  },
  {
    id: 'lib-024',
    _isLibrary: true,
    nome: 'Conferma visita investitore — formale',
    canale: 'email',
    categoria: 'conferma_visita',
    destinatario: 'investitore',
    tono: 'formale',
    oggetto: 'Conferma visita immobile da reddito',
    corpo: `Gentile {{nome}} {{cognome}},

confermo l'appuntamento per la visita all'immobile {{immobile}} in data {{data}}. Porterò con me la documentazione catastale, l'attestato di prestazione energetica e l'analisi di rendimento aggiornata.

A disposizione per qualsiasi approfondimento.
Cordialmente`,
    attivo: true,
  },
  {
    id: 'lib-025',
    _isLibrary: true,
    nome: 'Aggiornamento portafoglio investitore — cordiale',
    canale: 'email',
    categoria: 'follow_up',
    destinatario: 'investitore',
    tono: 'cordiale',
    oggetto: 'Aggiornamento mercato e portafoglio',
    corpo: `Buongiorno {{nome}},

Le invio l'aggiornamento mensile sul mercato della zona di Suo interesse: andamento prezzi, canoni medi e nuove opportunità entrate in agenzia. Se desidera approfondire qualcuno degli immobili in elenco, mi faccia sapere e organizzo una visita.

A presto`,
    attivo: true,
  },

  // ---------- TRASVERSALI ----------
  {
    id: 'lib-026',
    _isLibrary: true,
    nome: 'Auguri di Buone Feste — cordiale',
    canale: 'whatsapp',
    categoria: 'auguri',
    destinatario: 'acquirente',
    tono: 'cordiale',
    oggetto: null,
    corpo: `Ciao {{nome}}, ne approfitto per augurarLe Buone Feste e un sereno inizio anno. È stato un piacere lavorare insieme — a presto!`,
    attivo: true,
  },
  {
    id: 'lib-027',
    _isLibrary: true,
    nome: 'Ringraziamento referenza — formale',
    canale: 'email',
    categoria: 'ringraziamento',
    destinatario: 'venditore_proprietario',
    tono: 'formale',
    oggetto: 'Un sentito ringraziamento',
    corpo: `Gentile {{nome}} {{cognome}},

desidero ringraziarLa per averci segnalato un Suo conoscente. Le segnalazioni sono per noi il riconoscimento più importante e ci impegniamo perché ogni cliente da Lei indicato riceva la stessa attenzione che abbiamo riservato a Lei.

Cordialmente`,
    attivo: true,
  },
  {
    id: 'lib-028',
    _isLibrary: true,
    nome: 'Recall lead freddo — diretto',
    canale: 'sms',
    categoria: 'follow_up',
    destinatario: 'acquirente',
    tono: 'diretto',
    oggetto: null,
    corpo: `Ciao {{nome}}, sono ancora alla ricerca dell'immobile giusto per lei? Mi dica un sì/no così aggiorno la sua scheda. Grazie.`,
    attivo: true,
  },
];
