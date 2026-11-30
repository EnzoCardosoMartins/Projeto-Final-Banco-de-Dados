import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  History,
  Image as ImageIcon,
  Link2,
  Pencil,
  Plus,
  Server,
  ShieldCheck,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { api, formatBytes, formatDateTime } from '../services/api';
import { SeveridadeBadge, StatusBadge } from '../components/Badges';
import { Modal } from '../components/Modal';

const SEVERIDADES = ['Baixa', 'Média', 'Alta', 'Crítica'];
const STATUS_INCIDENTE = ['Aberto', 'Em Investigação', 'Contido', 'Escalado', 'Encerrado'];

export function IncidentesPage({ initialSelectedId, onClearInitialSelected }) {
  const [incidentes, setIncidentes] = useState([]);
  const [organizacoes, setOrganizacoes] = useState([]);
  const [equipes, setEquipes] = useState([]);
  const [analistas, setAnalistas] = useState([]);
  const [ativos, setAtivos] = useState([]);
  const [selectedId, setSelectedId] = useState(initialSelectedId || null);
  const [detalhe, setDetalhe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  // Modal Criar/Editar Incidente
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    id_organizacao: '',
    id_equipe_responsavel: '',
    titulo: '',
    descricao: '',
    status: 'Aberto',
    severidade: 'Alta',
    licoes_aprendidas: '',
  });

  // Modal Encerrar via Procedure
  const [encerrarOpen, setEncerrarOpen] = useState(false);
  const [encerrarForm, setEncerrarForm] = useState({
    id_analista: '',
    licoes_aprendidas: '',
  });

  // Form Ação de Resposta
  const [acaoForm, setAcaoForm] = useState({
    id_analista: '',
    tipo: '',
    descricao: '',
    resultado: '',
    equipes_ids: [],
  });

  // Form Upload Evidência BLOB
  const [evForm, setEvForm] = useState({
    id_analista: '',
    descricao: '',
    arquivo: null,
  });
  const [previewEv, setPreviewEv] = useState(null);

  // Vincular Ativo
  const [novoAtivoId, setNovoAtivoId] = useState('');

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
      if (onClearInitialSelected) onClearInitialSelected();
    }
  }, [initialSelectedId]);

  async function carregarBase() {
    setLoading(true);
    setErro('');
    try {
      const [incs, orgs, eqs, ans, ats] = await Promise.all([
        api.getIncidentes(),
        api.getOrganizacoes(),
        api.getEquipes(),
        api.getAnalistas(),
        api.getAtivos(),
      ]);
      setIncidentes(incs);
      setOrganizacoes(orgs);
      setEquipes(eqs);
      setAnalistas(ans);
      setAtivos(ats);
      if (ans.length > 0) {
        setAcaoForm((p) => ({ ...p, id_analista: p.id_analista || String(ans[0].id_analista) }));
        setEvForm((p) => ({ ...p, id_analista: p.id_analista || String(ans[0].id_analista) }));
        setEncerrarForm((p) => ({
          ...p,
          id_analista: p.id_analista || String(ans[0].id_analista),
        }));
      }
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function carregarDetalhe(id) {
    if (!id) {
      setDetalhe(null);
      return;
    }
    setErro('');
    try {
      const data = await api.getIncidenteDetalhe(id);
      setDetalhe(data);
    } catch (e) {
      setErro(e.message);
      setSelectedId(null);
    }
  }

  useEffect(() => {
    carregarBase();
  }, []);

  useEffect(() => {
    carregarDetalhe(selectedId);
  }, [selectedId]);

  function abrirNovo() {
    setEditId(null);
    setForm({
      id_organizacao: String(organizacoes[0]?.id_organizacao || ''),
      id_equipe_responsavel: String(equipes[0]?.id_equipe || ''),
      titulo: '',
      descricao: '',
      status: 'Aberto',
      severidade: 'Alta',
      licoes_aprendidas: '',
    });
    setModalOpen(true);
  }

  function abrirEdicao(inc) {
    setEditId(inc.id_incidente);
    setForm({
      id_organizacao: String(inc.id_organizacao),
      id_equipe_responsavel: String(inc.id_equipe_responsavel),
      titulo: inc.titulo,
      descricao: inc.descricao || '',
      status: inc.status,
      severidade: inc.severidade,
      licoes_aprendidas: inc.licoes_aprendidas || '',
    });
    setModalOpen(true);
  }

  async function salvarIncidente(e) {
    e.preventDefault();
    setErro('');
    try {
      if (editId) {
        await api.updateIncidente(editId, {
          id_organizacao: Number(form.id_organizacao),
          id_alerta: detalhe?.id_alerta ?? null,
          id_equipe_responsavel: Number(form.id_equipe_responsavel),
          titulo: form.titulo,
          descricao: form.descricao,
          status: form.status,
          severidade: form.severidade,
          licoes_aprendidas: form.licoes_aprendidas || null,
        });
        setSucesso('Incidente atualizado com sucesso.');
      } else {
        const criado = await api.createIncidente({
          id_organizacao: Number(form.id_organizacao),
          id_alerta: null,
          id_equipe_responsavel: Number(form.id_equipe_responsavel),
          titulo: form.titulo,
          descricao: form.descricao,
          status: form.status,
          severidade: form.severidade,
          id_ativos: [],
        });
        setSucesso(
          criado.severidade === 'Crítica'
            ? `Incidente #${criado.id_incidente} criado! Trigger escalou automaticamente para "${criado.nome_equipe}" com status "${criado.status}".`
            : `Incidente #${criado.id_incidente} criado e auditado pela trigger.`
        );
        setSelectedId(criado.id_incidente);
      }
      setModalOpen(false);
      await carregarBase();
      if (selectedId) await carregarDetalhe(selectedId);
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluirIncidente(id) {
    if (!window.confirm('Excluir este incidente removerá também suas evidências, ações e histórico. Continuar?')) {
      return;
    }
    setErro('');
    try {
      await api.deleteIncidente(id);
      if (selectedId === id) {
        setSelectedId(null);
        setDetalhe(null);
      }
      setSucesso('Incidente excluído.');
      await carregarBase();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function adicionarAtivo(e) {
    e.preventDefault();
    if (!novoAtivoId || !detalhe) return;
    setErro('');
    try {
      const updated = await api.vincularAtivoIncidente(detalhe.id_incidente, Number(novoAtivoId));
      setDetalhe(updated);
      setNovoAtivoId('');
      setSucesso('Ativo vinculado ao incidente.');
      await carregarBase();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function removerAtivo(idAtivo) {
    if (!detalhe) return;
    setErro('');
    try {
      const updated = await api.desvincularAtivoIncidente(detalhe.id_incidente, idAtivo);
      setDetalhe(updated);
      await carregarBase();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function adicionarAcao(e) {
    e.preventDefault();
    if (!detalhe) return;
    setErro('');
    try {
      await api.createAcaoResposta({
        id_incidente: detalhe.id_incidente,
        id_analista: Number(acaoForm.id_analista),
        tipo: acaoForm.tipo,
        descricao: acaoForm.descricao,
        resultado: acaoForm.resultado,
        equipes_ids: acaoForm.equipes_ids,
      });
      setAcaoForm((p) => ({ ...p, tipo: '', descricao: '', resultado: '', equipes_ids: [] }));
      setSucesso('Ação de resposta registrada.');
      await carregarDetalhe(detalhe.id_incidente);
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluirAcao(idAcao) {
    if (!detalhe) return;
    try {
      await api.deleteAcaoResposta(idAcao);
      await carregarDetalhe(detalhe.id_incidente);
    } catch (err) {
      setErro(err.message);
    }
  }

  async function enviarEvidencia(e) {
    e.preventDefault();
    if (!detalhe || !evForm.arquivo) {
      setErro('Selecione um arquivo (imagem ou PDF) para enviar.');
      return;
    }
    setErro('');
    try {
      const fd = new FormData();
      fd.append('id_incidente', String(detalhe.id_incidente));
      fd.append('id_analista', String(evForm.id_analista));
      fd.append('descricao', evForm.descricao);
      fd.append('arquivo', evForm.arquivo);
      const created = await api.uploadEvidencia(fd);
      setEvForm((p) => ({ ...p, descricao: '', arquivo: null }));
      const fileInput = document.getElementById('evidencia-file-input');
      if (fileInput) fileInput.value = '';
      setSucesso(
        `Evidência "${created.nome_arquivo}" salva como LONGBLOB no MySQL (SHA-256: ${created.hash_arquivo.slice(0, 16)}...).`
      );
      await carregarDetalhe(detalhe.id_incidente);
      await carregarBase();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluirEvidencia(idEv) {
    if (!detalhe) return;
    try {
      await api.deleteEvidencia(idEv);
      await carregarDetalhe(detalhe.id_incidente);
      await carregarBase();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function confirmarEncerramento(e) {
    e.preventDefault();
    if (!detalhe) return;
    setErro('');
    try {
      const updated = await api.encerrarIncidente(detalhe.id_incidente, {
        id_analista: Number(encerrarForm.id_analista),
        licoes_aprendidas: encerrarForm.licoes_aprendidas,
      });
      setDetalhe(updated);
      setEncerrarOpen(false);
      setEncerrarForm((p) => ({ ...p, licoes_aprendidas: '' }));
      setSucesso(
        'Incidente encerrado via Stored Procedure sp_encerrar_incidente (status atualizado, alerta resolvido e histórico registrado).'
      );
      await carregarBase();
    } catch (err) {
      setErro(err.message);
    }
  }

  // --- VISÃO DE DETALHE DO INCIDENTE ---
  if (selectedId && detalhe) {
    const ativosJaVinculados = new Set(detalhe.ativos.map((a) => a.id_ativo));
    const ativosDisponiveis = ativos.filter((a) => !ativosJaVinculados.has(a.id_ativo));

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setDetalhe(null);
              }}
              className="btn-secondary px-3"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm text-slate-400">#{detalhe.id_incidente}</span>
                <h1 className="text-xl font-bold text-white">{detalhe.titulo}</h1>
                <SeveridadeBadge value={detalhe.severidade} />
                <StatusBadge value={detalhe.status} />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {detalhe.nome_organizacao} • Equipe: <span className="text-sky-400">{detalhe.nome_equipe}</span> ({detalhe.nivel_equipe}) • Abertura: {formatDateTime(detalhe.data_abertura)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => abrirEdicao(detalhe)} className="btn-secondary">
              <Pencil className="h-4 w-4" />
              Editar
            </button>
            {detalhe.status !== 'Encerrado' && (
              <button
                type="button"
                onClick={() => setEncerrarOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                <ShieldCheck className="h-4 w-4" />
                Encerrar via Procedure
              </button>
            )}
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

        {/* Resumo e Lições Aprendidas */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-soc-border bg-soc-card p-5 lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Descrição do Incidente
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {detalhe.descricao || 'Sem descrição registrada.'}
            </p>
            {detalhe.licoes_aprendidas && (
              <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Lições Aprendidas (Encerrado em {formatDateTime(detalhe.data_encerramento)})
                </p>
                <p className="mt-1 text-sm text-emerald-100">{detalhe.licoes_aprendidas}</p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-soc-border bg-soc-card p-5">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Server className="h-4 w-4 text-sky-400" />
              Ativos Afetados ({detalhe.ativos.length})
            </h2>
            <div className="mt-3 space-y-2">
              {detalhe.ativos.length === 0 ? (
                <p className="text-xs text-slate-500">Nenhum ativo vinculado.</p>
              ) : (
                detalhe.ativos.map((a) => (
                  <div
                    key={a.id_ativo}
                    className="flex items-center justify-between rounded-lg border border-soc-border bg-slate-900/60 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-white">{a.nome}</p>
                      <p className="text-slate-400">
                        {a.tipo} • {a.ip}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removerAtivo(a.id_ativo)}
                      className="text-slate-500 hover:text-rose-400"
                      title="Desvincular ativo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={adicionarAtivo} className="mt-3 flex gap-2">
              <select
                className="input-soc text-xs"
                value={novoAtivoId}
                onChange={(e) => setNovoAtivoId(e.target.value)}
              >
                <option value="">Vincular ativo...</option>
                {ativosDisponiveis.map((a) => (
                  <option key={a.id_ativo} value={a.id_ativo}>
                    {a.nome} ({a.ip})
                  </option>
                ))}
              </select>
              <button type="submit" disabled={!novoAtivoId} className="btn-secondary px-3 text-xs">
                <Link2 className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Evidências Binárias (LONGBLOB) */}
        <div className="rounded-xl border border-soc-border bg-soc-card p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Upload className="h-5 w-5 text-sky-400" />
            Evidências Forenses (Armazenamento Binário LONGBLOB + SHA-256)
          </h2>

          <form
            onSubmit={enviarEvidencia}
            className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-soc-border bg-slate-900/50 p-4 md:grid-cols-4"
          >
            <div>
              <label className="mb-1 block text-xs text-slate-400">Analista Coletor</label>
              <select
                className="input-soc"
                value={evForm.id_analista}
                onChange={(e) => setEvForm({ ...evForm, id_analista: e.target.value })}
              >
                {analistas.map((an) => (
                  <option key={an.id_analista} value={an.id_analista}>
                    {an.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Descrição da Evidência</label>
              <input
                type="text"
                className="input-soc"
                placeholder="Ex.: Print do firewall ou relatório PDF"
                value={evForm.descricao}
                onChange={(e) => setEvForm({ ...evForm, descricao: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Arquivo (PNG, JPG, PDF)</label>
              <input
                id="evidencia-file-input"
                type="file"
                accept="image/*,.pdf,.txt,.log"
                onChange={(e) => setEvForm({ ...evForm, arquivo: e.target.files?.[0] || null })}
                className="block w-full text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-sky-600/20 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-sky-300 hover:file:bg-sky-600/30"
              />
            </div>
            <div className="flex items-end">
              <button type="submit" className="btn-primary w-full">
                <Upload className="h-4 w-4" />
                Enviar para MySQL
              </button>
            </div>
          </form>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {detalhe.evidencias.length === 0 ? (
              <p className="text-xs text-slate-500">Nenhuma evidência anexada a este incidente.</p>
            ) : (
              detalhe.evidencias.map((ev) => {
                const isImage = ev.tipo_mime?.startsWith('image/');
                const isPdf = ev.tipo_mime === 'application/pdf';
                return (
                  <div
                    key={ev.id_evidencia}
                    className="flex items-start justify-between gap-3 rounded-lg border border-soc-border bg-slate-900/60 p-4"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-sky-400">
                        {isImage ? <ImageIcon className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">{ev.nome_arquivo}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {ev.descricao || 'Sem descrição'}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {ev.tipo_mime} • {formatBytes(ev.tamanho_bytes)} • {ev.nome_analista}
                        </p>
                        <p
                          className="mt-1 truncate font-mono text-[10px] text-emerald-400/90"
                          title={ev.hash_arquivo}
                        >
                          SHA-256: {ev.hash_arquivo}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {(isImage || isPdf) && (
                        <button
                          type="button"
                          onClick={() => setPreviewEv(ev)}
                          className="rounded-lg p-1.5 text-sky-400 hover:bg-sky-500/20"
                          title="Visualizar BLOB"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                      <a
                        href={api.getEvidenciaUrl(ev.id_evidencia, true)}
                        className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
                        title="Baixar arquivo"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => excluirEvidencia(ev.id_evidencia)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                        title="Excluir evidência"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Ações de Resposta + Histórico de Triggers */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Ações de Resposta */}
          <div className="rounded-xl border border-soc-border bg-soc-card p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Wrench className="h-5 w-5 text-sky-400" />
              Ações de Resposta ({detalhe.acoes.length})
            </h2>

            <form
              onSubmit={adicionarAcao}
              className="mt-3 space-y-3 rounded-lg border border-soc-border bg-slate-900/50 p-3.5"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  className="input-soc text-xs"
                  value={acaoForm.id_analista}
                  onChange={(e) => setAcaoForm({ ...acaoForm, id_analista: e.target.value })}
                >
                  {analistas.map((an) => (
                    <option key={an.id_analista} value={an.id_analista}>
                      {an.nome}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  className="input-soc text-xs"
                  placeholder="Tipo (ex.: Isolamento, Bloqueio IP)"
                  value={acaoForm.tipo}
                  onChange={(e) => setAcaoForm({ ...acaoForm, tipo: e.target.value })}
                />
              </div>
              <input
                type="text"
                required
                className="input-soc text-xs"
                placeholder="Descrição da ação executada..."
                value={acaoForm.descricao}
                onChange={(e) => setAcaoForm({ ...acaoForm, descricao: e.target.value })}
              />
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  className="input-soc flex-1 text-xs"
                  placeholder="Resultado (ex.: Host isolado)"
                  value={acaoForm.resultado}
                  onChange={(e) => setAcaoForm({ ...acaoForm, resultado: e.target.value })}
                />
                <button type="submit" className="btn-primary text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  Registrar Ação
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2.5">
              {detalhe.acoes.map((ac) => (
                <div
                  key={ac.id_acao}
                  className="rounded-lg border border-soc-border bg-slate-900/60 p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-semibold text-white">{ac.tipo}</span>
                      <span className="ml-2 text-slate-400">por {ac.nome_analista}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => excluirAcao(ac.id_acao)}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 text-slate-300">{ac.descricao}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>Resultado: {ac.resultado || '—'}</span>
                    <span>{formatDateTime(ac.data_hora)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Histórico de Auditoria (Triggers & Procedure) */}
          <div className="rounded-xl border border-soc-border bg-soc-card p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <History className="h-5 w-5 text-amber-400" />
              Histórico de Auditoria (Triggers & Procedure)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Registros gravados automaticamente na tabela <code>Historico_Incidente</code> por{' '}
              <code>trg_auditar_incidente_ai</code> e <code>sp_encerrar_incidente</code>.
            </p>
            <div className="mt-4 space-y-3">
              {detalhe.historico.map((h) => (
                <div
                  key={h.id_historico}
                  className="relative border-l-2 border-sky-500/50 pl-4 text-xs"
                >
                  <p className="font-semibold text-sky-300">{h.evento}</p>
                  <p className="mt-1 text-slate-200">{h.detalhes}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {formatDateTime(h.data_registro)} •{' '}
                    {h.nome_analista ? `Analista: ${h.nome_analista}` : 'Evento automático (Trigger MySQL)'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Preview BLOB */}
        <Modal
          open={Boolean(previewEv)}
          onClose={() => setPreviewEv(null)}
          title={previewEv?.nome_arquivo || 'Visualização de Evidência'}
          subtitle={previewEv ? `MIME: ${previewEv.tipo_mime} • SHA-256: ${previewEv.hash_arquivo}` : ''}
          size="xl"
        >
          {previewEv && (
            <div className="flex flex-col items-center gap-4">
              {previewEv.tipo_mime?.startsWith('image/') ? (
                <img
                  src={api.getEvidenciaUrl(previewEv.id_evidencia, false)}
                  alt={previewEv.nome_arquivo}
                  className="max-h-[60vh] rounded-lg border border-soc-border object-contain"
                />
              ) : (
                <iframe
                  title={previewEv.nome_arquivo}
                  src={api.getEvidenciaUrl(previewEv.id_evidencia, false)}
                  className="h-[65vh] w-full rounded-lg border border-soc-border bg-white"
                />
              )}
              <a
                href={api.getEvidenciaUrl(previewEv.id_evidencia, true)}
                className="btn-primary"
              >
                <Download className="h-4 w-4" />
                Baixar Arquivo Original
              </a>
            </div>
          )}
        </Modal>

        {/* Modal Encerrar via Procedure */}
        <Modal
          open={encerrarOpen}
          onClose={() => setEncerrarOpen(false)}
          title={`Encerrar Incidente #${detalhe.id_incidente} via Stored Procedure`}
          subtitle="Executa CALL sp_encerrar_incidente(...) em transação no MySQL, encerrando o incidente, resolvendo o alerta de origem e auditando o fechamento."
        >
          <form onSubmit={confirmarEncerramento} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Analista Responsável pelo Encerramento
              </label>
              <select
                required
                className="input-soc"
                value={encerrarForm.id_analista}
                onChange={(e) =>
                  setEncerrarForm({ ...encerrarForm, id_analista: e.target.value })
                }
              >
                {analistas.map((an) => (
                  <option key={an.id_analista} value={an.id_analista}>
                    {an.nome} ({an.nome_equipe})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Lições Aprendidas
              </label>
              <textarea
                rows={4}
                required
                minLength={5}
                className="input-soc"
                placeholder="Descreva a causa raiz, medidas definitivas e recomendações preventivas..."
                value={encerrarForm.licoes_aprendidas}
                onChange={(e) =>
                  setEncerrarForm({ ...encerrarForm, licoes_aprendidas: e.target.value })
                }
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEncerrarOpen(false)}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                <ShieldCheck className="h-4 w-4" />
                Executar sp_encerrar_incidente
              </button>
            </div>
          </form>
        </Modal>

        {/* Modal Editar Incidente */}
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`Editar Incidente #${editId}`}
        >
          <form onSubmit={salvarIncidente} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Organização</label>
                <select
                  className="input-soc"
                  value={form.id_organizacao}
                  onChange={(e) => setForm({ ...form, id_organizacao: e.target.value })}
                >
                  {organizacoes.map((o) => (
                    <option key={o.id_organizacao} value={o.id_organizacao}>
                      {o.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Equipe Responsável</label>
                <select
                  className="input-soc"
                  value={form.id_equipe_responsavel}
                  onChange={(e) => setForm({ ...form, id_equipe_responsavel: e.target.value })}
                >
                  {equipes.map((eq) => (
                    <option key={eq.id_equipe} value={eq.id_equipe}>
                      {eq.nome} ({eq.nivel})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Título</label>
              <input
                type="text"
                required
                className="input-soc"
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Severidade</label>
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
              <div>
                <label className="mb-1 block text-xs text-slate-300">Status</label>
                <select
                  className="input-soc"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STATUS_INCIDENTE.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Descrição</label>
              <textarea
                rows={3}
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
                Salvar Alterações
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // --- LISTA DE INCIDENTES ---
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestão de Incidentes</h1>
          <p className="mt-1 text-sm text-slate-400">
            Incidentes com severidade Crítica são escalados automaticamente para a equipe N3/CSIRT via trigger
          </p>
        </div>
        <button type="button" onClick={abrirNovo} className="btn-primary">
          <Plus className="h-4 w-4" />
          Novo Incidente
        </button>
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
                <th className="px-4 py-3">Título</th>
                <th className="px-4 py-3">Organização</th>
                <th className="px-4 py-3">Equipe</th>
                <th className="px-4 py-3">Severidade</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-center">Ativos / Evid.</th>
                <th className="px-4 py-3">Abertura</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    Carregando incidentes...
                  </td>
                </tr>
              ) : incidentes.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    Nenhum incidente cadastrado.
                  </td>
                </tr>
              ) : (
                incidentes.map((inc) => (
                  <tr key={inc.id_incidente} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-400">
                      #{inc.id_incidente}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedId(inc.id_incidente)}
                        className="text-left font-medium text-white hover:text-sky-400"
                      >
                        {inc.titulo}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">{inc.nome_organizacao}</td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-200">{inc.nome_equipe}</p>
                      <p className="text-xs text-sky-400">{inc.nivel_equipe}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <SeveridadeBadge value={inc.severidade} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={inc.status} />
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs text-slate-300">
                      {inc.total_ativos} / {inc.total_evidencias}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
                      {formatDateTime(inc.data_abertura)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedId(inc.id_incidente)}
                          className="rounded-lg bg-sky-500/15 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
                        >
                          Detalhes
                        </button>
                        <button
                          type="button"
                          onClick={() => excluirIncidente(inc.id_incidente)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Criar Incidente */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar Novo Incidente"
      >
        <form onSubmit={salvarIncidente} className="space-y-4">
          {form.severidade === 'Crítica' && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <strong>Escalonamento Automático:</strong> Ao salvar um incidente{' '}
              <strong>Crítico</strong>, a trigger do MySQL alterará o status para{' '}
              <strong>Escalado</strong> e atribuirá a equipe <strong>N3 - CSIRT/Especialista</strong>.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Organização</label>
              <select
                required
                className="input-soc"
                value={form.id_organizacao}
                onChange={(e) => setForm({ ...form, id_organizacao: e.target.value })}
              >
                {organizacoes.map((o) => (
                  <option key={o.id_organizacao} value={o.id_organizacao}>
                    {o.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Equipe Responsável</label>
              <select
                required
                className="input-soc"
                value={form.id_equipe_responsavel}
                onChange={(e) => setForm({ ...form, id_equipe_responsavel: e.target.value })}
              >
                {equipes.map((eq) => (
                  <option key={eq.id_equipe} value={eq.id_equipe}>
                    {eq.nome} ({eq.nivel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">Título do Incidente</label>
            <input
              type="text"
              required
              className="input-soc"
              placeholder="Ex.: Tentativa de invasão no servidor de banco de dados"
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Severidade</label>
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
            <div>
              <label className="mb-1 block text-xs text-slate-300">Status Inicial</label>
              <select
                className="input-soc"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {STATUS_INCIDENTE.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">Descrição</label>
            <textarea
              rows={3}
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
              Criar Incidente
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
