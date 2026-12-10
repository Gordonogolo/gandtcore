// ========================================
// G & T Core Admin Panel - Supabase Integration
// New Two-Division Architecture
// ========================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// ========================================
// CONFIGURATION
// ========================================
const SUPABASE_URL = 'https://uhejuoltkljshgqdbwsf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVoZWp1b2x0a2xqc2hncWRid3NmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NjA0MTIsImV4cCI6MjExMjIzNjQxMn0.IQGnCYHEO4Jw4ta2sfkuIVY0z_eR3Q7PR3CT9XkqNfk';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ========================================
// STATE
// ========================================
let currentUser = null;
let currentEditId = null;
let currentTable = 'services';

// ========================================
// UTILITY FUNCTIONS
// ========================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const showToast = (message, type = 'success') => {
  const container = $('#toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.style.cssText = `
    padding: 14px 20px;
    background: ${type === 'success' ? 'rgba(16,185,129,0.9)' : type === 'error' ? 'rgba(239,68,68,0.9)' : 'rgba(59,130,246,0.9)'};
    color: #0F172A;
    border-radius: 10px;
    font-weight: 500;
    font-size: 14px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    animation: slideIn 0.3s ease;
    max-width: 360px;
  `;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
};

const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const formatTags = (tags) => {
  if (!Array.isArray(tags) || tags.length === 0) return '<span style="color:#64748B">—</span>';
  return tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');
};

const openModal = (id) => {
  $(`#${id}`).classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => $(`#${id} input, #${id} textarea, #${id} select`)?.focus(), 100);
};

const closeModal = (id) => {
  $(`#${id}`).classList.remove('open');
  document.body.style.overflow = '';
  $(`#${id} form`).reset();
  currentEditId = null;
  $(`#${id} [name="id"]`).value = '';
  $(`#${id} h3`).textContent = $(`#${id} h3`).textContent.replace('Edit', 'Add');
};

const showLoading = (btn) => {
  btn.disabled = true;
  const loader = btn.querySelector('.btn-loader');
  const text = btn.querySelector('.btn-text');
  if (loader) loader.style.display = 'block';
  if (text) text.style.display = 'none';
};

const hideLoading = (btn) => {
  btn.disabled = false;
  const loader = btn.querySelector('.btn-loader');
  const text = btn.querySelector('.btn-text');
  if (loader) loader.style.display = 'none';
  if (text) text.style.display = 'inline';
};

// ========================================
// AUTHENTICATION
// ========================================
async function checkAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    currentUser = session.user;
    const role = session.user.app_metadata?.role;
    if (role !== 'admin') {
      await supabase.auth.signOut();
      showToast('Admin access required', 'error');
      return false;
    }
    showAdminApp();
    return true;
  }
  return false;
}

async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  
  const role = data.user.app_metadata?.role;
  if (role !== 'admin') {
    await supabase.auth.signOut();
    throw new Error('Admin access required');
  }
  
  currentUser = data.user;
  showAdminApp();
}

async function signOut() {
  await supabase.auth.signOut();
  currentUser = null;
  showLoginRequired();
}

function showAdminApp() {
  $('#login-required').classList.add('hidden');
  $('#admin-app').classList.remove('hidden');
  $('#admin-email').textContent = currentUser?.email || 'Admin';
  loadAllData().catch((error) => showToast(error.message, 'error'));
}

function showLoginRequired() {
  $('#login-required').classList.remove('hidden');
  $('#admin-app').classList.add('hidden');
}

