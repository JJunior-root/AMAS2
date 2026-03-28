// ─── DATA ───
const associados = JSON.parse(localStorage.getItem('amas_associados') || 'null') || [
  { id:1, nome:'João da Silva', cpf:'111.222.333-44', email:'joao@email.com', tel:'(61) 9 9111-1111', nasc:'1985-06-15', end:'QC 5, São Sebastião–DF', prof:'Comerciante', matricula:'AMAS-001', entrada:'2024-01-10', status:'regular', senha:'socio123', primeiroLogin:false },
  { id:2, nome:'Maria Oliveira', cpf:'222.333.444-55', email:'maria@email.com', tel:'(61) 9 9222-2222', nasc:'1990-03-22', end:'QC 12, São Sebastião–DF', prof:'Professora', matricula:'AMAS-002', entrada:'2024-02-05', status:'regular', senha:null, primeiroLogin:true },
  { id:3, nome:'Carlos Ferreira', cpf:'333.444.555-66', email:'carlos@email.com', tel:'(61) 9 9333-3333', nasc:'1978-11-08', end:'QC 3, São Sebastião–DF', prof:'Eletricista', matricula:'AMAS-003', entrada:'2024-03-15', status:'inadimplente', senha:'senha123', primeiroLogin:false },
  { id:4, nome:'Ana Souza', cpf:'444.555.666-77', email:'ana@email.com', tel:'(61) 9 9444-4444', nasc:'1995-07-30', end:'QC 8, São Sebastião–DF', prof:'Enfermeira', matricula:'AMAS-004', entrada:'2024-04-20', status:'pendente', senha:'senha123', primeiroLogin:false },
  { id:5, nome:'Pedro Lima', cpf:'555.666.777-88', email:'pedro@email.com', tel:'(61) 9 9555-5555', nasc:'1982-01-17', end:'QC 15, São Sebastião–DF', prof:'Advogado', matricula:'AMAS-005', entrada:'2024-05-01', status:'regular', senha:'senha123', primeiroLogin:false },
  { id:6, nome:'Juliana Costa', cpf:'666.777.888-99', email:'juliana@email.com', tel:'(61) 9 9666-6666', nasc:'1988-09-25', end:'QC 20, São Sebastião–DF', prof:'Designer', matricula:'AMAS-006', entrada:'2024-06-10', status:'regular', senha:'senha123', primeiroLogin:false },
  { id:7, nome:'Roberto Alves', cpf:'777.888.999-00', email:'roberto@email.com', tel:'(61) 9 9777-7777', nasc:'1975-12-03', end:'QC 2, São Sebastião–DF', prof:'Mecânico', matricula:'AMAS-007', entrada:'2024-07-15', status:'inadimplente', senha:'senha123', primeiroLogin:false },
  { id:8, nome:'Fernanda Dias', cpf:'888.999.000-11', email:'fernanda@email.com', tel:'(61) 9 9888-8888', nasc:'1993-04-18', end:'QC 7, São Sebastião–DF', prof:'Contadora', matricula:'AMAS-008', entrada:'2024-08-20', status:'regular', senha:'senha123', primeiroLogin:false },
];

const contribuicoes = JSON.parse(localStorage.getItem('amas_contrib') || 'null') || [
  { id:1, assocId:1, assocNome:'João da Silva', mes:'2025-03', valor:200, status:'aprovado', msg:'' },
  { id:2, assocId:2, assocNome:'Maria Oliveira', mes:'2025-03', valor:200, status:'analise', msg:'' },
  { id:3, assocId:3, assocNome:'Carlos Ferreira', mes:'2025-03', valor:200, status:'revisao', msg:'Comprovante ilegível. Favor reenviar.' },
  { id:4, assocId:4, assocNome:'Ana Souza', mes:'2025-02', valor:200, status:'aprovado', msg:'' },
  { id:5, assocId:1, assocNome:'João da Silva', mes:'2025-02', valor:200, status:'aprovado', msg:'' },
];

function saveData() {
  localStorage.setItem('amas_associados', JSON.stringify(associados));
  localStorage.setItem('amas_contrib', JSON.stringify(contribuicoes));
}

let currentProfile = 'admin';
let loggedUser = null;

