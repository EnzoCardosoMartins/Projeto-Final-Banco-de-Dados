import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { Modal } from '../components/Modal';

export function OrganizacoesPage() {
  const [organizacoes, setOrganizacoes] = useState([]);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ cnpj: '', nome: '', email: '' });

  async function carregar() {
    setErro('');
    try {
      setOrganizacoes(await api.getOrganizacoes());
    } catch (e) {
      setErro(e.message);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function abrirNova() {
    setEditId(null);
    setForm({ cnpj: '', nome: '', email: '' });
    setModalOpen(true);
  }

  function abrirEdicao(o) {
    setEditId(o.id_organizacao);
    setForm({ cnpj: o.cnpj, nome: o.nome, email: o.email || '' });
    setModalOpen(true);
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    try {
      if (editId) {
        await api.updateOrganizacao(editId, form);
        setSucesso('Organização atualizada com sucesso.');
      } else {
        await api.createOrganizacao(form);
        setSucesso('Organização cadastrada com sucesso.');
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluir(id) {
    if (!window.confirm('Deseja excluir esta organização?')) return;
    setErro('');
    try {
      await api.deleteOrganizacao(id);
      setSucesso('Organização excluída.');
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Organizações</h1>
          <p className="mt-1 text-sm text-slate-400">
            Empresas e órgãos monitorados pelo centro de operações de segurança
          </p>
        </div>
        <button type="button" onClick={abrirNova} className="btn-primary">
          <Plus className="h-4 w-4" />
          Nova Organização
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
                <th className="px-4 py-3">Razão Social / Nome</th>
                <th className="px-4 py-3">CNPJ</th>
                <th className="px-4 py-3">E-mail de Contato</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border">
              {organizacoes.map((o) => (
                <tr key={o.id_organizacao} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-400">
                    #{o.id_organizacao}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-white">{o.nome}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-300">{o.cnpj}</td>
                  <td className="px-4 py-3.5 text-slate-300">{o.email || '—'}</td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(o)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => excluir(o.id_organizacao)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Editar Organização' : 'Nova Organização'}
      >
        <form onSubmit={salvar} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-slate-300">Nome / Razão Social</label>
            <input
              type="text"
              required
              className="input-soc"
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">CNPJ</label>
              <input
                type="text"
                required
                className="input-soc"
                placeholder="00.000.000/0001-00"
                value={form.cnpj}
                onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">E-mail de Segurança</label>
              <input
                type="email"
                className="input-soc"
                placeholder="seguranca@empresa.com.br"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Organização
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