// ========================================
// DATA FETCHING
// ========================================
async function fetchTable(table, options = {}) {
  let query = supabase.from(table).select('*');
  
  if (options.order) {
    query = query.order(options.order.column, { ascending: options.order.ascending !== false });
  }
  
  if (options.filter) {
    query = query.eq(options.filter.column, options.filter.value);
  }
  
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

async function loadAllData() {
  await Promise.all([
    loadDivisions(),
    loadServices(),
    loadProjects(),
    loadProcessSteps(),
    loadFAQs(),
    loadTeamMembers(),
    loadCompanyValues(),
    loadContactInfo(),
    loadSiteSettings()
  ]);
}

async function loadDivisions() {
  const data = await fetchTable('divisions', { order: { column: 'display_order' } });
  renderTable('divisions-tbody', data, renderDivisionRow);
}

async function loadServices() {
  const data = await fetchTable('services', { order: { column: 'display_order' } });
  renderTable('services-tbody', data, renderServiceRow);
}

async function loadProjects() {
  const data = await fetchTable('projects', { order: { column: 'display_order' } });
  renderTable('projects-tbody', data, renderProjectRow);
}

async function loadProcessSteps() {
  const data = await fetchTable('process_steps', { order: { column: 'display_order' } });
  renderTable('process-tbody', data, renderProcessRow);
}

async function loadFAQs() {
  const data = await fetchTable('faqs', { order: { column: 'display_order' } });
  renderTable('faqs-tbody', data, renderFAQRow);
}

async function loadTeamMembers() {
  const data = await fetchTable('team_members', { order: { column: 'display_order' } });
  renderTable('team-tbody', data, renderTeamRow);
}

async function loadCompanyValues() {
  const data = await fetchTable('company_values', { order: { column: 'display_order' } });
  renderTable('values-tbody', data, renderValueRow);
}

async function loadContactInfo() {
  const { data, error } = await supabase.from('contact_info').select('*').single();
  if (error && error.code !== 'PGRST116') throw error;
  if (data) {
    $('#contact-whatsapp').value = data.whatsapp_number || '';
    $('#contact-call').value = data.call_number || '';
    $('#contact-location').value = data.location || '';
    $('#contact-hours').value = data.hours || '';
    $('#contact-msg').value = data.whatsapp_default_message || '';
    $('#contact-email').value = data.email || '';
  }
}

async function loadSiteSettings() {
  const { data, error } = await supabase.from('site_settings').select('*').single();
  if (error && error.code !== 'PGRST116') throw error;
  if (data) {
    $('#setting-name').value = data.site_name || '';
    $('#setting-tagline').value = data.parent_tagline || '';
    $('#setting-hero-headline').value = data.hero_headline || '';
    $('#setting-hero-sub').value = data.hero_subheadline || '';
    $('#setting-meta-title').value = data.meta_title || '';
    $('#setting-meta-description').value = data.meta_description || '';
    $('#setting-og-image').value = data.og_image || '';
  }
}

// ========================================
// TABLE RENDERING
// ========================================
function renderTable(tbodyId, data, rowRenderer) {
  const tbody = $(`#${tbodyId}`);
  if (!data.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="100%" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
          <p>No items yet. Click "Add" to create one.</p>
        </td>
      </tr>
    `;
    return;
  }
  tbody.innerHTML = data.map(rowRenderer).join('');
}

function renderDivisionRow(d) {
  return `
    <tr data-id="${d.id}">
      <td class="cell-title">${escapeHtml(d.name)}</td>
      <td><code style="color:#93C5FD; font-size:12px;">${escapeHtml(d.slug)}</code></td>
      <td><span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:16px;height:16px;border-radius:4px;background:${escapeHtml(d.color_hex)};border:1px solid #E5E7EB;"></span>${escapeHtml(d.color_hex)}</span></td>
      <td>${formatTags(d.features)}</td>
      <td>${d.display_order}</td>
      <td><span class="status-badge ${d.is_active ? 'active' : 'inactive'}">${d.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <div class="cell-actions">
          <button class="btn-icon edit-btn" data-id="${d.id}" data-table="division" aria-label="Edit ${escapeHtml(d.name)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete-btn" data-id="${d.id}" data-table="division" aria-label="Delete ${escapeHtml(d.name)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function renderServiceRow(s) {
  const div = window.allDivisions?.find(d => d.id === s.division_id);
  return `
    <tr data-id="${s.id}">
      <td class="cell-title">${escapeHtml(s.title)}</td>
      <td>${div ? `<span class="badge badge-primary">${escapeHtml(div.name)}</span>` : '—'}</td>
      <td><code style="color:#93C5FD; font-size:12px;">${escapeHtml(s.slug)}</code></td>
      <td>${formatTags(s.features)}</td>
      <td>${formatTags(s.examples)}</td>
      <td>${s.display_order}</td>
      <td><span class="status-badge ${s.is_active ? 'active' : 'inactive'}">${s.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <div class="cell-actions">
          <button class="btn-icon edit-btn" data-id="${s.id}" data-table="service" aria-label="Edit ${escapeHtml(s.title)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete-btn" data-id="${s.id}" data-table="service" aria-label="Delete ${escapeHtml(s.title)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function renderProjectRow(p) {
  const div = window.allDivisions?.find(d => d.id === p.division_id);
  const statusLabels = { 'completed': 'Completed', 'in-progress': 'In Progress', 'demo': 'Demo Project' };
  return `
    <tr data-id="${p.id}">
      <td class="cell-title">${escapeHtml(p.title)}</td>
      <td>${div ? `<span class="badge badge-primary">${escapeHtml(div.name)}</span>` : '—'}</td>
      <td><span class="tag">${escapeHtml(p.category)}</span></td>
      <td><span class="status-badge ${p.project_status === 'completed' ? 'active' : p.project_status === 'in-progress' ? 'pending' : 'inactive'}">${statusLabels[p.project_status] || p.project_status}</span></td>
      <td>${p.display_order}</td>
      <td><span class="status-badge ${p.is_active ? 'active' : 'inactive'}">${p.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <div class="cell-actions">
          <button class="btn-icon edit-btn" data-id="${p.id}" data-table="project" aria-label="Edit ${escapeHtml(p.title)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete-btn" data-id="${p.id}" data-table="project" aria-label="Delete ${escapeHtml(p.title)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function renderProcessRow(p) {
  const div = window.allDivisions?.find(d => d.id === p.division_id);
  return `
    <tr data-id="${p.id}">
      <td>${div ? `<span class="badge badge-primary">${escapeHtml(div.name)}</span>` : '—'}</td>
      <td><strong style="color:#10B981;">${p.step_number}</strong></td>
      <td class="cell-title">${escapeHtml(p.title)}</td>
      <td style="max-width: 400px;">${escapeHtml(p.description)}</td>
      <td>${p.display_order}</td>
      <td><span class="status-badge ${p.is_active ? 'active' : 'inactive'}">${p.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <div class="cell-actions">
          <button class="btn-icon edit-btn" data-id="${p.id}" data-table="process" aria-label="Edit step ${p.step_number}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete-btn" data-id="${p.id}" data-table="process" aria-label="Delete step ${p.step_number}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function renderFAQRow(f) {
  const div = window.allDivisions?.find(d => d.id === f.division_id);
  return `
    <tr data-id="${f.id}">
      <td class="cell-title" style="max-width: 500px;">${escapeHtml(f.question)}</td>
      <td>${div ? `<span class="badge badge-primary">${escapeHtml(div.name)}</span>` : '—'}</td>
      <td>${f.display_order}</td>
      <td><span class="status-badge ${f.is_active ? 'active' : 'inactive'}">${f.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <div class="cell-actions">
          <button class="btn-icon edit-btn" data-id="${f.id}" data-table="faq" aria-label="Edit FAQ">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete-btn" data-id="${f.id}" data-table="faq" aria-label="Delete FAQ">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function renderTeamRow(t) {
  return `
    <tr data-id="${t.id}">
      <td class="cell-title">${escapeHtml(t.name)}</td>
      <td>${escapeHtml(t.role)}</td>
      <td><img src="${escapeHtml(t.photo_url)}" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover;" onerror="this.style.display='none'"></td>
      <td>${formatTags(t.specialties)}</td>
      <td>${t.display_order}</td>
      <td><span class="status-badge ${t.is_active ? 'active' : 'inactive'}">${t.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <div class="cell-actions">
          <button class="btn-icon edit-btn" data-id="${t.id}" data-table="team" aria-label="Edit ${escapeHtml(t.name)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete-btn" data-id="${t.id}" data-table="team" aria-label="Delete ${escapeHtml(t.name)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function renderValueRow(v) {
  return `
    <tr data-id="${v.id}">
      <td class="cell-title">${escapeHtml(v.title)}</td>
      <td style="max-width: 400px;">${escapeHtml(v.description)}</td>
      <td>${v.display_order}</td>
      <td><span class="status-badge ${v.is_active ? 'active' : 'inactive'}">${v.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <div class="cell-actions">
          <button class="btn-icon edit-btn" data-id="${v.id}" data-table="value" aria-label="Edit ${escapeHtml(v.title)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon delete-btn" data-id="${v.id}" data-table="value" aria-label="Delete ${escapeHtml(v.title)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

// ========================================
// CRUD OPERATIONS
// ========================================
async function handleCreate(table, formData) {
  const { error } = await supabase.from(table).insert(formData);
  if (error) throw error;
  return true;
}

async function handleUpdate(table, id, formData) {
  const { error } = await supabase.from(table).update(formData).eq('id', id);
  if (error) throw error;
  return true;
}

async function handleDelete(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
  return true;
}

// ========================================
// FORM HANDLERS
// ========================================
function getFormData(form) {
  const fd = new FormData(form);
  const data = {};
  for (const [key, value] of fd.entries()) {
    if (key === 'features' || key === 'examples' || key === 'specialties') {
      data[key] = value.split('\n').map(s => s.trim()).filter(Boolean);
    } else if (key === 'tags') {
      data[key] = value.split(',').map(s => s.trim()).filter(Boolean);
    } else if (key === 'is_active') {
      data[key] = value === 'on';
    } else if (key === 'display_order' || key === 'step_number') {
      data[key] = parseInt(value) || 0;
    } else {
      data[key] = value;
    }
  }
  delete data.id;
  const active = form.querySelector('[name="is_active"]');
  if (active) data.is_active = active.checked;
  return data;
}

function populateForm(form, data) {
  for (const [key, value] of Object.entries(data)) {
    const field = form.querySelector(`[name="${key}"]`);
    if (!field) continue;
    
    if (field.type === 'checkbox') {
      field.checked = Boolean(value);
    } else if (field.type === 'hidden') {
      field.value = value;
    } else if (Array.isArray(value)) {
      field.value = value.join('\n');
    } else {
      field.value = value;
    }
  }
  
  if (data.tags && form.id === 'form-project') {
    renderTags(data.tags);
  }
}

// ========================================
// TAGS INPUT (for projects)
// ========================================
let projectTags = [];

function renderTags(tags) {
  projectTags = [...tags];
  const container = $('#project-tags-container');
  const input = $('#project-tag-input');
  const hidden = $('#project-tags-hidden');
  
  container.querySelectorAll('.tag-chip').forEach(el => el.remove());
  
  tags.forEach(tag => {
    const chip = document.createElement('span');
    chip.className = 'tag-chip';
    chip.innerHTML = `${escapeHtml(tag)} <button type="button" aria-label="Remove ${escapeHtml(tag)}">&times;</button>`;
    chip.querySelector('button').addEventListener('click', () => removeTag(tag));
    container.insertBefore(chip, input);
  });
  
  hidden.value = tags.join(',');
}

function addTag(tag) {
  tag = tag.trim();
  if (!tag || projectTags.includes(tag)) return;
  projectTags.push(tag);
  renderTags(projectTags);
  $('#project-tag-input').value = '';
}

function removeTag(tag) {
  projectTags = projectTags.filter(t => t !== tag);
  renderTags(projectTags);
}

$('#project-tag-input')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addTag(e.target.value);
  }
  if (e.key === ',' && e.target.value.trim()) {
    e.preventDefault();
    addTag(e.target.value);
  }
});

// ========================================
// SVG PREVIEW (for projects)
// ========================================
$('#project-svg')?.addEventListener('input', (e) => {
  const preview = $('#project-svg-preview');
  const svg = e.target.value.trim();
  if (svg) {
    preview.style.display = 'block';
    preview.innerHTML = svg;
  } else {
    preview.style.display = 'none';
  }
});

// ========================================
// MODAL MANAGEMENT
// ========================================
const modals = {
  division: { modal: 'modal-division', form: 'form-division', table: 'divisions', loadFn: loadDivisions },
  service: { modal: 'modal-service', form: 'form-service', table: 'services', loadFn: loadServices },
  project: { modal: 'modal-project', form: 'form-project', table: 'projects', loadFn: loadProjects },
  process: { modal: 'modal-process', form: 'form-process', table: 'process_steps', loadFn: loadProcessSteps },
  faq: { modal: 'modal-faq', form: 'form-faq', table: 'faqs', loadFn: loadFAQs },
  team: { modal: 'modal-team', form: 'form-team', table: 'team_members', loadFn: loadTeamMembers },
  value: { modal: 'modal-value', form: 'form-value', table: 'company_values', loadFn: loadCompanyValues }
};

function openAddModal(type) {
  const m = modals[type];
  currentEditId = null;
  $(`#${m.modal} h3`).textContent = `Add ${type.charAt(0).toUpperCase() + type.slice(1)}`;
  $(`#${m.form}`).reset();
  if (type === 'project') { projectTags = []; renderTags([]); }
  openModal(m.modal);
}

async function openEditModal(type, id) {
  const m = modals[type];
  currentEditId = id;
  $(`#${m.modal} h3`).textContent = `Edit ${type.charAt(0).toUpperCase() + type.slice(1)}`;
  
  const { data, error } = await supabase.from(m.table).select('*').eq('id', id).single();
  if (error) throw error;
  
  populateForm($(`#${m.form}`), data);
  if (type === 'project' && data.tags) renderTags(data.tags);
  openModal(m.modal);
}

async function handleFormSubmit(type, e) {
  e.preventDefault();
  const m = modals[type];
  const form = $(`#${m.form}`);
  const submitBtn = form.querySelector('button[type="submit"]') || $(`#${m.modal} .btn-primary`);
  
  showLoading(submitBtn);
  
  try {
    const formData = getFormData(form);
    
    if (currentEditId) {
      await handleUpdate(m.table, currentEditId, formData);
      showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} updated successfully`);
    } else {
      await handleCreate(m.table, formData);
      showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} created successfully`);
    }
    
    closeModal(m.modal);
    await m.loadFn();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    hideLoading(submitBtn);
  }
}

async function confirmDelete(type, id) {
  if (!confirm(`Delete this ${type}? This cannot be undone.`)) return;
  
  const m = modals[type];
  try {
    await handleDelete(m.table, id);
    showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted`);
    await m.loadFn();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ========================================
// CONTACT & SETTINGS FORMS
// ========================================
async function saveSingleRow(table, values) {
  const { data, error } = await supabase.from(table).select('id').limit(1).maybeSingle();
  if (error) throw error;
  if (data) return handleUpdate(table, data.id, values);
  return handleCreate(table, values);
}

$('#contact-form-admin')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  showLoading(btn);
  
  try {
    const formData = getFormData(e.target);
    await saveSingleRow('contact_info', formData);
    showToast('Contact info saved');
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    hideLoading(btn);
  }
});

$('#settings-form-admin')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  showLoading(btn);
  
  try {
    const formData = getFormData(e.target);
    await saveSingleRow('site_settings', formData);
    showToast('Settings saved');
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    hideLoading(btn);
  }
});

// ========================================
// EVENT DELEGATION
// ========================================
document.addEventListener('click', async (e) => {
  // Tab switching
  const tab = e.target.closest('.admin-tab');
  if (tab) {
    $$('.admin-tab').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    $$('.admin-panel').forEach(p => p.classList.remove('active'));
    
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    $(`#panel-${tab.dataset.panel}`).classList.add('active');
    return;
  }
  
  // Add buttons
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    openAddModal(addBtn.dataset.add);
    return;
  }
  
  // Edit buttons
  const editBtn = e.target.closest('.edit-btn');
  if (editBtn) {
    await openEditModal(editBtn.dataset.table, editBtn.dataset.id);
    return;
  }
  
  // Delete buttons
  const deleteBtn = e.target.closest('.delete-btn');
  if (deleteBtn) {
    await confirmDelete(deleteBtn.dataset.table, deleteBtn.dataset.id);
    return;
  }
  
  // Modal close
  const closeBtn = e.target.closest('[data-dismiss], .modal-close');
  if (closeBtn) {
    closeModal(closeBtn.closest('.modal-overlay').id);
    return;
  }
  
  // Modal overlay click
  if (e.target.classList.contains('modal-overlay')) {
    closeModal(e.target.id);
    return;
  }
  
  // Logout
  if (e.target.id === 'logout-btn') {
    await signOut();
    return;
  }
});

// Form submissions
Object.entries(modals).forEach(([type, m]) => {
  $(`#${m.form}`)?.addEventListener('submit', (e) => handleFormSubmit(type, e));
});

// Escape key to close modals
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    $$('.modal-overlay.open').forEach(m => closeModal(m.id));
  }
});

// ========================================
// INITIALIZATION
// ========================================
async function init() {
  // Add toast animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn { from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); } }
    @keyframes slideOut { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(100px); } }
  `;
  document.head.appendChild(style);
  
  // Connect the login form
  $('#login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const errorEl = $('#login-error');
    errorEl.textContent = '';
    showLoading(btn);

    try {
      await signIn($('#login-email').value, $('#login-password').value);
      e.target.reset();
    } catch (error) {
      errorEl.textContent = error.message;
      showToast(error.message, 'error');
    } finally {
      hideLoading(btn);
    }
  });

  // Check for existing session
  await checkAuth();
  
  // Listen for auth changes
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      showLoginRequired();
    }
  });
}

init();