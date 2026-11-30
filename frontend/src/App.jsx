import React, { useState } from 'react';
import { Menu, ShieldAlert } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { AlertasPage } from './pages/AlertasPage';
import { IncidentesPage } from './pages/IncidentesPage';
import { AtivosVulnerabilidadesPage } from './pages/AtivosVulnerabilidadesPage';
import { OrganizacoesPage } from './pages/OrganizacoesPage';
import { EquipesAnalistasPage } from './pages/EquipesAnalistasPage';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedIncidenteId, setSelectedIncidenteId] = useState(null);

  function abrirIncidente(id) {
    setSelectedIncidenteId(id);
    setActivePage('incidentes');
  }

  return (
    <div className="flex min-h-screen bg-soc-bg text-slate-100">
      <Sidebar
        activePage={activePage}
        onSelect={(page) => {
          setActivePage(page);
          if (page !== 'incidentes') setSelectedIncidenteId(null);
        }}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-soc-border bg-soc-panel px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-sky-400" />
            <span className="text-sm font-bold text-white">SOC BRASIL</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {activePage === 'dashboard' && <DashboardPage onOpenIncidente={abrirIncidente} />}
          {activePage === 'alertas' && <AlertasPage onIncidentePromovido={abrirIncidente} />}
          {activePage === 'incidentes' && (
            <IncidentesPage
              initialSelectedId={selectedIncidenteId}
              onClearInitialSelected={() => setSelectedIncidenteId(null)}
            />
          )}
          {activePage === 'ativos' && <AtivosVulnerabilidadesPage />}
          {activePage === 'organizacoes' && <OrganizacoesPage />}
          {activePage === 'equipes' && <EquipesAnalistasPage />}
        </main>
      </div>
    </div>
  );
}
