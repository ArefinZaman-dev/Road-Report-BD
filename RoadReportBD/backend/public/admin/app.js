const state = {
  token: localStorage.getItem('rrbd_admin_token') || '',
  user: JSON.parse(localStorage.getItem('rrbd_admin_user') || 'null'),
  currentTab: 'reports',
  selectedReportId: null,
};

const els = {
  loginView: document.getElementById('loginView'),
  dashboardView: document.getElementById('dashboardView'),
  loginForm: document.getElementById('loginForm'),
  loginEmail: document.getElementById('loginEmail'),
  loginPassword: document.getElementById('loginPassword'),
  loginError: document.getElementById('loginError'),
  adminIdentity: document.getElementById('adminIdentity'),
  pageTitle: document.getElementById('pageTitle'),
  statsGrid: document.getElementById('statsGrid'),
  reportsList: document.getElementById('reportsList'),
  usersList: document.getElementById('usersList'),
  auditList: document.getElementById('auditList'),
  statusFilter: document.getElementById('statusFilter'),
  categoryFilter: document.getElementById('categoryFilter'),
  reportSearch: document.getElementById('reportSearch'),
  roleFilter: document.getElementById('roleFilter'),
  userSearch: document.getElementById('userSearch'),
  refreshBtn: document.getElementById('refreshBtn'),
  logoutBtn: document.getElementById('logoutBtn'),
  statusDialog: document.getElementById('statusDialog'),
  modalTitle: document.getElementById('modalTitle'),
  modalReportInfo: document.getElementById('modalReportInfo'),
  modalStatus: document.getElementById('modalStatus'),
  modalNote: document.getElementById('modalNote'),
  saveStatusBtn: document.getElementById('saveStatusBtn'),
  cancelStatusBtn: document.getElementById('cancelStatusBtn'),
  toast: document.getElementById('toast'),
};

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove('hidden');
  window.setTimeout(() => els.toast.classList.add('hidden'), 2500);
}

function setView() {
  const loggedIn = state.token && state.user && ['admin', 'moderator'].includes(state.user.role);
  els.loginView.classList.toggle('hidden', Boolean(loggedIn));
  els.dashboardView.classList.toggle('hidden', !loggedIn);
  if (loggedIn) {
    els.adminIdentity.textContent = `${state.user.name} · ${state.user.role}`;
    loadDashboard();
  }
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: state.token ? `Bearer ${state.token}` : '',
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function statusBadge(status, label) {
  const safe = status || 'pending';
  return `<span class="status ${safe}">${label || safe.replace('_', ' ')}</span>`;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;',
  }[char]));
}

async function login(event) {
  event.preventDefault();
  els.loginError.textContent = '';
  try {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: els.loginEmail.value, password: els.loginPassword.value }),
    });
    if (!['admin', 'moderator'].includes(data.user.role)) {
      throw new Error('This dashboard is only for admin or moderator accounts.');
    }
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('rrbd_admin_token', state.token);
    localStorage.setItem('rrbd_admin_user', JSON.stringify(state.user));
    setView();
  } catch (error) {
    els.loginError.textContent = error.message;
  }
}

function logout() {
  localStorage.removeItem('rrbd_admin_token');
  localStorage.removeItem('rrbd_admin_user');
  state.token = '';
  state.user = null;
  setView();
}

async function loadStats() {
  const stats = await api('/api/admin/stats');
  const cards = [
    ['Total', stats.total_reports],
    ['Pending', stats.reports.pending],
    ['Approved', stats.reports.approved],
    ['In Progress', stats.reports.in_progress],
    ['Resolved', stats.reports.resolved],
    ['Users', stats.total_users],
  ];
  els.statsGrid.innerHTML = cards.map(([label, value]) => `
    <article class="stat-card"><strong>${Number(value || 0)}</strong><span>${label}</span></article>
  `).join('');
}

