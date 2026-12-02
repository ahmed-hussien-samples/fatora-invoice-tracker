import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import LocaleLayout from './LocaleLayout';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import ClientNew from './pages/ClientNew';
import ClientView from './pages/ClientView';
import ClientEdit from './pages/ClientEdit';
import Invoices from './pages/Invoices';
import InvoiceNew from './pages/InvoiceNew';
import InvoiceView from './pages/InvoiceView';
import InvoiceEdit from './pages/InvoiceEdit';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Routes>
        <Route path="/" element={<Navigate to="/en" replace />} />
        <Route path="/:locale" element={<LocaleLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="clients" element={<Clients />} />
          <Route path="clients/new" element={<ClientNew />} />
          <Route path="clients/view" element={<ClientView />} />
          <Route path="clients/edit" element={<ClientEdit />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="invoices/new" element={<InvoiceNew />} />
          <Route path="invoices/view" element={<InvoiceView />} />
          <Route path="invoices/edit" element={<InvoiceEdit />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
