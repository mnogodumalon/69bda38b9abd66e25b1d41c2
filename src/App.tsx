import { HashRouter, Routes, Route } from 'react-router-dom';
import { ActionsProvider } from '@/context/ActionsContext';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import PersonenPage from '@/pages/PersonenPage';
import EinkaufsartikelPage from '@/pages/EinkaufsartikelPage';
import EinkaufslistePage from '@/pages/EinkaufslistePage';

export default function App() {
  return (
    <HashRouter>
      <ActionsProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="personen" element={<PersonenPage />} />
            <Route path="einkaufsartikel" element={<EinkaufsartikelPage />} />
            <Route path="einkaufsliste" element={<EinkaufslistePage />} />
            <Route path="admin" element={<AdminPage />} />
          </Route>
        </Routes>
      </ActionsProvider>
    </HashRouter>
  );
}
