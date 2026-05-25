// === SUPABASE CLIENT ===
// Verwendet die REST-API von Supabase direkt — kein SDK nötig.
// Tabelle "kv" mit zwei Spalten: key (text, primary), value (jsonb)

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('⚠️ Supabase ENV-Variablen fehlen! Siehe SETUP.md');
}

const HEADERS = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

// In-Memory Cache für Performance
const cache = new Map();

export async function dbGet(key, fallback = null) {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/kv?key=eq.${encodeURIComponent(key)}&select=value`,
      { headers: HEADERS }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.length === 0) return fallback;
    cache.set(key, data[0].value);
    return data[0].value;
  } catch (e) {
    console.error(`dbGet(${key}) failed:`, e);
    return cache.has(key) ? cache.get(key) : fallback;
  }
}

export async function dbSet(key, value) {
  try {
    cache.set(key, value);
    // Upsert via PostgREST: POST mit Prefer: resolution=merge-duplicates
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/kv?on_conflict=key`,
      {
        method: 'POST',
        headers: {
          ...HEADERS,
          'Prefer': 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify({ key, value }),
      }
    );
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`HTTP ${res.status}: ${txt}`);
    }
    return true;
  } catch (e) {
    console.error(`dbSet(${key}) failed:`, e);
    return false;
  }
}

// Realtime: alle Daten neu laden (alle 8 Sek polling)
export async function dbGetAll(keys) {
  try {
    const keyList = keys.map(k => `"${k}"`).join(',');
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/kv?key=in.(${keyList})&select=key,value`,
      { headers: HEADERS }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const out = {};
    keys.forEach(k => out[k] = null);
    data.forEach(row => out[row.key] = row.value);
    return out;
  } catch (e) {
    console.error('dbGetAll failed:', e);
    return null;
  }
}

// Verbindungstest
export async function dbHealthCheck() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/kv?select=key&limit=1`, { headers: HEADERS });
    return res.ok;
  } catch {
    return false;
  }
}
