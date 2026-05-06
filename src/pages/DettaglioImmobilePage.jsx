import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Immobile, Cliente } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import DettaglioImmobile from '@/components/immobili/DettaglioImmobile';
import FormImmobile from '@/components/immobili/FormImmobile';

export default function DettaglioImmobilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [immobile, setImmobile] = useState(null);
  const [proprietario, setProprietario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const carica = async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const data = await Immobile.get(id);
      setImmobile(data);
      if (data?.proprietario_id) {
        Cliente.get(data.proprietario_id).then(setProprietario).catch(() => setProprietario(null));
      } else {
        setProprietario(null);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carica(); }, [id]);

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 animate-pulse">
        <div className="h-8 w-64 bg-muted rounded mb-4" />
        <div className="h-96 bg-card rounded-xl" />
      </div>
    );
  }

  if (notFound || !immobile) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <Button variant="ghost" size="sm" onClick={() => navigate('/immobili')}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Indietro
        </Button>
        <p className="mt-6 text-muted-foreground font-inter">Immobile non trovato.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
      <Button variant="ghost" size="sm" asChild className="mb-4">
        <Link to="/immobili"><ArrowLeft className="w-4 h-4 mr-1" /> Tutti gli immobili</Link>
      </Button>
      <div className="bg-card rounded-xl border border-border shadow-card p-6">
        <DettaglioImmobile
          immobile={immobile}
          proprietario={proprietario}
          onEdit={() => setShowForm(true)}
        />
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl">Modifica Immobile</DialogTitle>
          </DialogHeader>
          <FormImmobile
            immobile={immobile}
            onSave={() => { setShowForm(false); carica(); }}
            onClose={() => setShowForm(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
