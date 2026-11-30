import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, formatDateTime } from '../services/api';
import { SeveridadeBadge, StatusBadge } from '../components/Badges';
import { Modal } from '../components/Modal';

const SEVERIDADES = ['Baixa', 'Média', 'Alta', 'Crítica'];
const STATUS_ALERTA = ['Novo', 'Em Triagem', 'Convertido', 'Falso Positivo', 'Resolvido'];

export function AlertasPage({ onIncidentePromovido }) {
  const [alertas, setAlertas] = useState([]);
  const [acessos, setAcessos] = useState([]);
  const [organizacoes, setOrganizacoes] = useState([]);
  const [equipes, setEquipes] = useState([]);
  const [analistas, setAnalistas] = useState([]);
  const [ativos, setAtivos] = useState([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  // Modal CRUD Alerta
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    id_acesso: '',
    tipo: '',
    descricao: '',
    severidade: 'Alta',
    status: 'Novo',
  });

  // Modal Promover Alerta (Transação Multi-tabela)
  const [promoverAlertaObj, setPromoverAlertaObj] = useState(null);
  const [promoverForm, setPromoverForm] = useState({
    id_organizacao: '',
    id_equipe_responsavel: '',
    titulo: '',
    descricao: '',
    severidade: 'Alta',
    id_ativos: [],
    id_analista: '',
    tipo_acao: 'Triagem e Contenção Inicial',
    descricao_acao: 'Alerta confirmado na triagem e promovido para incidente com resposta iniciada.',
    resultado_acao: 'Em andamento',
  });

  async function carregar() {
    setLoading(true);
    setErro('');
    try {
      const [als, acs, orgs, eqs, ans, ats] = await Promise.all([
        api.getAlertas(filtroStatus || undefined),
        api.getAcessos(),
        api.getOrganizacoes(),
        api.getEquipes(),
        api.getAnalistas(),
        api.getAtivos(),
      ]);
      setAlertas(als);
      setAcessos(acs);
      setOrganizacoes(orgs);
      setEquipes(eqs);
      setAnalistas(ans);
      setAtivos(ats);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [filtroStatus]);

  function abrirNovo() {
    setEditId(null);
    setForm({
      id_acesso: '',
      tipo: '',
      descricao: '',
      severidade: 'Alta',
      status: 'Novo',
    });
    setModalOpen(true);
  }

  function abrirEdicao(alerta) {
    setEditId(alerta.id_alerta);
    setForm({
      id_acesso: alerta.id_acesso ?? '',
      tipo: alerta.tipo || '',
      descricao: alerta.descricao || '',
      severidade: alerta.severidade,
      status: alerta.status,
    });
    setModalOpen(true);
  }

  async function salvarAlerta(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = {
        id_acesso: form.id_acesso ? Number(form.id_acesso) : null,
        tipo: form.tipo,
        descricao: form.descricao,
        severidade: form.severidade,
        status: form.status,
      };
      if (editId) {
        await api.updateAlerta(editId, payload);
        setSucesso('Alerta atualizado com sucesso.');
      } else {
        await api.createAlerta(payload);
        setSucesso('Alerta cadastrado com sucesso.');
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluirAlerta(id) {
    if (!window.confirm('Deseja realmente excluir este alerta?')) return;
    setErro('');
    try {
      await api.deleteAlerta(id);
      setSucesso('Alerta excluído.');
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  function abrirPromocao(alerta) {
    const orgId = alerta.id_organizacao_sugerida || organizacoes[0]?.id_organizacao || '';
    const eqId = equipes[1]?.id_equipe || equipes[0]?.id_equipe || '';
    const analistaId = analistas[0]?.id_analista || '';
    setPromoverAlertaObj(alerta);
    setPromoverForm({
      id_organizacao: String(orgId),
      id_equipe_responsavel: String(eqId),
      titulo: `Incidente: ${alerta.tipo || 'Alerta de Segurança'} (#${alerta.id_alerta})`,
      descricao: alerta.descricao || '',
      severidade: alerta.severidade,
      id_ativos: [],
      id_analista: String(analistaId),
      tipo_acao: 'Triagem e Contenção Inicial',
      descricao_acao:
        'Alerta validado pelo analista e promovido formalmente para incidente com abertura de resposta.',
      resultado_acao: 'Em andamento',
    });
  }

  function toggleAtivoPromocao(idAtivo) {
    setPromoverForm((prev) => {
      const exists = prev.id_ativos.includes(idAtivo);
      return {
        ...prev,
        id_ativos: exists
          ? prev.id_ativos.filter((x) => x !== idAtivo)
          : [...prev.id_ativos, idAtivo],
      };
    });
  }

  async function confirmarPromocao(e) {
    e.preventDefault();
    if (!promoverAlertaObj) return;
    setErro('');
    try {
      const novoIncidente = await api.promoverAlerta(promoverAlertaObj.id_alerta, {
        id_organizacao: Number(promoverForm.id_organizacao),
        id_equipe_responsavel: Number(promoverForm.id_equipe_responsavel),
        titulo: promoverForm.titulo,
        descricao: promoverForm.descricao,
        severidade: promoverForm.severidade,
        id_ativos: promoverForm.id_ativos,
        id_analista: Number(promoverForm.id_analista),
        tipo_acao: promoverForm.tipo_acao,
        descricao_acao: promoverForm.descricao_acao,
        resultado_acao: promoverForm.resultado_acao,
      });
      setPromoverAlertaObj(null);
      setSucesso(
        `Alerta #${promoverAlertaObj.id_alerta} promovido em transação única para o Incidente #${novoIncidente.id_incidente} (Status: ${novoIncidente.status}).`
      );
      await carregar();
      if (onIncidentePromovido) {
        onIncidentePromovido(novoIncidente.id_incidente);
      }
    } catch (err) {
      setErro(err.message);
    }
  }

  const ativosDaOrgSelecionada = ativos.filter(
    (a) => !promoverForm.id_organizacao || String(a.id_organizacao) === String(promoverForm.id_organizacao)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Alertas de Segurança</h1>
          <p className="mt-1 text-sm text-slate-400">
            Triagem de alertas do SIEM com promoção transacional para Incidente (4 tabelas em 1 transação)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="input-soc w-44"
          >
            <option value="">Todos os status</option>
            {STATUS_ALERTA.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button type="button" onClick={abrirNovo} className="btn-primary">
            <Plus className="h-4 w-4" />
            Novo Alerta
          </button>
        </div>
      </div>

      {erro && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
          {erro}
        </div>
      )}
      {sucesso && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          {sucesso}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-soc-border bg-soc-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-soc-border bg-slate-900/60 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Tipo e Descrição</th>
                <th className="px-4 py-3">Acesso Relacionado</th>
                <th className="px-4 py-3">Severidade</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Data/Hora</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Carregando alertas...
                  </td>
                </tr>
              ) : alertas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Nenhum alerta encontrado.
                  </td>
                </tr>
              ) : (
                alertas.map((al) => {
                  const podePromover = al.status === 'Novo' || al.status === 'Em Triagem';
                  return (
                    <tr key={al.id_alerta} className="hover:bg-slate-800/40">
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-400">
                        #{al.id_alerta}
                      </td>
                      <td className="max-w-md px-4 py-3.5">
                        <p className="font-medium text-white">{al.tipo || 'Alerta Genérico'}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{al.descricao}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-300">
                        {al.id_acesso ? (
                          <div>
                            <p className="font-medium text-slate-200">{al.acesso_sistema}</p>
                            <p className="text-slate-400">
                              {al.acesso_usuario} • {al.acesso_ip}
                            </p>
                            {al.nome_organizacao_sugerida && (
                              <p className="text-sky-400">{al.nome_organizacao_sugerida}</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500">Sem vínculo direto</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <SeveridadeBadge value={al.severidade} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge value={al.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
                        {formatDateTime(al.data_hora)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {podePromover && (
                            <button
                              type="button"
                              onClick={() => abrirPromocao(al)}
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/40 transition hover:bg-amber-500/30"
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                              Promover para Incidente
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => abrirEdicao(al)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                            title="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => excluirAlerta(al.id_alerta)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Criar/Editar Alerta */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? `Editar Alerta #${editId}` : 'Novo Alerta de Segurança'}
      >
        <form onSubmit={salvarAlerta} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Tipo do Alerta</label>
              <input
                type="text"
                required
                className="input-soc"
                placeholder="Ex.: Força Bruta, DNS Tunneling, Phishing"
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Severidade</label>
              <select
                className="input-soc"
                value={form.severidade}
                onChange={(e) => setForm({ ...form, severidade: e.target.value })}
              >
                {SEVERIDADES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Status</label>
              <select
                className="input-soc"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {STATUS_ALERTA.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Acesso Origem (opcional)
              </label>
              <select
                className="input-soc"
                value={form.id_acesso}
                onChange={(e) => setForm({ ...form, id_acesso: e.target.value })}
              >
                <option value="">Nenhum</option>
                {acessos.map((ac) => (
                  <option key={ac.id_acesso} value={ac.id_acesso}>
                    #{ac.id_acesso} — {ac.sistema} ({ac.usuario} / {ac.ip})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Descrição</label>
            <textarea
              rows={3}
              required
              className="input-soc"
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Alerta
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Promover Alerta para Incidente */}
      <Modal
        open={Boolean(promoverAlertaObj)}
        onClose={() => setPromoverAlertaObj(null)}
        title={`Promover Alerta #${promoverAlertaObj?.id_alerta || ''} para Incidente`}
        subtitle="Transação atômica: cria Incidente, vincula Ativos, atualiza Alerta para 'Convertido' e registra Ação de Resposta inicial."
        size="xl"
      >
        <form onSubmit={confirmarPromocao} className="space-y-4">
          {promoverForm.severidade === 'Crítica' && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <strong>Trigger ativa no MySQL:</strong> Como a severidade selecionada é{' '}
              <strong>Crítica</strong>, a trigger <code>trg_escalar_incidente_critico_bi</code>{' '}
              definirá automaticamente o status como <strong>Escalado</strong> e atribuirá a equipe{' '}
              <strong>N3 - CSIRT/Especialista</strong>.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Organização</label>
              <select
                required
                className="input-soc"
                value={promoverForm.id_organizacao}
                onChange={(e) =>
                  setPromoverForm({ ...promoverForm, id_organizacao: e.target.value, id_ativos: [] })
                }
              >
                <option value="">Selecione...</option>
                {organizacoes.map((o) => (
                  <option key={o.id_organizacao} value={o.id_organizacao}>
                    {o.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Equipe Responsável Inicial
              </label>
              <select
                required
                className="input-soc"
                value={promoverForm.id_equipe_responsavel}
                onChange={(e) =>
                  setPromoverForm({ ...promoverForm, id_equipe_responsavel: e.target.value })
                }
              >
                {equipes.map((eq) => (
                  <option key={eq.id_equipe} value={eq.id_equipe}>
                    {eq.nome} ({eq.nivel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Título do Incidente
              </label>
              <input
                type="text"
                required
                className="input-soc"
                value={promoverForm.titulo}
                onChange={(e) => setPromoverForm({ ...promoverForm, titulo: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Severidade</label>
              <select
                className="input-soc"
                value={promoverForm.severidade}
                onChange={(e) => setPromoverForm({ ...promoverForm, severidade: e.target.value })}
              >
                {SEVERIDADES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Descrição do Incidente
            </label>
            <textarea
              rows={2}
              className="input-soc"
              value={promoverForm.descricao}
              onChange={(e) => setPromoverForm({ ...promoverForm, descricao: e.target.value })}
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-300">
              Ativos Afetados (tabela N:M Incidente_Ativo)
            </label>
            <div className="grid max-h-36 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-soc-border bg-slate-900/60 p-3 sm:grid-cols-2">
              {ativosDaOrgSelecionada.length === 0 ? (
                <p className="text-xs text-slate-500">Nenhum ativo cadastrado para esta organização.</p>
              ) : (
                ativosDaOrgSelecionada.map((a) => (
                  <label
                    key={a.id_ativo}
                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    <input
                      type="checkbox"
                      checked={promoverForm.id_ativos.includes(a.id_ativo)}
                      onChange={() => toggleAtivoPromocao(a.id_ativo)}
                      className="rounded border-slate-600 bg-slate-800 text-sky-500"
                    />
                    <span className="font-medium">{a.nome}</span>
                    <span className="text-slate-400">({a.ip})</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="rounded-lg border border-soc-border bg-slate-900/40 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Ação de Resposta Inicial (registrada na mesma transação)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Analista Responsável</label>
                <select
                  required
                  className="input-soc"
                  value={promoverForm.id_analista}
                  onChange={(e) => setPromoverForm({ ...promoverForm, id_analista: e.target.value })}
                >
                  {analistas.map((an) => (
                    <option key={an.id_analista} value={an.id_analista}>
                      {an.nome} ({an.nome_equipe})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Tipo da Ação</label>
                <input
                  type="text"
                  required
                  className="input-soc"
                  value={promoverForm.tipo_acao}
                  onChange={(e) => setPromoverForm({ ...promoverForm, tipo_acao: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Descrição da Ação</label>
              <input
                type="text"
                required
                className="input-soc"
                value={promoverForm.descricao_acao}
                onChange={(e) =>
                  setPromoverForm({ ...promoverForm, descricao_acao: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPromoverAlertaObj(null)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              <ArrowUpRight className="h-4 w-4" />
              Confirmar Promoção Transacional
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
