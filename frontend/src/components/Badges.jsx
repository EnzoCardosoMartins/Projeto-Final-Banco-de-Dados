import React from 'react';

const SEVERIDADE_STYLES = {
  Crítica: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  Alta: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  Média: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Baixa: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
};

const STATUS_STYLES = {
  // Incidente
  Aberto: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'Em Investigação': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  Contido: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Escalado: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  Encerrado: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  // Alerta
  Novo: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  'Em Triagem': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Convertido: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'Falso Positivo': 'bg-slate-600/30 text-slate-300 border-slate-500/40',
  Resolvido: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  // Ativo
  Ativo: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  Isolado: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  'Em Manutenção': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Desativado: 'bg-slate-600/30 text-slate-400 border-slate-500/40',
  // Correção
  Pendente: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  Mitigada: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Corrigida: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
};

export function SeveridadeBadge({ value }) {
  const cls = SEVERIDADE_STYLES[value] || 'bg-slate-700 text-slate-200 border-slate-600';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {value}
    </span>
  );
}

export function StatusBadge({ value }) {
  const cls = STATUS_STYLES[value] || 'bg-slate-700 text-slate-200 border-slate-600';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {value}
    </span>
  );
}