async function loadReports() {
  els.reportsList.innerHTML = '<div class="empty">Loading reports...</div>';
  const params = new URLSearchParams({
    status: els.statusFilter.value,
    category: els.categoryFilter.value,
    search: els.reportSearch.value.trim(),
    limit: '100',
  });
  const data = await api(`/api/admin/reports?${params}`);
  const reports = data.reports || [];
  if (!reports.length) {
    els.reportsList.innerHTML = '<div class="empty">No reports found.</div>';
    return;
  }
  els.reportsList.innerHTML = reports.map((report) => `
    <article class="report-card">
      ${report.photo_url
        ? `<a href="${escapeHtml(report.photo_url)}" target="_blank" rel="noopener" class="report-photo-link"><img class="report-img" src="${escapeHtml(report.photo_url)}" alt="Report photo" onerror="this.parentElement.outerHTML='<div class=&quot;report-img placeholder&quot;>Photo unavailable</div>'"></a>`
        : '<div class="report-img placeholder">No photo</div>'}
      <div>
        <div class="card-title"><h3>${escapeHtml(report.title)}</h3>${statusBadge(report.status, report.status_label)}</div>
        <div class="meta">
          <strong>Location:</strong> ${escapeHtml(report.location_name)}<br>
          <strong>Reporter:</strong> ${escapeHtml(report.user?.name || 'Unknown')} (${escapeHtml(report.user?.email || 'no email')})<br>
          <strong>Coordinates:</strong> ${Number(report.latitude).toFixed(5)}, ${Number(report.longitude).toFixed(5)}<br>
          <strong>Submitted:</strong> ${escapeHtml(report.created_at)} · <strong>Upvotes:</strong> ${Number(report.upvotes || 0)}<br>
          ${report.description ? `<strong>Description:</strong> ${escapeHtml(report.description)}<br>` : ''}
          ${report.admin_note ? `<strong>Admin note:</strong> ${escapeHtml(report.admin_note)}` : ''}
        </div>
      </div>
      <div class="actions">
        <button class="tiny-btn" data-action="status" data-id="${report.id}" data-title="${escapeHtml(report.title)}" data-location="${escapeHtml(report.location_name)}">Update</button>
        <button class="tiny-btn" data-action="quick" data-status="approved" data-id="${report.id}">Approve</button>
        <button class="tiny-btn" data-action="quick" data-status="in_progress" data-id="${report.id}">In Progress</button>
        <button class="tiny-btn" data-action="quick" data-status="resolved" data-id="${report.id}">Resolved</button>
        <button class="danger-btn" data-action="status" data-id="${report.id}" data-status="rejected" data-title="${escapeHtml(report.title)}" data-location="${escapeHtml(report.location_name)}">Reject</button>
      </div>
    </article>
  `).join('');
}

async function loadUsers() {
  els.usersList.innerHTML = '<div class="empty">Loading users...</div>';
  const params = new URLSearchParams({
    role: els.roleFilter.value,
    search: els.userSearch.value.trim(),
    limit: '100',
  });
  const data = await api(`/api/admin/users?${params}`);
  const users = data.users || [];
  if (!users.length) {
    els.usersList.innerHTML = '<div class="empty">No users found.</div>';
    return;
  }
  els.usersList.innerHTML = users.map((user) => `
    <article class="user-card">
      <div>
        <h3>${escapeHtml(user.name)} <span class="role-pill">${escapeHtml(user.role)}</span></h3>
        <p class="meta">
          ${escapeHtml(user.email)} · ${escapeHtml(user.phone)}<br>
          Reports: ${Number(user.total_reports || 0)} · Approved: ${Number(user.approved_reports || 0)} · Points: ${Number(user.points || 0)} · Active: ${user.is_active ? 'Yes' : 'No'}
        </p>
      </div>
      <div class="actions">
        ${state.user.role === 'admin' ? `
          <button class="tiny-btn" data-user-role="citizen" data-id="${user.id}">Citizen</button>
          <button class="tiny-btn" data-user-role="moderator" data-id="${user.id}">Moderator</button>
          <button class="tiny-btn" data-user-role="admin" data-id="${user.id}">Admin</button>
          <button class="danger-btn" data-user-active="${user.is_active ? 'false' : 'true'}" data-id="${user.id}">${user.is_active ? 'Disable' : 'Enable'}</button>
        ` : '<span class="meta">Role changes require admin role</span>'}
      </div>
    </article>
  `).join('');
}

