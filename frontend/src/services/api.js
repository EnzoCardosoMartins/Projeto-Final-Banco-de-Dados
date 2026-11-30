const API_BASE = '/api';

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? options.headers || {}
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.detail || `Erro na requisição (${response.status})`;
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message));
  }
  return data;
}

export const api = {
  // Dashboard
  getDashboardCriticos: () => request('/dashboard/criticos'),
  getDashboardResumo: () => request('/dashboard/resumo'),

  // Organizações
  getOrganizacoes: () => request('/organizacoes'),
  createOrganizacao: (body) => request('/organizacoes', { method: 'POST', body: JSON.stringify(body) }),
  updateOrganizacao: (id, body) => request(`/organizacoes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteOrganizacao: (id) => request(`/organizacoes/${id}`, { method: 'DELETE' }),

  // Equipes
  getEquipes: () => request('/equipes'),
  createEquipe: (body) => request('/equipes', { method: 'POST', body: JSON.stringify(body) }),
  updateEquipe: (id, body) => request(`/equipes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteEquipe: (id) => request(`/equipes/${id}`, { method: 'DELETE' }),

  // Analistas
  getAnalistas: () => request('/analistas'),
  createAnalista: (body) => request('/analistas', { method: 'POST', body: JSON.stringify(body) }),
  updateAnalista: (id, body) => request(`/analistas/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteAnalista: (id) => request(`/analistas/${id}`, { method: 'DELETE' }),

  // Ativos e N:M Vulnerabilidades
  getAtivos: (idOrganizacao) =>
    request(idOrganizacao ? `/ativos?id_organizacao=${idOrganizacao}` : '/ativos'),
  createAtivo: (body) => request('/ativos', { method: 'POST', body: JSON.stringify(body) }),
  updateAtivo: (id, body) => request(`/ativos/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteAtivo: (id) => request(`/ativos/${id}`, { method: 'DELETE' }),
  getAtivoVulnerabilidades: (idAtivo) => request(`/ativos/${idAtivo}/vulnerabilidades`),
  linkAtivoVulnerabilidade: (idAtivo, body) =>
    request(`/ativos/${idAtivo}/vulnerabilidades`, { method: 'POST', body: JSON.stringify(body) }),
  updateAtivoVulnerabilidade: (idAtivo, idVuln, body) =>
    request(`/ativos/${idAtivo}/vulnerabilidades/${idVuln}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  unlinkAtivoVulnerabilidade: (idAtivo, idVuln) =>
    request(`/ativos/${idAtivo}/vulnerabilidades/${idVuln}`, { method: 'DELETE' }),

  // Vulnerabilidades
  getVulnerabilidades: () => request('/vulnerabilidades'),
  createVulnerabilidade: (body) =>
    request('/vulnerabilidades', { method: 'POST', body: JSON.stringify(body) }),
  updateVulnerabilidade: (id, body) =>
    request(`/vulnerabilidades/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteVulnerabilidade: (id) => request(`/vulnerabilidades/${id}`, { method: 'DELETE' }),

  // Acessos
  getAcessos: () => request('/acessos'),

  // Alertas
  getAlertas: (status) => request(status ? `/alertas?status=${encodeURIComponent(status)}` : '/alertas'),
  createAlerta: (body) => request('/alertas', { method: 'POST', body: JSON.stringify(body) }),
  updateAlerta: (id, body) => request(`/alertas/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteAlerta: (id) => request(`/alertas/${id}`, { method: 'DELETE' }),
  promoverAlerta: (id, body) =>
    request(`/alertas/${id}/promover`, { method: 'POST', body: JSON.stringify(body) }),

  // Incidentes
  getIncidentes: () => request('/incidentes'),
  getIncidenteDetalhe: (id) => request(`/incidentes/${id}`),
  createIncidente: (body) => request('/incidentes', { method: 'POST', body: JSON.stringify(body) }),
  updateIncidente: (id, body) =>
    request(`/incidentes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteIncidente: (id) => request(`/incidentes/${id}`, { method: 'DELETE' }),
  vincularAtivoIncidente: (idIncidente, idAtivo) =>
    request(`/incidentes/${idIncidente}/ativos/${idAtivo}`, { method: 'POST' }),
  desvincularAtivoIncidente: (idIncidente, idAtivo) =>
    request(`/incidentes/${idIncidente}/ativos/${idAtivo}`, { method: 'DELETE' }),
  encerrarIncidente: (id, body) =>
    request(`/incidentes/${id}/encerrar`, { method: 'POST', body: JSON.stringify(body) }),

  // Ações de Resposta
  createAcaoResposta: (body) =>
    request('/acoes-resposta', { method: 'POST', body: JSON.stringify(body) }),
  deleteAcaoResposta: (id) => request(`/acoes-resposta/${id}`, { method: 'DELETE' }),

  // Evidências (BLOB)
  uploadEvidencia: (formData) => request('/evidencias', { method: 'POST', body: formData }),
  deleteEvidencia: (id) => request(`/evidencias/${id}`, { method: 'DELETE' }),
  getEvidenciaUrl: (id, download = false) =>
    `${API_BASE}/evidencias/${id}/download${download ? '?download=true' : ''}`,
};

export function formatDateTime(value) {
  if (!value) return '—';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return value;
  return dt.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatBytes(bytes) {
  if (bytes == null) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
