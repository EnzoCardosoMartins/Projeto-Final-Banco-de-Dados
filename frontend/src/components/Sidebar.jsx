import React from 'react';
import {
  ShieldAlert,
  LayoutDashboard,
  BellRing,
  Flame,
  Server,
  Building2,
  Users,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', desc: 'View Críticos', icon: LayoutDashboard },
  { id: 'alertas', label: 'Alertas', desc: 'Triagem e Promoção', icon: BellRing },
  { id: 'incidentes', label: 'Incidentes', desc: 'Resposta & BLOBs', icon: Flame },
  { id: 'ativos', label: 'Ativos & Vulnerabilidades', desc: 'Inventário & CVEs', icon: Server },
  { id: 'organizacoes', label: 'Organizações', desc: 'Clientes Monitorados', icon: Building2 },
  { id: 'equipes', label: 'Equipes & Analistas', desc: 'N1, N2 e N3/CSIRT', icon: Users },
];

export function Sidebar({ activePage, onSelect, mobileOpen, onCloseMobile }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-soc-border bg-soc-panel transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-soc-border px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400 ring-1 ring-sky-500/40">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide text-white">SOC BRASIL</p>
            <p className="text-xs text-slate-400">Gestão de Incidentes</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                  active
                    ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-sky-400' : 'text-slate-400'}`} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.label}</p>
                  <p className="truncate text-[11px] text-slate-400">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-soc-border p-4">
          <div className="rounded-lg bg-slate-900/80 p-3 text-xs text-slate-400">
            <p className="font-semibold text-slate-300">UnB • Banco de Dados</p>
            <p className="mt-1">MySQL 8.0 + FastAPI DAO + React</p>
          </div>
        </div>
      </aside>
    </>
  );
}
