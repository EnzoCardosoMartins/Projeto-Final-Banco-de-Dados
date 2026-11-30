import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Shield, Trash2, Users } from 'lucide-react';
import { api } from '../services/api';
import { Modal } from '../components/Modal';

const NIVEIS_EQUIPE = ['N1 - Triagem', 'N2 - Resposta', 'N3 - CSIRT/Especialista'];

export function EquipesAnalistasPage() {
  const [equipes, setEquipes] = useState([]);
  const [analistas, setAnalistas] = useState([]);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  // Modal Equipe
  const [eqModal, setEqModal] = useState(false);
  const [eqEditId, setEqEditId] = useState(null);
  const [eqForm, setEqForm] = useState({
    nome: '',
    especialidade: '',
    nivel: 'N1 - Triagem',
  });

  // Modal Analista
  const [anModal, setAnModal] = useState(false);
  const [anEditId, setAnEditId] = useState(null);
  const [anForm, setAnForm] = useState({
    id_equipe: '',
    nome: '',
    email: '',
    senha: '',
    cargo: '',
    nivel: 'Pleno',
  });

  async function carregar() {
    setErro('');
    try {
      const [eqs, ans] = await Promise.all([api.getEquipes(), api.getAnalistas()]);
      setEquipes(eqs);
      setAnalistas(ans);
    } catch (e) {
      setErro(e.message);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function abrirNovaEquipe() {
    setEqEditId(null);
    setEqForm({ nome: '', especialidade: '', nivel: 'N2 - Resposta' });
    setEqModal(true);
  }

  function abrirEditarEquipe(eq) {
    setEqEditId(eq.id_equipe);
    setEqForm({
      nome: eq.nome,
      especialidade: eq.especialidade || '',
      nivel: eq.nivel,
    });
    setEqModal(true);
  }

  async function salvarEquipe(e) {
    e.preventDefault();
    setErro('');
    try {
      if (eqEditId) {
        await api.updateEquipe(eqEditId, eqForm);
        setSucesso('Equipe atualizada.');
      } else {
        await api.createEquipe(eqForm);
        setSucesso('Equipe criada.');
      }
      setEqModal(false);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluirEquipe(id) {
    if (!window.confirm('Excluir esta equipe?')) return;
    setErro('');
    try {
      await api.deleteEquipe(id);
      setSucesso('Equipe excluída.');
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  function abrirNovoAnalista() {
    setAnEditId(null);
    setAnForm({
      id_equipe: String(equipes[0]?.id_equipe || ''),
      nome: '',
      email: '',
      senha: '',
      cargo: '',
      nivel: 'Pleno',
    });
    setAnModal(true);
  }

  function abrirEditarAnalista(an) {
    setAnEditId(an.id_analista);
    setAnForm({
      id_equipe: String(an.id_equipe),
      nome: an.nome,
      email: an.email,
      senha: '',
      cargo: an.cargo || '',
      nivel: an.nivel || '',
    });
    setAnModal(true);
  }

  async function salvarAnalista(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = {
        id_equipe: Number(anForm.id_equipe),
        nome: anForm.nome,
        email: anForm.email,
        cargo: anForm.cargo || null,
        nivel: anForm.nivel || null,
      };
      if (anEditId) {
        if (anForm.senha) payload.senha = anForm.senha;
        await api.updateAnalista(anEditId, payload);
        setSucesso('Analista atualizado.');
      } else {
        payload.senha = anForm.senha;
        await api.createAnalista(payload);
        setSucesso('Analista cadastrado com senha protegida via bcrypt.');
      }
      setAnModal(false);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function excluirAnalista(id) {
    if (!window.confirm('Excluir este analista?')) return;
    setErro('');
    try {
      await api.deleteAnalista(id);
      setSucesso('Analista excluído.');
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Equipes & Analistas</h1>
        <p className="mt-1 text-sm text-slate-400">
          Estrutura de escalonamento N1, N2 e N3/CSIRT do SOC
        </p>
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

      {/* Equipes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Shield className="h-5 w-5 text-sky-400" />
            Equipes ({equipes.length})
          </h2>
          <button type="button" onClick={abrirNovaEquipe} className="btn-primary">
            <Plus className="h-4 w-4" />
            Nova Equipe
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {equipes.map((eq) => (
            <div
              key={eq.id_equipe}
              className="flex flex-col justify-between rounded-xl border border-soc-border bg-soc-card p-4"
            >
              <div>
                <span className="inline-block rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                  {eq.nivel}
                </span>
                <h3 className="mt-2 font-semibold text-white">{eq.nome}</h3>
                <p className="mt-1 text-xs text-slate-400">{eq.especialidade || '—'}</p>
              </div>
              <div className="mt-4 flex justify-end gap-1 border-t border-soc-border pt-2">
                <button
                  type="button"
                  onClick={() => abrirEditarEquipe(eq)}
                  className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => excluirEquipe(eq.id_equipe)}
                  className="rounded p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analistas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Users className="h-5 w-5 text-sky-400" />
            Analistas ({analistas.length})
          </h2>
          <button type="button" onClick={abrirNovoAnalista} className="btn-primary">
            <Plus className="h-4 w-4" />
            Novo Analista
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-soc-border bg-soc-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-soc-border bg-slate-900/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">E-mail</th>
                  <th className="px-4 py-3">Equipe</th>
                  <th className="px-4 py-3">Cargo</th>
                  <th className="px-4 py-3">Senioridade</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-soc-border">
                {analistas.map((an) => (
                  <tr key={an.id_analista} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3.5 font-medium text-white">{an.nome}</td>
                    <td className="px-4 py-3.5 text-slate-300">{an.email}</td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-200">{an.nome_equipe}</p>
                      <p className="text-xs text-sky-400">{an.nivel_equipe}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">{an.cargo || '—'}</td>
                    <td className="px-4 py-3.5 text-slate-300">{an.nivel || '—'}</td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => abrirEditarAnalista(an)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => excluirAnalista(an.id_analista)}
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

      {/* Modal Equipe */}
      <Modal
        open={eqModal}
        onClose={() => setEqModal(false)}
        title={eqEditId ? 'Editar Equipe' : 'Nova Equipe'}
      >
        <form onSubmit={salvarEquipe} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-slate-300">Nome da Equipe</label>
            <input
              type="text"
              required
              className="input-soc"
              value={eqForm.nome}
              onChange={(e) => setEqForm({ ...eqForm, nome: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Nível de Escalonamento</label>
              <select
                className="input-soc"
                value={eqForm.nivel}
                onChange={(e) => setEqForm({ ...eqForm, nivel: e.target.value })}
              >
                {NIVEIS_EQUIPE.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Especialidade</label>
              <input
                type="text"
                className="input-soc"
                value={eqForm.especialidade}
                onChange={(e) => setEqForm({ ...eqForm, especialidade: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEqModal(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Equipe
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Analista */}
      <Modal
        open={anModal}
        onClose={() => setAnModal(false)}
        title={anEditId ? 'Editar Analista' : 'Novo Analista'}
      >
        <form onSubmit={salvarAnalista} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Nome Completo</label>
              <input
                type="text"
                required
                className="input-soc"
                value={anForm.nome}
                onChange={(e) => setAnForm({ ...anForm, nome: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Equipe</label>
              <select
                required
                className="input-soc"
                value={anForm.id_equipe}
                onChange={(e) => setAnForm({ ...anForm, id_equipe: e.target.value })}
              >
                {equipes.map((eq) => (
                  <option key={eq.id_equipe} value={eq.id_equipe}>
                    {eq.nome} ({eq.nivel})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">E-mail</label>
              <input
                type="email"
                required
                className="input-soc"
                value={anForm.email}
                onChange={(e) => setAnForm({ ...anForm, email: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                {anEditId ? 'Nova Senha (opcional)' : 'Senha (armazenada com bcrypt)'}
              </label>
              <input
                type="password"
                required={!anEditId}
                minLength={4}
                className="input-soc"
                value={anForm.senha}
                onChange={(e) => setAnForm({ ...anForm, senha: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Cargo</label>
              <input
                type="text"
                className="input-soc"
                placeholder="Ex.: Analista Forense"
                value={anForm.cargo}
                onChange={(e) => setAnForm({ ...anForm, cargo: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Senioridade</label>
              <input
                type="text"
                className="input-soc"
                placeholder="Júnior, Pleno, Sênior, Especialista"
                value={anForm.nivel}
                onChange={(e) => setAnForm({ ...anForm, nivel: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setAnModal(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Analista
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