// ─── THEME ───
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.querySelectorAll('.btn-theme').forEach(b => b.textContent = isDark ? '🌙' : '☀️');
}

// ─── TOAST ───
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// ─── CPF MASK ───
function maskCPF(el) {
  let v = el.value.replace(/\D/g,'');
  if (v.length > 11) v = v.slice(0,11);
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
       .replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
       .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  el.value = v;
}

// ─── LOGIN MODAL ───
function openLoginModal() {
  document.getElementById('loginModal').classList.add('open');
}
function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('open');
  document.getElementById('login-error').style.display = 'none';
}
function setProfile(p) {
  currentProfile = p;
  document.querySelectorAll('.profile-tab').forEach((t,i) => {
    t.classList.toggle('active', ['admin','associado','empresario'][i] === p);
  });
}
function fazerLogin() {
  const user = document.getElementById('login-user').value.trim();
  const pass = document.getElementById('login-pass').value.trim();
  const err = document.getElementById('login-error');
  err.style.display = 'none';

  if (currentProfile === 'admin') {
    if (user === 'admin' && pass === 'admin123') {
      closeLoginModal(); openPanel('admin'); renderAdmin();
    } else { err.style.display = 'block'; }
  } else if (currentProfile === 'associado') {
    const a = associados.find(x => x.cpf === user);
    if (!a) { err.style.display = 'block'; return; }
    if (a.primeiroLogin) {
      loggedUser = a; closeLoginModal(); openPanel('associado');
      document.getElementById('primeiro-login-section').classList.add('show');
      document.getElementById('perfil-normal').style.display = 'none';
    } else if (a.senha === pass) {
      loggedUser = a; closeLoginModal(); openPanel('associado'); renderAssociado();
    } else { err.style.display = 'block'; }
  } else if (currentProfile === 'empresario') {
    if (user === 'emp' && pass === 'emp123') {
      closeLoginModal(); openPanel('empresario');
    } else { err.style.display = 'block'; }
  }
}

// ─── PANELS ───
function openPanel(type) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('open'));
  document.getElementById('panel' + type.charAt(0).toUpperCase() + type.slice(1)).classList.add('open');
  document.body.style.overflow = 'hidden';
}
function logout() {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('open'));
  document.body.style.overflow = '';
  loggedUser = null;
}

// ─── ADMIN ───
function showAdminSection(s) {
  document.querySelectorAll('#panelAdmin .panel-section').forEach(x => x.classList.remove('active'));
  document.getElementById('admin-' + s).classList.add('active');
  document.querySelectorAll('#panelAdmin .sidebar-item').forEach(x => x.classList.remove('active'));
  event.currentTarget.classList.add('active');
}

function renderAdmin() {
  renderAssocTable(associados);
  renderFinanceiro();
  renderCharts();
  updateStats();
}

function updateStats() {
  const total = associados.length;
  const reg = associados.filter(a => a.status === 'regular').length;
  const pend = associados.filter(a => a.status === 'pendente').length;
  const inad = associados.filter(a => a.status === 'inadimplente').length;
  document.getElementById('sc-total').textContent = total;
  document.getElementById('sc-regular').textContent = reg;
  document.getElementById('sc-pendente').textContent = pend;
  document.getElementById('sc-inadimplente').textContent = inad;
}

function badgeHTML(status) {
  const map = { regular:'badge-regular', pendente:'badge-pendente', inadimplente:'badge-inadimplente', analise:'badge-analise', aprovado:'badge-aprovado', revisao:'badge-revisao', recusado:'badge-recusado' };
  const labels = { regular:'Regular', pendente:'Pendente', inadimplente:'Inadimplente', analise:'Em Análise', aprovado:'Aprovado', revisao:'Revisão Solicitada', recusado:'Recusado' };
  return `<span class="badge ${map[status]||''}">${labels[status]||status}</span>`;
}

function renderAssocTable(list) {
  const tb = document.getElementById('assoc-tbody');
  tb.innerHTML = list.map(a => `<tr><td><b>${a.nome}</b></td><td>${a.cpf}</td><td>${a.email}</td><td>${a.matricula}</td><td>${badgeHTML(a.status)}</td><td><button class="action-btn" onclick="alterarStatus(${a.id})">✏️ Status</button> <button class="action-btn danger" onclick="excluirAssociado(${a.id})">🗑️</button></td></tr>`).join('');
}

