import React, { useEffect, useState } from 'react';
import { Bug, Link2, Pencil, Plus, Server, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { SeveridadeBadge, StatusBadge } from '../components/Badges';
import { Modal } from '../components/Modal';

const CRITICIDADES = ['Baixa', 'Média', 'Alta', 'Crítica'];
const STATUS_ATIVO = ['Ativo', 'Isolado', 'Em Manutenção', 'Desativado'];
const STATUS_CORRECAO = ['Pendente', 'Mitigada', 'Corrigida'];

export function AtivosVulnerabilidadesPage() {
  const [aba, setAba] = useState('ativos');
  const [ativos, setAtivos] = useState([]);
  const [vulnerabilidades, setVulnerabilidades] = useState([]);
  const [organizacoes, setOrganizacoes] = useState([]);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  // Modal Ativo
  const [ativoModal, setAtivoModal] = useState(false);
  const [ativoEditId, setAtivoEditId] = useState(null);
  const [ativoForm, setAtivoForm] = useState({
    id_organizacao: '',
    nome: '',
    tipo: '',
    ip: '',
    criticidade: 'Alta',
    status: 'Ativo',
  });

  // Modal Vulnerabilidade
  const [vulnModal, setVulnModal] = useState(false);
  const [vulnEditId, setVulnEditId] = useState(null);
  const [vulnForm, setVulnForm] = useState({
    codigo_cve: '',
    descricao: '',
    severidade: 'Alta',
    cvss: '7.5',
    data_publicacao: '',
  });

  // Modal N:M Ativo_Vulnerabilidade
  const [ativoSelecionado, setAtivoSelecionado] = useState(null);
  const [vulnsDoAtivo, setVulnsDoAtivo] = useState([]);
  const [linkForm, setLinkForm] = useState({
    id_vulnerabilidade: '',
    status_correcao: 'Pendente',
  });

  async function carregar() {
    setErro('');
    try {
      const [ats, vulns, orgs] = await Promise.all([
        api.getAtivos(),
        api.getVulnerabilidades(),
        api.getOrganizacoes(),
      ]);
      setAtivos(ats);
      setVulnerabilidades(vulns);
      setOrganizacoes(orgs);
    } catch (e) {
      setErro(e.message);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  // CRUD Ativo
  function abrirNovoAtivo() {
    setAtivoEditId(null);
    setAtivoForm({
      id_organizacao: String(organizacoes[0]?.id_organizacao || ''),
      nome: '',
      tipo: '',
      ip: '',
      criticidade: 'Alta',
      status: 'Ativo',
    });
    setAtivoModal(true);
  }

  function abrirEditarAtivo(a) {
    setAtivoEditId(a.id_ativo);
    setAtivoForm({
      id_organizacao: String(a.id_organizacao),
      nome: a.nome,
      tipo: a.tipo || '',
      ip: a.ip || '',
      criticidade: a.criticidade,
      status: a.status,
    });
    setAtivoModal(true);
  }

  async function salvarAtivo(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = { ...ativoForm, id_organizacao: Number(ativoForm.id_organizacao) };
      if (ativoEditId) {
        await api.updateAtivo(ativoEditId, payload);
        setSucesso('Ativo atualizado.');
      } else {
        await api.createAtivo(payload);
        setSucesso('Ativo cadastrado.');
      }
      setAtivoModal(false);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluirAtivo(id) {
    if (!window.confirm('Excluir este ativo?')) return;
    try {
      await api.deleteAtivo(id);
      setSucesso('Ativo excluído.');
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  // N:M Ativo_Vulnerabilidade
  async function abrirVulnsDoAtivo(ativo) {
    setAtivoSelecionado(ativo);
    setErro('');
    try {
      const list = await api.getAtivoVulnerabilidades(ativo.id_ativo);
      setVulnsDoAtivo(list);
      setLinkForm({ id_vulnerabilidade: '', status_correcao: 'Pendente' });
    } catch (err) {
      setErro(err.message);
    }
  }

  async function vincularVuln(e) {
    e.preventDefault();
    if (!ativoSelecionado || !linkForm.id_vulnerabilidade) return;
    setErro('');
    try {
      const list = await api.linkAtivoVulnerabilidade(ativoSelecionado.id_ativo, {
        id_vulnerabilidade: Number(linkForm.id_vulnerabilidade),
        status_correcao: linkForm.status_correcao,
      });
      setVulnsDoAtivo(list);
      setLinkForm({ id_vulnerabilidade: '', status_correcao: 'Pendente' });
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function atualizarStatusCorrecao(idVuln, novoStatus) {
    if (!ativoSelecionado) return;
    try {
      const list = await api.updateAtivoVulnerabilidade(ativoSelecionado.id_ativo, idVuln, {
        status_correcao: novoStatus,
      });
      setVulnsDoAtivo(list);
    } catch (err) {
      setErro(err.message);
    }
  }

  async function desvincularVuln(idVuln) {
    if (!ativoSelecionado) return;
    try {
      await api.unlinkAtivoVulnerabilidade(ativoSelecionado.id_ativo, idVuln);
      const list = await api.getAtivoVulnerabilidades(ativoSelecionado.id_ativo);
      setVulnsDoAtivo(list);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  // CRUD Vulnerabilidade
  function abrirNovaVuln() {
    setVulnEditId(null);
    setVulnForm({
      codigo_cve: '',
      descricao: '',
      severidade: 'Alta',
      cvss: '8.0',
      data_publicacao: '',
    });
    setVulnModal(true);
  }

  function abrirEditarVuln(v) {
    setVulnEditId(v.id_vulnerabilidade);
    setVulnForm({
      codigo_cve: v.codigo_cve,
      descricao: v.descricao || '',
      severidade: v.severidade,
      cvss: v.cvss != null ? String(v.cvss) : '',
      data_publicacao: v.data_publicacao || '',
    });
    setVulnModal(true);
  }

  async function salvarVuln(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = {
        codigo_cve: vulnForm.codigo_cve,
        descricao: vulnForm.descricao,
        severidade: vulnForm.severidade,
        cvss: vulnForm.cvss ? Number(vulnForm.cvss) : null,
        data_publicacao: vulnForm.data_publicacao || null,
      };
      if (vulnEditId) {
        await api.updateVulnerabilidade(vulnEditId, payload);
        setSucesso('Vulnerabilidade atualizada.');
      } else {
        await api.createVulnerabilidade(payload);
        setSucesso('Vulnerabilidade cadastrada.');
      }
      setVulnModal(false);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluirVuln(id) {
    if (!window.confirm('Excluir esta vulnerabilidade?')) return;
    try {
      await api.deleteVulnerabilidade(id);
      setSucesso('Vulnerabilidade excluída.');
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  const linkedVulnIds = new Set(vulnsDoAtivo.map((v) => v.id_vulnerabilidade));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Ativos & Vulnerabilidades</h1>
          <p className="mt-1 text-sm text-slate-400">
            Inventário de ativos corporativos, catálogo CVE e controle de correção (N:M)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAba('ativos')}
            className={aba === 'ativos' ? 'btn-primary' : 'btn-secondary'}
          >
            <Server className="h-4 w-4" />
            Ativos ({ativos.length})
          </button>
          <button
            type="button"
            onClick={() => setAba('vulnerabilidades')}
            className={aba === 'vulnerabilidades' ? 'btn-primary' : 'btn-secondary'}
          >
            <Bug className="h-4 w-4" />
            Vulnerabilidades ({vulnerabilidades.length})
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

      {aba === 'ativos' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={abrirNovoAtivo} className="btn-primary">
              <Plus className="h-4 w-4" />
              Novo Ativo
            </button>
          </div>
          <div className="overflow-hidden rounded-xl border border-soc-border bg-soc-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-soc-border bg-slate-900/60 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Nome / Host</th>
                    <th className="px-4 py-3">Organização</th>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">IP</th>
                    <th className="px-4 py-3">Criticidade</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">CVEs</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-soc-border">
                  {ativos.map((a) => (
                    <tr key={a.id_ativo} className="hover:bg-slate-800/40">
                      <td className="px-4 py-3.5 font-medium text-white">{a.nome}</td>
                      <td className="px-4 py-3.5 text-slate-300">{a.nome_organizacao}</td>
                      <td className="px-4 py-3.5 text-slate-300">{a.tipo}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-300">{a.ip}</td>
                      <td className="px-4 py-3.5">
                        <SeveridadeBadge value={a.criticidade} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge value={a.status} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => abrirVulnsDoAtivo(a)}
                          className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          {a.total_vulnerabilidades} CVE(s)
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => abrirEditarAtivo(a)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => excluirAtivo(a.id_ativo)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={abrirNovaVuln} className="btn-primary">
              <Plus className="h-4 w-4" />
              Nova Vulnerabilidade (CVE)
            </button>
          </div>
          <div className="overflow-hidden rounded-xl border border-soc-border bg-soc-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-soc-border bg-slate-900/60 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Código CVE</th>
                    <th className="px-4 py-3">Descrição</th>
                    <th className="px-4 py-3">Severidade</th>
                    <th className="px-4 py-3">CVSS</th>
                    <th className="px-4 py-3">Publicação</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-soc-border">
                  {vulnerabilidades.map((v) => (
                    <tr key={v.id_vulnerabilidade} className="hover:bg-slate-800/40">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-sky-300">
                        {v.codigo_cve}
                      </td>
                      <td className="max-w-lg px-4 py-3.5 text-xs text-slate-300">{v.descricao}</td>
                      <td className="px-4 py-3.5">
                        <SeveridadeBadge value={v.severidade} />
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-white">
                        {v.cvss ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
                        {v.data_publicacao || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => abrirEditarVuln(v)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => excluirVuln(v.id_vulnerabilidade)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ativo */}
      <Modal
        open={ativoModal}
        onClose={() => setAtivoModal(false)}
        title={ativoEditId ? 'Editar Ativo' : 'Novo Ativo'}
      >
        <form onSubmit={salvarAtivo} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Organização</label>
              <select
                required
                className="input-soc"
                value={ativoForm.id_organizacao}
                onChange={(e) => setAtivoForm({ ...ativoForm, id_organizacao: e.target.value })}
              >
                {organizacoes.map((o) => (
                  <option key={o.id_organizacao} value={o.id_organizacao}>
                    {o.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Nome / Hostname</label>
              <input
                type="text"
                required
                className="input-soc"
                value={ativoForm.nome}
                onChange={(e) => setAtivoForm({ ...ativoForm, nome: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Tipo</label>
              <input
                type="text"
                className="input-soc"
                placeholder="Ex.: Servidor Web, Firewall, Banco de Dados"
                value={ativoForm.tipo}
                onChange={(e) => setAtivoForm({ ...ativoForm, tipo: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Endereço IP</label>
              <input
                type="text"
                className="input-soc"
                placeholder="Ex.: 10.10.1.25"
                value={ativoForm.ip}
                onChange={(e) => setAtivoForm({ ...ativoForm, ip: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Criticidade</label>
              <select
                className="input-soc"
                value={ativoForm.criticidade}
                onChange={(e) => setAtivoForm({ ...ativoForm, criticidade: e.target.value })}
              >
                {CRITICIDADES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Status</label>
              <select
                className="input-soc"
                value={ativoForm.status}
                onChange={(e) => setAtivoForm({ ...ativoForm, status: e.target.value })}
              >
                {STATUS_ATIVO.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setAtivoModal(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Ativo
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Vulnerabilidade */}
      <Modal
        open={vulnModal}
        onClose={() => setVulnModal(false)}
        title={vulnEditId ? 'Editar Vulnerabilidade' : 'Nova Vulnerabilidade (CVE)'}
      >
        <form onSubmit={salvarVuln} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Código CVE</label>
              <input
                type="text"
                required
                className="input-soc"
                placeholder="CVE-2025-12345"
                value={vulnForm.codigo_cve}
                onChange={(e) => setVulnForm({ ...vulnForm, codigo_cve: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Severidade</label>
              <select
                className="input-soc"
                value={vulnForm.severidade}
                onChange={(e) => setVulnForm({ ...vulnForm, severidade: e.target.value })}
              >
                {CRITICIDADES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Score CVSS (0.0 - 10.0)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                className="input-soc"
                value={vulnForm.cvss}
                onChange={(e) => setVulnForm({ ...vulnForm, cvss: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Data de Publicação</label>
            <input
              type="date"
              className="input-soc"
              value={vulnForm.data_publicacao}
              onChange={(e) => setVulnForm({ ...vulnForm, data_publicacao: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Descrição</label>
            <textarea
              rows={3}
              className="input-soc"
              value={vulnForm.descricao}
              onChange={(e) => setVulnForm({ ...vulnForm, descricao: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setVulnModal(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Vulnerabilidade
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal N:M Ativo_Vulnerabilidade */}
      <Modal
        open={Boolean(ativoSelecionado)}
        onClose={() => setAtivoSelecionado(null)}
        title={`Vulnerabilidades do Ativo: ${ativoSelecionado?.nome || ''}`}
        subtitle="Gerenciamento da tabela associativa Ativo_Vulnerabilidade"
        size="xl"
      >
        <div className="space-y-4">
          <form onSubmit={vincularVuln} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              className="input-soc sm:col-span-2"
              value={linkForm.id_vulnerabilidade}
              onChange={(e) => setLinkForm({ ...linkForm, id_vulnerabilidade: e.target.value })}
            >
              <option value="">Selecionar CVE para vincular...</option>
              {vulnerabilidades
                .filter((v) => !linkedVulnIds.has(v.id_vulnerabilidade))
                .map((v) => (
                  <option key={v.id_vulnerabilidade} value={v.id_vulnerabilidade}>
                    {v.codigo_cve} ({v.severidade} - CVSS {v.cvss})
                  </option>
                ))}
            </select>
            <button type="submit" disabled={!linkForm.id_vulnerabilidade} className="btn-primary">
              <Plus className="h-4 w-4" />
              Vincular CVE
            </button>
          </form>

          <div className="space-y-2">
            {vulnsDoAtivo.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">
                Nenhuma vulnerabilidade associada a este ativo.
              </p>
            ) : (
              vulnsDoAtivo.map((v) => (
                <div
                  key={v.id_vulnerabilidade}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-soc-border bg-slate-900/60 p-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sky-300">{v.codigo_cve}</span>
                      <SeveridadeBadge value={v.severidade} />
                      <span className="text-slate-400">CVSS {v.cvss}</span>
                    </div>
                    <p className="mt-1 text-slate-300">{v.descricao}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={v.status_correcao}
                      onChange={(e) =>
                        atualizarStatusCorrecao(v.id_vulnerabilidade, e.target.value)
                      }
                      className="input-soc w-32 py-1 text-xs"
                    >
                      {STATUS_CORRECAO.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => desvincularVuln(v.id_vulnerabilidade)}
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
