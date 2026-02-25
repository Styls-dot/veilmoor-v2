const BASE = '';

function getToken() {
  return localStorage.getItem('veilmoor_token');
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export async function register(username, password) {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return handleResponse(res);
}

export async function login(username, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return handleResponse(res);
}

export async function fetchPlayer() {
  const res = await fetch(`${BASE}/api/player`, { headers: authHeaders() });
  return handleResponse(res);
}

export async function fetchInventory() {
  const res = await fetch(`${BASE}/api/inventory`, { headers: authHeaders() });
  return handleResponse(res);
}

export async function startAction(action_type, action_target) {
  const res = await fetch(`${BASE}/api/action/start`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action_type, action_target }),
  });
  return handleResponse(res);
}

export async function stopAction() {
  const res = await fetch(`${BASE}/api/action/stop`, {
    method: 'POST',
    headers: authHeaders(),
  });
  return handleResponse(res);
}

export async function equipItem(slot, itemId) {
  const res = await fetch(`${BASE}/api/equipment/equip`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ slot, itemId }),
  });
  return handleResponse(res);
}

export async function unequipItem(slot) {
  const res = await fetch(`${BASE}/api/equipment/unequip`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ slot }),
  });
  return handleResponse(res);
}