function filtrarAssociados(q) {
  const f = associados.filter(a => a.nome.toLowerCase().includes(q.toLowerCase()) || a.cpf.includes(q));
  renderAssocTable(f);
}

function alterarStatus(id) {
  const a = associados.find(x => x.id === id);
  if (!a) return;
  const ops = ['regular','pendente','inadimplente'];
  const cur = ops.indexOf(a.status);
  a.status = ops[(cur + 1) % ops.length];
  saveData(); renderAssocTable(associados); updateStats();
  showToast(`Status de ${a.nome} alterado para ${a.status}`);
}

function excluirAssociado(id) {
  const idx = associados.findIndex(x => x.id === id);
  if (idx === -1) return;
  if (!confirm(`Excluir o associado ${associados[idx].nome}?`)) return;
  associados.splice(idx, 1); saveData(); renderAssocTable(associados); updateStats();
  showToast('Associado excluído.');
}

function renderFinanceiro() {
  const tb = document.getElementById('financeiro-tbody');
  const pending = contribuicoes.filter(c => c.status !== 'aprovado');
  tb.innerHTML = pending.map(c => `<tr><td><b>${c.assocNome}</b></td><td>${formatMes(c.mes)}</td><td>R$ ${c.valor},00</td><td>${badgeHTML(c.status)}</td><td><button class="action-btn" onclick="aprovarContrib(${c.id})">✅ Aprovar</button> <button class="action-btn danger" onclick="revisaoContrib(${c.id})">⚠️ Revisão</button></td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--text-muted)">Nenhum comprovante pendente</td></tr>';
}

function formatMes(m) {
  if (!m) return '—';
  const [y,mo] = m.split('-');
  const months = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  return `${months[parseInt(mo)-1]}/${y}`;
}

function aprovarContrib(id) {
  const c = contribuicoes.find(x => x.id === id);
  if (!c) return;
  c.status = 'aprovado';
  const a = associados.find(x => x.id === c.assocId);
  if (a) a.status = 'regular';
  saveData(); renderFinanceiro(); updateStats();
  showToast('Comprovante aprovado! ✅');
}

function revisaoContrib(id) {
  const msg = prompt('Mensagem para o associado:');
  if (msg === null) return;
  const c = contribuicoes.find(x => x.id === id);
  if (!c) return;
  c.status = 'revisao'; c.msg = msg || 'Comprovante inválido. Favor reenviar.';
  saveData(); renderFinanceiro();
  showToast('Revisão solicitada. ⚠️');
}

function renderCharts() {
  const data = [
    { label: 'Regulares', val: associados.filter(a => a.status==='regular').length, max: associados.length },
    { label: 'Pendentes', val: associados.filter(a => a.status==='pendente').length, max: associados.length },
    { label: 'Inadimplentes', val: associados.filter(a => a.status==='inadimplente').length, max: associados.length },
    { label: 'Total', val: associados.length, max: associados.length },
  ];
  renderBarChart('chart-bars', data);
  const relData = [
    { label: 'Out', val: 1800, max: 3000 }, { label: 'Nov', val: 2100, max: 3000 },
    { label: 'Dez', val: 1650, max: 3000 }, { label: 'Jan', val: 2300, max: 3000 },
    { label: 'Fev', val: 2000, max: 3000 }, { label: 'Mar', val: 2400, max: 3000 },
  ];
  renderBarChart('chart-relatorio', relData);
}

function renderBarChart(containerId, data) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const maxVal = Math.max(...data.map(d => d.max || d.val), 1);
  el.innerHTML = data.map(d => { const h = Math.round((d.val / maxVal) * 160); return `<div class="chart-bar-wrap"><div class="chart-bar" style="height:${h}px" data-val="${d.val}"></div><span class="chart-bar-label">${d.label}</span></div>`; }).join('');
}

// ─── MODAL CADASTRO ───
function openCadastroModal() {
  document.getElementById('cadastroModal').classList.add('open');
}
function closeCadastroModal() {
  document.getElementById('cadastroModal').classList.remove('open');
}
function cadastrarAssociado() {
  const nome = document.getElementById('c-nome').value.trim();
  const cpf = document.getElementById('c-cpf').value.trim();
  const email = document.getElementById('c-email').value.trim();
  if (!nome || !cpf) { showToast('⚠️ Nome e CPF são obrigatórios.'); return; }
  if (associados.find(a => a.cpf === cpf)) { showToast('⚠️ CPF já cadastrado!'); return; }
  const id = associados.length + 1;
  const newAssoc = {
    id, nome, cpf, email,
    tel: document.getElementById('c-tel').value,
    nasc: document.getElementById('c-nasc').value,
    end: document.getElementById('c-end').value,
    prof: document.getElementById('c-prof').value,
    status: document.getElementById('c-status').value,
    matricula: `AMAS-${String(id).padStart(3,'0')}`,
    entrada: new Date().toISOString().slice(0,10),
    senha: null, primeiroLogin: true
  };
  associados.push(newAssoc);
  saveData(); renderAssocTable(associados); updateStats(); closeCadastroModal();
  showToast(`✅ ${nome} cadastrado com sucesso!`);
}

// ─── ASSOCIADO ───
function showAssocSection(s) {
  document.querySelectorAll('#panelAssociado .panel-section').forEach(x => x.classList.remove('active'));
  document.getElementById('assoc-' + s).classList.add('active');
  document.querySelectorAll('#panelAssociado .sidebar-item').forEach(x => x.classList.remove('active'));
  event.currentTarget.classList.add('active');
}

function renderAssociado() {
  if (!loggedUser) return;
  const a = loggedUser;
  document.getElementById('assoc-panel-name').textContent = `👤 ${a.nome}`;
  document.getElementById('assoc-nome-display').textContent = a.nome;
  document.getElementById('assoc-matricula-display').textContent = a.matricula;
  const statusBadge = document.getElementById('assoc-status-display');
  const sMap = { regular:'✅ Regular', pendente:'⏳ Pendente', inadimplente:'⚠️ Inadimplente' };
  statusBadge.textContent = sMap[a.status] || a.status;
  statusBadge.style.background = a.status==='regular' ? 'rgba(16,185,129,0.25)' : a.status==='inadimplente' ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)';
  statusBadge.style.color = a.status==='regular' ? '#6ee7b7' : a.status==='inadimplente' ? '#fca5a5' : '#fcd34d';
  const dadosTable = document.getElementById('assoc-dados-table');
  const fields = [['Nome',a.nome],['CPF',a.cpf],['Email',a.email],['Telefone',a.tel],['Endereço',a.end],['Profissão',a.prof],['Matrícula',a.matricula],['Membro desde',formatMes(a.entrada?.slice(0,7))]];
  dadosTable.innerHTML = fields.map(([l,v]) => `<div><div style="font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">${l}</div><div style="font-size:15px;color:var(--text)">${v||'—'}</div></div>`).join('');
  renderHistorico();
}

function definirSenha() {
  const ns = document.getElementById('nova-senha').value;
  const cs = document.getElementById('confirma-senha').value;
  if (!ns || ns.length < 6) { showToast('⚠️ A senha deve ter ao menos 6 caracteres.'); return; }
  if (ns !== cs) { showToast('⚠️ As senhas não coincidem.'); return; }
  loggedUser.senha = ns; loggedUser.primeiroLogin = false;
  saveData();
  document.getElementById('primeiro-login-section').classList.remove('show');
  document.getElementById('perfil-normal').style.display = '';
  renderAssociado();
  showToast('✅ Senha definida com sucesso! Bem-vindo(a)!');
}

function fileSelected(input) {
  const area = document.getElementById('uploadArea');
  if (input.files.length > 0) {
    area.innerHTML = `<div class="upload-icon">✅</div><div class="upload-text">${input.files[0].name}</div><div class="upload-sub">Arquivo selecionado</div>`;
  }
}

function enviarContribuicao() {
  if (!loggedUser) return;
  const mes = document.getElementById('contrib-mes').value;
  const valor = document.getElementById('contrib-valor').value;
  if (!mes || !valor) { showToast('⚠️ Preencha mês e valor.'); return; }
  const c = { id: contribuicoes.length+1, assocId: loggedUser.id, assocNome: loggedUser.nome, mes, valor: parseFloat(valor), status: 'analise', msg: '' };
  contribuicoes.push(c);
  const a = associados.find(x => x.id === loggedUser.id);
  if (a) a.status = 'regular';
  saveData(); renderHistorico();
  showToast('✅ Comprovante enviado! Em análise.');
  document.getElementById('contrib-mes').value = '';
  document.getElementById('contrib-valor').value = '';
  document.getElementById('uploadArea').innerHTML = `<div class="upload-icon">📎</div><div class="upload-text">Clique para anexar comprovante</div><div class="upload-sub">Imagem ou PDF aceitos</div>`;
}

function renderHistorico() {
  if (!loggedUser) return;
  const minhas = contribuicoes.filter(c => c.assocId === loggedUser.id).reverse();
  const el = document.getElementById('historico-list');
  if (!minhas.length) { el.innerHTML = '<p style="color:var(--text-muted)">Nenhuma contribuição registrada ainda.</p>'; return; }
  el.innerHTML = minhas.map(c => `<div class="historico-item"><div class="historico-icon">${c.status==='aprovado'?'✅':c.status==='analise'?'🔄':c.status==='revisao'?'⚠️':'❌'}</div><div class="historico-info"><h4>Contribuição – ${formatMes(c.mes)}</h4><p>Valor: R$ ${c.valor},00 &nbsp;|&nbsp; ${badgeHTML(c.status)}</p>${c.msg ? `<div class="historico-msg">💬 Mensagem: ${c.msg}</div>` : ''}</div></div>`).join('');
}

// ─── EMPRESÁRIO ───
function consultarAssociado() {
  const cpf = document.getElementById('emp-cpf').value.trim();
  if (!cpf) { showToast('⚠️ Informe um CPF.'); return; }
  const a = associados.find(x => x.cpf === cpf);
  const result = document.getElementById('emp-result');
  result.style.display = 'block';
  if (!a) {
    document.getElementById('emp-result-nome').textContent = 'Associado não encontrado';
    document.getElementById('emp-result-cpf').textContent = `CPF: ${cpf}`;
    document.getElementById('emp-result-status').innerHTML = badgeHTML('inadimplente');
    document.getElementById('emp-result-data').textContent = new Date().toLocaleString('pt-BR');
    const bc = document.getElementById('emp-beneficio');
    bc.className = 'beneficio-card nok';
    bc.innerHTML = '<span class="bc-icon">❌</span><span>CPF não encontrado no sistema AMAS. Benefício não liberado.</span>';
    return;
  }
  document.getElementById('emp-result-nome').textContent = a.nome;
  document.getElementById('emp-result-cpf').textContent = `CPF: ${a.cpf}`;
  document.getElementById('emp-result-status').innerHTML = badgeHTML(a.status);
  document.getElementById('emp-result-data').textContent = new Date().toLocaleString('pt-BR');
  const bc = document.getElementById('emp-beneficio');
  const ok = a.status === 'regular';
  bc.className = `beneficio-card ${ok?'ok':'nok'}`;
  bc.innerHTML = ok ? `<span class="bc-icon">✅</span><span>Benefício liberado — ${a.nome} está em dia com a AMAS.</span>` : `<span class="bc-icon">❌</span><span>Benefício não liberado — associado com status "${a.status}".</span>`;
}

// ─── FORMULÁRIO ASSOCIAÇÃO ───
function enviarFormAssoc() {
  const nome = document.getElementById('f-nome').value.trim();
  const cpf = document.getElementById('f-cpf').value.trim();
  const email = document.getElementById('f-email').value.trim();
  if (!nome || !cpf || !email) { showToast('⚠️ Preencha todos os campos obrigatórios.'); return; }
  document.getElementById('assoc-form').style.display = 'none';
  document.getElementById('assoc-success').style.display = 'block';
}

// ─── CLOSE MODAL OVERLAY ───
document.getElementById('loginModal').addEventListener('click', function(e) {
  if (e.target === this) closeLoginModal();
});
document.getElementById('cadastroModal').addEventListener('click', function(e) {
  if (e.target === this) closeCadastroModal();
});

// ─── KEYBOARD LOGIN ───
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.getElementById('loginModal').classList.contains('open')) fazerLogin();
});