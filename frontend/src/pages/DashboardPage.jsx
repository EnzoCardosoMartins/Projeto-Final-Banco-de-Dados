import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  Building2,
  Database,
  ExternalLink,
  FileSearch,
  RefreshCw,
  ServerCrash,
  ShieldAlert,
} from 'lucide-react';
import { api, formatDateTime } from '../services/api';
import { SeveridadeBadge, StatusBadge } from '../components/Badges';

export function DashboardPage({ onOpenIncidente }) {
  const [criticos, setCriticos] = useState([]);
  const [resumo, setResumo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  async function carregar() {
    setLoading(true);
    setErro('');
    try {
      const [listaCriticos, kpis] = await Promise.all([
        api.getDashboardCriticos(),
        api.getDashboardResumo(),
      ]);
      setCriticos(listaCriticos);
      setResumo(kpis);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const cards = [
    {
      label: 'Incidentes Críticos/Altos',
      value: resumo?.incidentes_criticos_altos ?? '—',
      icon: ShieldAlert,
      accent: 'text-rose-400 bg-rose-500/15',
    },
    {
      label: 'Alertas Pendentes',
      value: resumo?.alertas_pendentes ?? '—',
      icon: BellRing,
      accent: 'text-amber-400 bg-amber-500/15',
    },
    {
      label: 'Ativos Isolados',
      value: resumo?.ativos_isolados ?? '—',
      icon: ServerCrash,
      accent: 'text-orange-400 bg-orange-500/15',
    },
    {
      label: 'CVEs Pendentes em Ativos',
      value: resumo?.vulnerabilidades_pendentes ?? '—',
      icon: AlertTriangle,
      accent: 'text-sky-400 bg-sky-500/15',
    },
    {
      label: 'Evidências Forenses (BLOB)',
      value: resumo?.total_evidencias ?? '—',
      icon: FileSearch,
      accent: 'text-indigo-400 bg-indigo-500/15',
    },
    {
      label: 'Organizações Monitoradas',
      value: resumo?.total_organizacoes ?? '—',
      icon: Building2,
      accent: 'text-emerald-400 bg-emerald-500/15',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Painel Operacional SOC</h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitoramento em tempo real alimentado pela view SQL{' '}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">
              vw_incidentes_criticos_abertos
            </code>
          </p>
        </div>
        <button type="button" onClick={carregar} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Atualizar
        </button>
      </div>

      {erro && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
          {erro}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="flex items-center justify-between rounded-xl border border-soc-border bg-soc-card p-5"
            >
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {c.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-white">{c.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.accent}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-soc-border bg-soc-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-soc-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-sky-400" />
            <h2 className="text-base font-semibold text-white">
              Incidentes Críticos e Altos em Aberto
            </h2>
          </div>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
            {criticos.length} ocorrência(s) ativa(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-soc-border bg-slate-900/60 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Incidente</th>
                <th className="px-5 py-3">Organização</th>
                <th className="px-5 py-3">Equipe Responsável</th>
                <th className="px-5 py-3">Severidade</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-center">Ativos</th>
                <th className="px-5 py-3 text-center">Evidências</th>
                <th className="px-5 py-3">Abertura</th>
                <th className="px-5 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border">
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-5 py-8 text-center text-slate-400">
                    Carregando incidentes da view...
                  </td>
                </tr>
              ) : criticos.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-5 py-8 text-center text-slate-400">
                    Nenhum incidente crítico ou alto em aberto no momento.
                  </td>
                </tr>
              ) : (
                criticos.map((item) => (
                  <tr key={item.id_incidente} className="hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-400">
                      #{item.id_incidente}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-white">{item.titulo}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                        {item.descricao}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-200">{item.nome_organizacao}</p>
                      <p className="text-xs text-slate-500">{item.cnpj_organizacao}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-200">{item.nome_equipe}</p>
                      <p className="text-xs text-sky-400">{item.nivel_equipe}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <SeveridadeBadge value={item.severidade} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={item.status} />
                    </td>
                    <td className="px-5 py-3.5 text-center font-semibold text-slate-200">
                      {item.total_ativos_afetados}
                    </td>
                    <td className="px-5 py-3.5 text-center font-semibold text-slate-200">
                      {item.total_evidencias}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-400">
                      {formatDateTime(item.data_abertura)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenIncidente(item.id_incidente)}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:bg-sky-500/25"
                      >
                        Abrir
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
