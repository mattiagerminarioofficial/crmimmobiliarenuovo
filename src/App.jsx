import { Toaster } from '@/components/ui/toaster';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/layout/Layout';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Dashboard from '@/pages/Dashboard';
import Clienti from '@/pages/Clienti';
import Immobili from '@/pages/Immobili';
import DettaglioImmobilePage from '@/pages/DettaglioImmobilePage';
import Contratti from '@/pages/Contratti';
import Calendario from '@/pages/Calendario';
import Messaggi from '@/pages/Messaggi';
import Cartelle from '@/pages/Cartelle';
import Progetti from '@/pages/Progetti';
import Impostazioni from '@/pages/Impostazioni';
import MappaImmobili from '@/pages/MappaImmobili';
import AnalisiFinanziaria from '@/pages/AnalisiFinanziaria';

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/clienti" element={<Clienti />} />
                <Route path="/immobili" element={<Immobili />} />
                <Route path="/immobili/:id" element={<DettaglioImmobilePage />} />
                <Route path="/contratti" element={<Contratti />} />
                <Route path="/calendario" element={<Calendario />} />
                <Route path="/messaggi" element={<Messaggi />} />
                <Route path="/cartelle" element={<Cartelle />} />
                <Route path="/progetti" element={<Progetti />} />
                <Route path="/impostazioni" element={<Impostazioni />} />
                <Route path="/mappa" element={<MappaImmobili />} />
                <Route path="/analisi" element={<AnalisiFinanziaria />} />
              </Route>
            </Route>

            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