async function loadAudit() {
  if (state.user.role !== 'admin') {
    els.auditList.innerHTML = '<div class="empty">Audit logs are available to admin accounts only.</div>';
    return;
  }
  els.auditList.innerHTML = '<div class="empty">Loading audit logs...</div>';
  const data = await api('/api/admin/audit-logs');
  const logs = data.logs || [];
  if (!logs.length) {
    els.auditList.innerHTML = '<div class="empty">No audit logs yet.</div>';
    return;
  }
  els.auditList.innerHTML = logs.map((log) => `
    <article class="audit-card">
      <strong>${escapeHtml(log.action)}</strong> on <strong>${escapeHtml(log.entity)}</strong>
      <p class="meta">By ${escapeHtml(log.actor?.name || 'System')} · ${new Date(log.createdAt).toLocaleString()}</p>
      <pre>${escapeHtml(JSON.stringify(log.details || {}, null, 2))}</pre>
    </article>
  `).join('');
}

async function loadDashboard() {
  await loadStats().catch((error) => showToast(error.message));
  if (state.currentTab === 'reports') await loadReports().catch((error) => showToast(error.message));
  if (state.currentTab === 'users') await loadUsers().catch((error) => showToast(error.message));
  if (state.currentTab === 'audit') await loadAudit().catch((error) => showToast(error.message));
}

function switchTab(tab) {
  state.currentTab = tab;
  document.querySelectorAll('.nav-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.add('hidden'));
  document.getElementById(`${tab}Tab`).classList.remove('hidden');
  els.pageTitle.textContent = tab === 'audit' ? 'Audit Logs' : tab[0].toUpperCase() + tab.slice(1);
  loadDashboard();
}

function openStatusDialog(reportId, title, location, status = 'approved') {
  state.selectedReportId = reportId;
  els.modalStatus.value = status;
  els.modalNote.value = '';
  els.modalReportInfo.textContent = `${title} · ${location}`;
  els.statusDialog.showModal();
}

async function saveStatus(status, note = '') {
  await api(`/api/admin/reports/${state.selectedReportId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
  });
  showToast('Status updated');
  if (els.statusDialog.open) els.statusDialog.close();
  await loadDashboard();
}

async function quickStatus(reportId, status) {
  state.selectedReportId = reportId;
  await saveStatus(status, '');
}

els.loginForm.addEventListener('submit', login);
els.logoutBtn.addEventListener('click', logout);
els.refreshBtn.addEventListener('click', loadDashboard);
els.statusFilter.addEventListener('change', loadReports);
els.categoryFilter.addEventListener('change', loadReports);
els.reportSearch.addEventListener('input', () => window.clearTimeout(window.rrSearchTimer));
els.reportSearch.addEventListener('keyup', () => {
  window.clearTimeout(window.rrSearchTimer);
  window.rrSearchTimer = window.setTimeout(loadReports, 350);
});
els.roleFilter.addEventListener('change', loadUsers);
els.userSearch.addEventListener('keyup', () => {
  window.clearTimeout(window.rrUserSearchTimer);
  window.rrUserSearchTimer = window.setTimeout(loadUsers, 350);
});
els.cancelStatusBtn.addEventListener('click', () => els.statusDialog.close());
els.saveStatusBtn.addEventListener('click', async () => {
  const status = els.modalStatus.value;
  const note = els.modalNote.value.trim();
  if (status === 'rejected' && !note) return showToast('Rejection note is required');
  await saveStatus(status, note).catch((error) => showToast(error.message));
});

document.addEventListener('click', async (event) => {
  const tab = event.target.closest('[data-tab]')?.dataset.tab;
  if (tab) return switchTab(tab);

  const statusButton = event.target.closest('[data-action="status"]');
  if (statusButton) {
    return openStatusDialog(
      statusButton.dataset.id,
      statusButton.dataset.title,
      statusButton.dataset.location,
      statusButton.dataset.status || 'approved'
    );
  }

  const quickButton = event.target.closest('[data-action="quick"]');
  if (quickButton) {
    return quickStatus(quickButton.dataset.id, quickButton.dataset.status).catch((error) => showToast(error.message));
  }

  const roleButton = event.target.closest('[data-user-role]');
  if (roleButton) {
    return api(`/api/admin/users/${roleButton.dataset.id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: roleButton.dataset.userRole }),
    }).then(() => { showToast('Role updated'); loadUsers(); }).catch((error) => showToast(error.message));
  }

  const activeButton = event.target.closest('[data-user-active]');
  if (activeButton) {
    return api(`/api/admin/users/${activeButton.dataset.id}/active`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: activeButton.dataset.userActive === 'true' }),
    }).then(() => { showToast('User updated'); loadUsers(); }).catch((error) => showToast(error.message));
  }
});

setView();
