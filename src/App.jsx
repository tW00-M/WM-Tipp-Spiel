import React, { useState, useEffect, useMemo } from 'react';
import { Trophy, Users, Calendar, Coins, Settings, LogOut, Plus, Check, X, Edit2, Trash2, Lock, AlertCircle, Sparkles, Target, Clock, ChevronRight, Crown, MapPin, KeyRound, Fuel, ArrowLeft, TrendingUp, Star, ChevronUp, ChevronDown, Minus } from 'lucide-react';
import { dbGet, dbSet, dbGetAll, dbHealthCheck } from './supabase.js';

// === STADIEN ===
const STADIUMS = {
  metlife:   { city: 'New York/New Jersey', name: 'MetLife Stadium',          cap: 82500 },
  azteca:    { city: 'Mexico City',          name: 'Estadio Azteca',           cap: 87523 },
  bbva:      { city: 'Monterrey',            name: 'Estadio BBVA',             cap: 53460 },
  akron:     { city: 'Guadalajara',          name: 'Estadio Akron',            cap: 49850 },
  att:       { city: 'Dallas (Arlington)',   name: 'AT&T Stadium',             cap: 94000 },
  arrowhead: { city: 'Kansas City',          name: 'Arrowhead Stadium',        cap: 73000 },
  sofi:      { city: 'Los Angeles',          name: 'SoFi Stadium',             cap: 70000 },
  nrg:       { city: 'Houston',              name: 'NRG Stadium',              cap: 72220 },
  mercedes:  { city: 'Atlanta',              name: 'Mercedes-Benz Stadium',    cap: 75000 },
  levis:     { city: 'San Francisco Bay',    name: "Levi's Stadium",           cap: 68500 },
  lumen:     { city: 'Seattle',              name: 'Lumen Field',              cap: 68740 },
  hardrock:  { city: 'Miami',                name: 'Hard Rock Stadium',        cap: 67518 },
  bcplace:   { city: 'Vancouver',            name: 'BC Place',                 cap: 54500 },
  bmo:       { city: 'Toronto',              name: 'BMO Field',                cap: 45500 },
  gillette:  { city: 'Boston (Foxborough)',  name: 'Gillette Stadium',         cap: 65878 },
  lincoln:   { city: 'Philadelphia',         name: 'Lincoln Financial Field',  cap: 67594 },
};

// === WM 2026 SPIELPLAN — KOMPLETT (Quelle: t-online.de, Stand Mai 2026) ===
const DEFAULT_MATCHES = [
  // === 1. SPIELTAG ===
  // Do 11.06
  { id: 'm001', date: '2026-06-11', time: '21:00', home: 'Mexiko',          away: 'Südafrika',        group: 'A', venueKey: 'azteca' },
  // Fr 12.06
  { id: 'm002', date: '2026-06-12', time: '04:00', home: 'Südkorea',        away: 'Tschechien',       group: 'A', venueKey: 'akron' },
  { id: 'm003', date: '2026-06-12', time: '21:00', home: 'Kanada',          away: 'Bosnien-H.',       group: 'B', venueKey: 'bmo' },
  // Sa 13.06
  { id: 'm004', date: '2026-06-13', time: '03:00', home: 'USA',             away: 'Paraguay',         group: 'D', venueKey: 'sofi' },
  { id: 'm005', date: '2026-06-13', time: '21:00', home: 'Katar',           away: 'Schweiz',          group: 'B', venueKey: 'levis' },
  // So 14.06
  { id: 'm006', date: '2026-06-14', time: '00:00', home: 'Brasilien',       away: 'Marokko',          group: 'C', venueKey: 'metlife' },
  { id: 'm007', date: '2026-06-14', time: '03:00', home: 'Haiti',           away: 'Schottland',       group: 'C', venueKey: 'gillette' },
  { id: 'm008', date: '2026-06-14', time: '06:00', home: 'Australien',      away: 'Türkei',           group: 'D', venueKey: 'bcplace' },
  { id: 'm009', date: '2026-06-14', time: '19:00', home: 'Deutschland',     away: 'Curaçao',          group: 'E', venueKey: 'nrg' },
  { id: 'm010', date: '2026-06-14', time: '22:00', home: 'Niederlande',     away: 'Japan',            group: 'F', venueKey: 'att' },
  // Mo 15.06
  { id: 'm011', date: '2026-06-15', time: '01:00', home: 'Elfenbeinküste',  away: 'Ecuador',          group: 'E', venueKey: 'lincoln' },
  { id: 'm012', date: '2026-06-15', time: '04:00', home: 'Schweden',        away: 'Tunesien',         group: 'F', venueKey: 'bbva' },
  { id: 'm013', date: '2026-06-15', time: '18:00', home: 'Spanien',         away: 'Kap Verde',        group: 'H', venueKey: 'mercedes' },
  { id: 'm014', date: '2026-06-15', time: '21:00', home: 'Belgien',         away: 'Ägypten',          group: 'G', venueKey: 'lumen' },
  // Di 16.06
  { id: 'm015', date: '2026-06-16', time: '00:00', home: 'Saudi-Arabien',   away: 'Uruguay',          group: 'H', venueKey: 'hardrock' },
  { id: 'm016', date: '2026-06-16', time: '03:00', home: 'Iran',            away: 'Neuseeland',       group: 'G', venueKey: 'sofi' },
  { id: 'm017', date: '2026-06-16', time: '21:00', home: 'Frankreich',      away: 'Senegal',          group: 'I', venueKey: 'metlife' },
  // Mi 17.06
  { id: 'm018', date: '2026-06-17', time: '00:00', home: 'Irak',            away: 'Norwegen',         group: 'I', venueKey: 'gillette' },
  { id: 'm019', date: '2026-06-17', time: '03:00', home: 'Argentinien',     away: 'Algerien',         group: 'J', venueKey: 'arrowhead' },
  { id: 'm020', date: '2026-06-17', time: '06:00', home: 'Österreich',      away: 'Jordanien',        group: 'J', venueKey: 'levis' },
  { id: 'm021', date: '2026-06-17', time: '19:00', home: 'Portugal',        away: 'DR Kongo',         group: 'K', venueKey: 'nrg' },
  { id: 'm022', date: '2026-06-17', time: '22:00', home: 'England',         away: 'Kroatien',         group: 'L', venueKey: 'att' },
  // Do 18.06 (1. Spieltag-Ende)
  { id: 'm023', date: '2026-06-18', time: '01:00', home: 'Ghana',           away: 'Panama',           group: 'L', venueKey: 'bmo' },
  { id: 'm024', date: '2026-06-18', time: '04:00', home: 'Usbekistan',      away: 'Kolumbien',        group: 'K', venueKey: 'azteca' },

  // === 2. SPIELTAG ===
  // Do 18.06
  { id: 'm025', date: '2026-06-18', time: '18:00', home: 'Tschechien',      away: 'Südafrika',        group: 'A', venueKey: 'mercedes' },
  { id: 'm026', date: '2026-06-18', time: '21:00', home: 'Schweiz',         away: 'Bosnien-H.',       group: 'B', venueKey: 'sofi' },
  // Fr 19.06
  { id: 'm027', date: '2026-06-19', time: '00:00', home: 'Kanada',          away: 'Katar',            group: 'B', venueKey: 'bcplace' },
  { id: 'm028', date: '2026-06-19', time: '03:00', home: 'Mexiko',          away: 'Südkorea',         group: 'A', venueKey: 'akron' },
  { id: 'm029', date: '2026-06-19', time: '21:00', home: 'USA',             away: 'Australien',       group: 'D', venueKey: 'lumen' },
  // Sa 20.06
  { id: 'm030', date: '2026-06-20', time: '00:00', home: 'Schottland',      away: 'Marokko',          group: 'C', venueKey: 'gillette' },
  { id: 'm031', date: '2026-06-20', time: '03:00', home: 'Brasilien',       away: 'Haiti',            group: 'C', venueKey: 'lincoln' },
  { id: 'm032', date: '2026-06-20', time: '06:00', home: 'Türkei',          away: 'Paraguay',         group: 'D', venueKey: 'levis' },
  { id: 'm033', date: '2026-06-20', time: '19:00', home: 'Niederlande',     away: 'Schweden',         group: 'F', venueKey: 'nrg' },
  { id: 'm034', date: '2026-06-20', time: '22:00', home: 'Deutschland',     away: 'Elfenbeinküste',   group: 'E', venueKey: 'bmo' },
  // So 21.06
  { id: 'm035', date: '2026-06-21', time: '02:00', home: 'Ecuador',         away: 'Curaçao',          group: 'E', venueKey: 'arrowhead' },
  { id: 'm036', date: '2026-06-21', time: '06:00', home: 'Tunesien',        away: 'Japan',            group: 'F', venueKey: 'bbva' },
  { id: 'm037', date: '2026-06-21', time: '18:00', home: 'Spanien',         away: 'Saudi-Arabien',    group: 'H', venueKey: 'mercedes' },
  { id: 'm038', date: '2026-06-21', time: '21:00', home: 'Belgien',         away: 'Iran',             group: 'G', venueKey: 'sofi' },
  // Mo 22.06
  { id: 'm039', date: '2026-06-22', time: '00:00', home: 'Uruguay',         away: 'Kap Verde',        group: 'H', venueKey: 'hardrock' },
  { id: 'm040', date: '2026-06-22', time: '03:00', home: 'Neuseeland',      away: 'Ägypten',          group: 'G', venueKey: 'bcplace' },
  { id: 'm041', date: '2026-06-22', time: '19:00', home: 'Argentinien',     away: 'Österreich',       group: 'J', venueKey: 'att' },
  { id: 'm042', date: '2026-06-22', time: '23:00', home: 'Frankreich',      away: 'Irak',             group: 'I', venueKey: 'lincoln' },
  // Di 23.06
  { id: 'm043', date: '2026-06-23', time: '02:00', home: 'Norwegen',        away: 'Senegal',          group: 'I', venueKey: 'metlife' },
  { id: 'm044', date: '2026-06-23', time: '05:00', home: 'Jordanien',       away: 'Algerien',         group: 'J', venueKey: 'levis' },
  { id: 'm045', date: '2026-06-23', time: '19:00', home: 'Portugal',        away: 'Usbekistan',       group: 'K', venueKey: 'nrg' },
  { id: 'm046', date: '2026-06-23', time: '22:00', home: 'England',         away: 'Ghana',            group: 'L', venueKey: 'gillette' },
  // Mi 24.06 (2. Spieltag-Ende)
  { id: 'm047', date: '2026-06-24', time: '01:00', home: 'Panama',          away: 'Kroatien',         group: 'L', venueKey: 'bmo' },
  { id: 'm048', date: '2026-06-24', time: '04:00', home: 'Kolumbien',       away: 'DR Kongo',         group: 'K', venueKey: 'akron' },

  // === 3. SPIELTAG ===
  // Mi 24.06
  { id: 'm049', date: '2026-06-24', time: '21:00', home: 'Schweiz',         away: 'Kanada',           group: 'B', venueKey: 'bcplace' },
  { id: 'm050', date: '2026-06-24', time: '21:00', home: 'Bosnien-H.',      away: 'Katar',            group: 'B', venueKey: 'lumen' },
  // Do 25.06
  { id: 'm051', date: '2026-06-25', time: '00:00', home: 'Schottland',      away: 'Brasilien',        group: 'C', venueKey: 'hardrock' },
  { id: 'm052', date: '2026-06-25', time: '00:00', home: 'Marokko',         away: 'Haiti',            group: 'C', venueKey: 'mercedes' },
  { id: 'm053', date: '2026-06-25', time: '03:00', home: 'Tschechien',      away: 'Mexiko',           group: 'A', venueKey: 'azteca' },
  { id: 'm054', date: '2026-06-25', time: '03:00', home: 'Südafrika',       away: 'Südkorea',         group: 'A', venueKey: 'bbva' },
  { id: 'm055', date: '2026-06-25', time: '22:00', home: 'Ecuador',         away: 'Deutschland',      group: 'E', venueKey: 'metlife' },
  { id: 'm056', date: '2026-06-25', time: '22:00', home: 'Curaçao',         away: 'Elfenbeinküste',   group: 'E', venueKey: 'lincoln' },
  // Fr 26.06
  { id: 'm057', date: '2026-06-26', time: '01:00', home: 'Tunesien',        away: 'Niederlande',      group: 'F', venueKey: 'arrowhead' },
  { id: 'm058', date: '2026-06-26', time: '01:00', home: 'Japan',           away: 'Schweden',         group: 'F', venueKey: 'att' },
  { id: 'm059', date: '2026-06-26', time: '04:00', home: 'Türkei',          away: 'USA',              group: 'D', venueKey: 'sofi' },
  { id: 'm060', date: '2026-06-26', time: '04:00', home: 'Paraguay',        away: 'Australien',       group: 'D', venueKey: 'levis' },
  { id: 'm061', date: '2026-06-26', time: '21:00', home: 'Norwegen',        away: 'Frankreich',       group: 'I', venueKey: 'gillette' },
  { id: 'm062', date: '2026-06-26', time: '21:00', home: 'Senegal',         away: 'Irak',             group: 'I', venueKey: 'bmo' },
  // Sa 27.06
  { id: 'm063', date: '2026-06-27', time: '02:00', home: 'Uruguay',         away: 'Spanien',          group: 'H', venueKey: 'akron' },
  { id: 'm064', date: '2026-06-27', time: '02:00', home: 'Kap Verde',       away: 'Saudi-Arabien',    group: 'H', venueKey: 'nrg' },
  { id: 'm065', date: '2026-06-27', time: '05:00', home: 'Neuseeland',      away: 'Belgien',          group: 'G', venueKey: 'bcplace' },
  { id: 'm066', date: '2026-06-27', time: '05:00', home: 'Ägypten',         away: 'Iran',             group: 'G', venueKey: 'lumen' },
  { id: 'm067', date: '2026-06-27', time: '23:00', home: 'Panama',          away: 'England',          group: 'L', venueKey: 'metlife' },
  { id: 'm068', date: '2026-06-27', time: '23:00', home: 'Kroatien',        away: 'Ghana',            group: 'L', venueKey: 'lincoln' },
  // So 28.06 (3. Spieltag-Ende)
  { id: 'm069', date: '2026-06-28', time: '01:30', home: 'Kolumbien',       away: 'Portugal',         group: 'K', venueKey: 'hardrock' },
  { id: 'm070', date: '2026-06-28', time: '01:30', home: 'DR Kongo',        away: 'Usbekistan',       group: 'K', venueKey: 'mercedes' },
  { id: 'm071', date: '2026-06-28', time: '04:00', home: 'Jordanien',       away: 'Argentinien',      group: 'J', venueKey: 'att' },
  { id: 'm072', date: '2026-06-28', time: '04:00', home: 'Algerien',        away: 'Österreich',       group: 'J', venueKey: 'arrowhead' },
];

// === STORAGE ===
const STORE = {
  CONFIG:   'omv26:config',
  MATCHES:  'omv26:matches',
  RESULTS:  'omv26:results',
  TIPS:     'omv26:tips',
  PAYMENTS: 'omv26:payments',
  POT:      'omv26:pot',
};

// === STORAGE (via Supabase) ===
async function storageGet(key, fallback = null) {
  const v = await dbGet(key, undefined);
  if (v === null || v === undefined) return fallback;
  return v;
}

async function storageSet(key, value) {
  return dbSet(key, value);
}

// === HELPERS ===
const formatDate = (d) => {
  const [, m, day] = d.split('-');
  const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  return `${parseInt(day)}. ${months[parseInt(m) - 1]}`;
};
const formatDateFull = (d) => {
  const [y, m, day] = d.split('-');
  const days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const dt = new Date(parseInt(y), parseInt(m) - 1, parseInt(day));
  return `${days[dt.getDay()]}, ${parseInt(day)}.${parseInt(m)}.${y}`;
};
const todayKey = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};
const uid = () => Math.random().toString(36).slice(2, 10);
const venueOf = (m) => {
  if (m.venueKey && STADIUMS[m.venueKey]) return STADIUMS[m.venueKey];
  if (m.venue || m.stadium) return { city: m.venue || '', name: m.stadium || '', cap: m.capacity || 0 };
  return null;
};
const fmtCap = (n) => n ? n.toLocaleString('de-DE') : '–';

// === DESIGN TOKENS (als JS-Objekt, damit alle Komponenten dieselben Farben nutzen) ===
const C = {
  bg:         '#f1f4f9',
  bgAlt:      '#e8edf5',
  surface:    '#ffffff',
  surfaceMut: '#f7f9fc',
  border:     '#dde4ee',
  text:       '#0f1e3a',
  textMut:    '#5c6b85',
  textSoft:   '#8a96ad',
  omv:        '#003F7F',
  omvDark:    '#002A5C',
  omvLight:   '#0066CC',
  gold:       '#F5B400',
  goldDark:   '#D49500',
  goldSoft:   '#FFF4D1',
  success:    '#16a34a',
  successSoft:'#dcfce7',
  danger:     '#dc2626',
  dangerSoft: '#fee2e2',
};

// === HAUPTKOMPONENTE ===
export default function App() {
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);
  const [config, setConfig] = useState(null);
  const [matches, setMatches] = useState([]);
  const [results, setResults] = useState({});
  const [tips, setTips] = useState({});
  const [payments, setPayments] = useState({});
  const [pot, setPot] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('today');
  const [selectedDate, setSelectedDate] = useState(todayKey());

  useEffect(() => {
    (async () => {
      // Health-Check zuerst
      const ok = await dbHealthCheck();
      if (!ok) {
        setDbError(true);
        setLoading(false);
        return;
      }

      // Alle Daten in einem Request laden
      const all = await dbGetAll([STORE.CONFIG, STORE.MATCHES, STORE.RESULTS, STORE.TIPS, STORE.PAYMENTS, STORE.POT]);
      const c = all?.[STORE.CONFIG] || null;
      let m = all?.[STORE.MATCHES] || null;
      const r = all?.[STORE.RESULTS] || {};
      const t = all?.[STORE.TIPS] || {};
      const p = all?.[STORE.PAYMENTS] || {};
      const po = all?.[STORE.POT] || 0;

      setConfig(c);

      // Auto-Migration: alten Spielplan auf neuen ersetzen, wenn Platzhalter ("X-Gegner") drin oder < 72 Spiele
      let useMatches = m || DEFAULT_MATCHES;
      const hasPlaceholders = useMatches.some(x => x.away?.includes('-Gegner') || x.home?.includes('-Gegner'));
      const hasFewMatches = useMatches.length < 60;
      if (hasPlaceholders || hasFewMatches) {
        useMatches = DEFAULT_MATCHES;
        await storageSet(STORE.MATCHES, DEFAULT_MATCHES);
      }
      setMatches(useMatches);

      setResults(r); setTips(t); setPayments(p); setPot(po);
      setLoading(false);
    })();
  }, []);

  const refreshAll = async () => {
    const all = await dbGetAll([STORE.CONFIG, STORE.MATCHES, STORE.RESULTS, STORE.TIPS, STORE.PAYMENTS, STORE.POT]);
    if (!all) return;
    if (all[STORE.CONFIG]) setConfig(all[STORE.CONFIG]);
    if (all[STORE.MATCHES]) setMatches(all[STORE.MATCHES]);
    setResults(all[STORE.RESULTS] || {});
    setTips(all[STORE.TIPS] || {});
    setPayments(all[STORE.PAYMENTS] || {});
    setPot(all[STORE.POT] || 0);
  };

  useEffect(() => {
    if (loading) return;
    const interval = setInterval(refreshAll, 8000);
    return () => clearInterval(interval);
  // eslint-disable-next-line
  }, [loading]);

  // Wrapper: ALLE Inhalte bekommen explizit color + background. Damit greift Light-Theme garantiert.
  const wrap = (content) => (
    <div style={{ background: C.bg, color: C.text, minHeight: '100vh', fontFamily: "'Manrope', system-ui, sans-serif" }}>
      <Styles />
      {content}
    </div>
  );

  if (loading) return wrap(<LoadingScreen />);
  if (dbError) return wrap(<DbErrorScreen />);
  if (!config) return wrap(<Setup onComplete={async (cfg) => { await storageSet(STORE.CONFIG, cfg); setConfig(cfg); }} />);
  if (!currentUser) return wrap(<Login config={config} onLogin={setCurrentUser} onConfigUpdate={async (n) => { await storageSet(STORE.CONFIG, n); setConfig(n); }} />);

  const props = {
    config, setConfig, matches, setMatches, results, setResults,
    tips, setTips, payments, setPayments, pot, setPot,
    currentUser, refreshAll, selectedDate, setSelectedDate,
  };

  return wrap(
    <div style={{ paddingBottom: 88 }}>
      <Header user={currentUser} pot={pot} onLogout={() => setCurrentUser(null)} />
      <main style={{ maxWidth: 640, margin: '0 auto', padding: '20px 16px' }}>
        {view === 'today' && <TodayView {...props} />}
        {view === 'tip' && <TipView {...props} />}
        {view === 'standings' && <StandingsView {...props} />}
        {view === 'schedule' && <ScheduleView {...props} />}
        {view === 'admin' && currentUser.isAdmin && <AdminView {...props} />}
      </main>
      <Nav view={view} setView={setView} isAdmin={currentUser.isAdmin} />
    </div>
  );
}

// === GLOBAL STYLES ===
function Styles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Manrope:wght@400;500;600;700;800&display=swap');

      * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }

      .font-display { font-family: 'Bebas Neue', sans-serif; letter-spacing: 0.02em; }

      .input {
        background: #ffffff;
        border: 1.5px solid ${C.border};
        color: ${C.text};
        padding: 12px 14px;
        border-radius: 10px;
        font-family: 'Manrope', sans-serif;
        font-size: 16px;
        width: 100%;
        transition: border-color 0.15s, box-shadow 0.15s;
      }
      .input:focus {
        outline: none;
        border-color: ${C.omvLight};
        box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.12);
      }
      .input::placeholder { color: ${C.textSoft}; }

      select.input {
        appearance: none;
        background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%235c6b85' stroke-width='2'><polyline points='6 9 12 15 18 9'/></svg>");
        background-repeat: no-repeat;
        background-position: right 12px center;
        padding-right: 38px;
      }

      .btn {
        font-family: 'Bebas Neue', sans-serif;
        letter-spacing: 0.08em;
        font-size: 15px;
        padding: 12px 18px;
        border-radius: 10px;
        transition: all 0.15s;
        cursor: pointer;
        border: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-weight: 500;
      }
      .btn:active { transform: scale(0.97); }
      .btn:disabled { opacity: 0.45; cursor: not-allowed; }

      .btn-primary {
        background: linear-gradient(135deg, ${C.omv} 0%, ${C.omvLight} 100%);
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(0, 63, 127, 0.25);
      }
      .btn-primary:hover:not(:disabled) { box-shadow: 0 6px 18px rgba(0, 63, 127, 0.35); transform: translateY(-1px); }

      .btn-gold {
        background: linear-gradient(135deg, ${C.goldDark} 0%, ${C.gold} 100%);
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(245, 180, 0, 0.3);
      }
      .btn-gold:hover:not(:disabled) { box-shadow: 0 6px 18px rgba(245, 180, 0, 0.45); transform: translateY(-1px); }

      .btn-secondary {
        background: #ffffff;
        color: ${C.text};
        border: 1.5px solid ${C.border};
      }
      .btn-secondary:hover:not(:disabled) { background: ${C.surfaceMut}; border-color: ${C.textSoft}; }

      .btn-ghost { background: transparent; color: ${C.textMut}; }
      .btn-ghost:hover:not(:disabled) { background: ${C.surfaceMut}; color: ${C.text}; }

      .btn-danger { background: ${C.danger}; color: #ffffff; }

      .card {
        background: #ffffff;
        border: 1px solid ${C.border};
        border-radius: 14px;
        box-shadow: 0 1px 2px rgba(15, 30, 58, 0.04);
      }

      .chip {
        font-family: 'Bebas Neue', sans-serif;
        letter-spacing: 0.08em;
        padding: 3px 8px;
        border-radius: 6px;
        font-size: 11px;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      .fade-in { animation: fadeIn 0.3s ease-out; }
      @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      .slide-up { animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
      @keyframes spin { to { transform: rotate(360deg); } }
      .spin { animation: spin 1s linear infinite; }
      @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.04); } }
      .pulse { animation: pulse 2.5s ease-in-out infinite; }
      @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
      .shimmer {
        background: linear-gradient(90deg, ${C.gold} 0%, #ffd968 50%, ${C.gold} 100%);
        background-size: 200% 100%;
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: shimmer 3s linear infinite;
      }

      .score-box {
        background: #ffffff;
        border: 2px solid ${C.border};
        color: ${C.text};
        font-family: 'Bebas Neue', sans-serif;
        font-size: 38px;
        text-align: center;
        width: 68px;
        height: 68px;
        border-radius: 12px;
        transition: all 0.15s;
      }
      .score-box:focus {
        outline: none;
        border-color: ${C.omvLight};
        box-shadow: 0 0 0 4px rgba(0, 102, 204, 0.15);
      }

      input[type=number]::-webkit-inner-spin-button,
      input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
      input[type=number] { -moz-appearance: textfield; }

      .scroll-x::-webkit-scrollbar { display: none; }
      .scroll-x { scrollbar-width: none; }
    `}</style>
  );
}

// === LOADING ===
function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.text }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spin" style={{ width: 48, height: 48, border: `4px solid ${C.bgAlt}`, borderTopColor: C.omv, borderRadius: '50%', margin: '0 auto' }} />
        <p className="font-display" style={{ marginTop: 16, color: C.textMut, letterSpacing: '0.15em' }}>LÄDT...</p>
      </div>
    </div>
  );
}

// === DB ERROR SCREEN ===
function DbErrorScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="card" style={{ padding: 28, maxWidth: 440, textAlign: 'center' }}>
        <AlertCircle size={48} style={{ color: C.danger, margin: '0 auto 12px' }} />
        <h2 className="font-display" style={{ fontSize: 24, margin: '0 0 8px', color: C.text }}>VERBINDUNG FEHLGESCHLAGEN</h2>
        <p style={{ color: C.textMut, margin: '0 0 16px', fontSize: 14 }}>
          Die App konnte keine Verbindung zur Datenbank herstellen. Mögliche Ursachen:
        </p>
        <ul style={{ textAlign: 'left', fontSize: 13, color: C.textMut, padding: '0 0 0 20px', margin: '0 0 16px', lineHeight: 1.6 }}>
          <li>Keine Internetverbindung</li>
          <li>Datenbank pausiert (Supabase pausiert nach 7 Tagen Inaktivität)</li>
          <li>Falsche Konfiguration (siehe SETUP.md)</li>
        </ul>
        <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => location.reload()}>
          NEU LADEN
        </button>
        <div style={{ fontSize: 11, color: C.textMut, marginTop: 12 }}>
          Falls die Datenbank pausiert ist, melde dich bei supabase.com an und drücke "Restore".
        </div>
      </div>
    </div>
  );
}

// === OMV LOGO ===
function OMVLogo({ size = 56 }) {
  // OMV-Style: blaues abgerundetes Quadrat mit weißem "OMV"
  return (
    <div style={{
      width: size, height: size,
      background: `linear-gradient(135deg, ${C.omv} 0%, ${C.omvLight} 100%)`,
      borderRadius: size * 0.22,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 6px 20px rgba(0, 63, 127, 0.35)',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.18) 0%, transparent 50%)',
      }} />
      <span className="font-display" style={{
        color: '#ffffff', fontSize: size * 0.36,
        letterSpacing: '0.05em', position: 'relative',
      }}>OMV</span>
    </div>
  );
}

// === BRAND HEADLINE ===
function BrandHeadline({ size = 'lg', align = 'center' }) {
  const sizes = {
    md: { logo: 44, title: 26, hodn: 26, sub: 11 },
    lg: { logo: 64, title: 38, hodn: 38, sub: 13 },
    xl: { logo: 76, title: 48, hodn: 48, sub: 14 },
  };
  const s = sizes[size];
  return (
    <div style={{ textAlign: align, color: C.text }}>
      <div style={{ display: 'flex', justifyContent: align, marginBottom: 16 }}>
        <div style={{ position: 'relative' }}>
          <OMVLogo size={s.logo} />
          <div style={{
            position: 'absolute', bottom: -6, right: -6,
            width: s.logo * 0.45, height: s.logo * 0.45,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${C.goldDark} 0%, ${C.gold} 60%, #ffe27a 100%)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(245, 180, 0, 0.5)',
          }}>
            <Trophy size={s.logo * 0.22} style={{ color: '#ffffff' }} />
          </div>
        </div>
      </div>
      <h1 className="font-display" style={{ fontSize: s.title, lineHeight: 1, margin: 0, color: C.text, letterSpacing: '0.04em' }}>
        OMV <span className="shimmer">HÖDN</span>
      </h1>
      <div className="font-display" style={{ fontSize: s.sub, marginTop: 6, color: C.textMut, letterSpacing: '0.28em' }}>
        WM TIPP-RUNDE 2026
      </div>
    </div>
  );
}

// === HEADER ===
function Header({ user, pot, onLogout }) {
  return (
    <header style={{
      background: '#ffffff',
      borderBottom: `1px solid ${C.border}`,
      position: 'sticky', top: 0, zIndex: 10,
      boxShadow: '0 1px 3px rgba(15,30,58,0.04)',
    }}>
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <OMVLogo size={40} />
            <div style={{ minWidth: 0 }}>
              <div className="font-display" style={{ fontSize: 18, color: C.text, lineHeight: 1, letterSpacing: '0.04em' }}>
                OMV <span style={{ color: C.gold }}>HÖDN</span>
              </div>
              <div className="font-display" style={{ fontSize: 10, color: C.textMut, marginTop: 3, letterSpacing: '0.22em' }}>
                WM TIPP-RUNDE 2026
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              padding: '6px 12px', borderRadius: 10,
              background: `linear-gradient(135deg, ${C.goldSoft} 0%, #ffeab0 100%)`,
              border: `1px solid ${C.gold}`,
              textAlign: 'right',
            }}>
              <div className="font-display" style={{ fontSize: 9, color: C.goldDark, letterSpacing: '0.2em', lineHeight: 1 }}>POTT</div>
              <div className="font-display" style={{ fontSize: 22, color: C.goldDark, lineHeight: 1, marginTop: 2 }}>€{pot.toFixed(0)}</div>
            </div>
            <button onClick={onLogout} className="btn btn-ghost" style={{ padding: 8, borderRadius: 10 }} title={user.name}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
        <div style={{ marginTop: 6, fontSize: 11, color: C.textMut }}>
          Eingeloggt als <span style={{ color: C.text, fontWeight: 600 }}>{user.name}</span>
          {user.isAdmin && <span style={{ color: C.omv, fontWeight: 600 }}> · Admin</span>}
        </div>
      </div>
    </header>
  );
}

// === BOTTOM NAV ===
function Nav({ view, setView, isAdmin }) {
  const items = [
    { id: 'today',     label: 'HEUTE',  icon: Calendar },
    { id: 'tip',       label: 'TIPPEN', icon: Target },
    { id: 'standings', label: 'STAND',  icon: Crown },
    { id: 'schedule',  label: 'PLAN',   icon: Clock },
  ];
  if (isAdmin) items.push({ id: 'admin', label: 'ADMIN', icon: Settings });

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 10,
      background: '#ffffff',
      borderTop: `1px solid ${C.border}`,
      boxShadow: '0 -2px 10px rgba(15,30,58,0.06)',
    }}>
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '8px', display: 'flex', justifyContent: 'space-around' }}>
        {items.map((it) => {
          const Icon = it.icon;
          const active = view === it.id;
          return (
            <button
              key={it.id}
              onClick={() => setView(it.id)}
              style={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                padding: '8px 4px', borderRadius: 8,
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: active ? C.omv : C.textSoft,
                transition: 'color 0.15s',
              }}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 2} />
              <span className="font-display" style={{ fontSize: 11, letterSpacing: '0.06em' }}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// === SETUP ===
function Setup({ onComplete }) {
  const [step, setStep] = useState(1);
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [adminName, setAdminName] = useState('');
  const [players, setPlayers] = useState([]);
  const [newPlayer, setNewPlayer] = useState('');
  const [stake, setStake] = useState(2);
  const [error, setError] = useState('');

  const addPlayer = () => {
    if (!newPlayer.trim()) return;
    setPlayers([...players, { id: uid(), name: newPlayer.trim(), pin: null }]);
    setNewPlayer('');
  };

  const removePlayer = (id) => setPlayers(players.filter(p => p.id !== id));

  const finishSetup = () => {
    if (players.length < 1) { setError('Mindestens 1 weiterer Spieler'); return; }
    const adminId = uid();
    const allPlayers = [{ id: adminId, name: adminName.trim(), pin: pin }, ...players];
    onComplete({
      adminPin: pin, adminId, players: allPlayers,
      stake: parseFloat(stake) || 2, createdAt: Date.now(),
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bgAlt} 100%)`, color: C.text, padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ maxWidth: 440, width: '100%' }} className="slide-up">
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <BrandHeadline size="lg" />
          <div className="font-display" style={{ marginTop: 14, fontSize: 12, color: C.omv, letterSpacing: '0.25em' }}>
            SETUP · SCHRITT {step}/3
          </div>
        </div>

        <div className="card" style={{ padding: 24 }}>
          {step === 1 && (
            <>
              <h2 className="font-display" style={{ fontSize: 26, margin: 0, color: C.text }}>ADMIN ANLEGEN</h2>
              <p style={{ fontSize: 14, color: C.textMut, margin: '8px 0 18px' }}>
                Du bist der Spielleiter. Mit der PIN kannst Du Ergebnisse eintragen, den Pott auflösen und alles verwalten.
              </p>

              <Label>DEIN NAME</Label>
              <input className="input" value={adminName} onChange={e => setAdminName(e.target.value)} placeholder="z.B. Alex" />

              <Label style={{ marginTop: 14 }}>PIN (4-6 STELLEN)</Label>
              <input className="input" type="password" inputMode="numeric" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="••••" />

              <Label style={{ marginTop: 14 }}>PIN WIEDERHOLEN</Label>
              <input className="input" type="password" inputMode="numeric" value={pinConfirm} onChange={e => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="••••" />

              {error && <ErrorBox>{error}</ErrorBox>}

              <button className="btn btn-primary" style={{ width: '100%', marginTop: 18 }}
                onClick={() => {
                  if (!adminName.trim()) { setError('Name eingeben'); return; }
                  if (pin.length < 4) { setError('PIN min. 4 Stellen'); return; }
                  if (pin !== pinConfirm) { setError('PINs stimmen nicht überein'); return; }
                  setError(''); setStep(2);
                }}>
                WEITER <ChevronRight size={16} />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-display" style={{ fontSize: 26, margin: 0, color: C.text }}>MITSPIELER</h2>
              <p style={{ fontSize: 14, color: C.textMut, margin: '8px 0 18px' }}>
                Trag die Namen aus der WhatsApp-Gruppe ein. Jeder vergibt sich beim ersten Login selbst eine PIN.
              </p>

              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <input className="input" value={newPlayer} onChange={e => setNewPlayer(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addPlayer()} placeholder="Name eingeben..." />
                <button onClick={addPlayer} className="btn btn-primary" style={{ padding: '12px 16px' }}><Plus size={18} /></button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: C.surfaceMut, borderRadius: 10, border: `1px solid ${C.border}` }}>
                  <span style={{ color: C.text, fontWeight: 600 }}>{adminName}</span>
                  <span className="chip" style={{ background: C.omv, color: '#fff' }}>ADMIN</span>
                </div>
                {players.map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: C.surfaceMut, borderRadius: 10, border: `1px solid ${C.border}` }}>
                    <span style={{ color: C.text }}>{p.name}</span>
                    <button onClick={() => removePlayer(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.danger, padding: 4 }}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>

              {error && <ErrorBox>{error}</ErrorBox>}

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setStep(1)}>ZURÜCK</button>
                <button className="btn btn-primary" style={{ flex: 1 }}
                  onClick={() => { if (players.length < 1) { setError('Mind. 1 weiterer Spieler'); return; } setError(''); setStep(3); }}>
                  WEITER <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="font-display" style={{ fontSize: 26, margin: 0, color: C.text }}>EINSATZ</h2>
              <p style={{ fontSize: 14, color: C.textMut, margin: '8px 0 18px' }}>
                Wie viel kostet ein Tipp pro Spieltag?
              </p>

              <Label>EINSATZ PRO TIPP (€)</Label>
              <input className="input" type="number" min="0.5" step="0.5" value={stake} onChange={e => setStake(e.target.value)} />

              <div style={{ marginTop: 18, padding: 16, background: C.surfaceMut, borderRadius: 12, border: `1px solid ${C.border}` }}>
                <div className="font-display" style={{ fontSize: 12, color: C.textMut, letterSpacing: '0.15em', marginBottom: 10 }}>ZUSAMMENFASSUNG</div>
                <SummaryRow label="Admin" value={adminName} />
                <SummaryRow label="Mitspieler" value={players.length} />
                <SummaryRow label="Einsatz" value={`€${parseFloat(stake || 0).toFixed(2)}`} />
                <SummaryRow label="Max. Pott / Spieltag" value={`€${((players.length + 1) * (parseFloat(stake) || 0)).toFixed(2)}`} highlight />
              </div>

              {error && <ErrorBox>{error}</ErrorBox>}

              <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setStep(2)}>ZURÜCK</button>
                <button className="btn btn-gold" style={{ flex: 1 }} onClick={finishSetup}>LOSGEHTS! <Sparkles size={16} /></button>
              </div>
            </>
          )}
        </div>

        <p style={{ fontSize: 12, textAlign: 'center', marginTop: 22, color: C.textMut }}>
          💡 App-Link in eure WhatsApp-Gruppe schicken — jeder vergibt sich beim ersten Login die eigene PIN.
        </p>
      </div>
    </div>
  );
}

function Label({ children, style }) {
  return (
    <div className="font-display" style={{ fontSize: 11, color: C.textMut, letterSpacing: '0.15em', marginBottom: 6, ...style }}>
      {children}
    </div>
  );
}

function ErrorBox({ children }) {
  return (
    <div style={{ padding: '8px 12px', background: C.dangerSoft, color: C.danger, borderRadius: 8, fontSize: 13, marginTop: 12, textAlign: 'center', fontWeight: 500 }}>
      {children}
    </div>
  );
}

function SummaryRow({ label, value, highlight }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14 }}>
      <span style={{ color: C.textMut }}>{label}:</span>
      <strong style={{ color: highlight ? C.goldDark : C.text, fontSize: highlight ? 16 : 14 }}>{value}</strong>
    </div>
  );
}

// === LOGIN ===
function Login({ config, onLogin, onConfigUpdate }) {
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState('select');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState('');

  const selectedPlayer = selectedId ? config.players.find(p => p.id === selectedId) : null;

  const handleSelect = (player) => {
    setSelectedId(player.id);
    setPin(''); setPinConfirm(''); setError('');
    setMode(player.pin ? 'enter-pin' : 'set-pin');
  };

  const handleSetPin = async () => {
    if (pin.length < 4) { setError('PIN min. 4 Stellen'); return; }
    if (pin !== pinConfirm) { setError('PINs stimmen nicht überein'); return; }
    const newPlayers = config.players.map(p => p.id === selectedId ? { ...p, pin } : p);
    const newCfg = { ...config, players: newPlayers };
    await onConfigUpdate(newCfg);
    const player = newPlayers.find(p => p.id === selectedId);
    onLogin({ ...player, isAdmin: selectedId === config.adminId });
  };

  const handleEnterPin = () => {
    if (pin !== selectedPlayer.pin) { setError('Falsche PIN'); return; }
    onLogin({ ...selectedPlayer, isAdmin: selectedId === config.adminId });
  };

  const handleBack = () => {
    setSelectedId(null); setMode('select');
    setPin(''); setPinConfirm(''); setError('');
  };

  const totalPlayers = config.players.length;
  const playersReady = config.players.filter(p => p.pin).length;

  return (
    <div style={{ minHeight: '100vh', color: C.text, position: 'relative', overflow: 'hidden' }}>
      {/* Hero Hintergrund mit OMV-Wave */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 320,
        background: `linear-gradient(135deg, ${C.omvDark} 0%, ${C.omv} 50%, ${C.omvLight} 100%)`,
        clipPath: 'polygon(0 0, 100% 0, 100% 80%, 0 100%)',
      }}>
        {/* Dekorative Kreise */}
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', top: 100, right: 60, width: 80, height: 80, borderRadius: '50%', background: 'rgba(245, 180, 0, 0.12)' }} />
        <div style={{ position: 'absolute', top: 40, left: -30, width: 130, height: 130, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
      </div>

      <div style={{ position: 'relative', padding: '40px 20px 32px', maxWidth: 480, margin: '0 auto' }} className="slide-up">
        {/* Hero Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ display: 'inline-flex', position: 'relative', marginBottom: 16 }}>
            <div style={{
              width: 96, height: 96,
              background: '#ffffff',
              borderRadius: 22,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 12px 32px rgba(0,0,0,0.25), 0 4px 8px rgba(0,0,0,0.1)',
            }}>
              <OMVLogo size={72} />
            </div>
            <div style={{
              position: 'absolute', bottom: -8, right: -8,
              width: 44, height: 44, borderRadius: '50%',
              background: `linear-gradient(135deg, ${C.goldDark} 0%, ${C.gold} 60%, #ffe27a 100%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(245, 180, 0, 0.5)',
            }}>
              <Trophy size={22} style={{ color: '#ffffff' }} />
            </div>
          </div>

          <h1 className="font-display" style={{
            fontSize: 44, lineHeight: 1, margin: 0,
            color: '#ffffff', letterSpacing: '0.04em',
            textShadow: '0 2px 12px rgba(0,0,0,0.2)',
          }}>
            OMV <span className="shimmer">HÖDN</span>
          </h1>
          <div className="font-display" style={{ fontSize: 13, marginTop: 6, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.32em' }}>
            WM TIPP-RUNDE 2026
          </div>
          <div style={{
            display: 'inline-block', marginTop: 14,
            padding: '4px 14px',
            background: 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(8px)',
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.25)',
          }}>
            <span style={{ fontSize: 12, color: '#ffffff', fontWeight: 600, letterSpacing: '0.05em' }}>
              ⚽ Tipp ab · kassier den Pott
            </span>
          </div>
        </div>

        {/* Mini-Stats */}
        {mode === 'select' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 20 }}>
            <StatCard value={totalPlayers} label="SPIELER" color={C.omv} />
            <StatCard value={`€${config.stake.toFixed(0)}`} label="EINSATZ" color={C.gold} />
            <StatCard value={`${playersReady}/${totalPlayers}`} label="BEREIT" color={C.success} />
          </div>
        )}

        {/* Login Card */}
        <div className="card fade-in" style={{ padding: 22, marginTop: 4 }}>
          {mode === 'select' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Users size={18} style={{ color: C.omv }} />
                <span className="font-display" style={{ fontSize: 18, color: C.text, letterSpacing: '0.05em' }}>WER BIST DU?</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                {config.players.map(p => {
                  const isAdmin = p.id === config.adminId;
                  const ready = !!p.pin;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelect(p)}
                      style={{
                        padding: 14, borderRadius: 12, textAlign: 'left',
                        background: ready ? '#ffffff' : C.goldSoft,
                        border: `2px solid ${ready ? C.border : C.gold}`,
                        cursor: 'pointer', transition: 'all 0.15s',
                        color: C.text, fontFamily: 'inherit',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = C.omvLight; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(0,63,127,0.12)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = ready ? C.border : C.gold; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      <div style={{ fontWeight: 600, color: C.text, fontSize: 15 }}>{p.name}</div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                        {isAdmin && <span className="chip" style={{ background: C.omv, color: '#fff' }}>ADMIN</span>}
                        {!ready && <span className="chip" style={{ background: C.gold, color: '#fff' }}>NEU</span>}
                        {ready && !isAdmin && <span className="chip" style={{ background: C.successSoft, color: C.success }}>✓ BEREIT</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: 12, textAlign: 'center', marginTop: 16, color: C.textMut }}>
                Neue Spieler vergeben sich beim ersten Klick eine PIN
              </div>
            </>
          )}

          {mode === 'enter-pin' && selectedPlayer && (
            <>
              <button onClick={handleBack} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 12, marginBottom: 12 }}>
                <ArrowLeft size={14} /> ZURÜCK
              </button>
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${C.omv} 0%, ${C.omvLight} 100%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px',
                  boxShadow: '0 8px 20px rgba(0,63,127,0.3)',
                }}>
                  <Lock size={28} style={{ color: '#ffffff' }} />
                </div>
                <div className="font-display" style={{ fontSize: 24, color: C.text }}>
                  HALLO {selectedPlayer.name.toUpperCase()}!
                </div>
                <div style={{ fontSize: 14, marginTop: 4, color: C.textMut }}>Gib deine PIN ein</div>
              </div>

              <input className="input"
                style={{ textAlign: 'center', fontFamily: 'Bebas Neue, sans-serif', fontSize: 28, letterSpacing: '0.5em' }}
                type="password" inputMode="numeric"
                value={pin}
                onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleEnterPin()}
                placeholder="••••" autoFocus
              />

              {error && <ErrorBox>{error}</ErrorBox>}

              <button className="btn btn-primary" style={{ width: '100%', marginTop: 14 }} onClick={handleEnterPin}>
                EINSTEIGEN <ChevronRight size={16} />
              </button>
            </>
          )}

          {mode === 'set-pin' && selectedPlayer && (
            <>
              <button onClick={handleBack} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 12, marginBottom: 12 }}>
                <ArrowLeft size={14} /> ZURÜCK
              </button>
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${C.goldDark} 0%, ${C.gold} 100%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px',
                  boxShadow: '0 8px 20px rgba(245,180,0,0.35)',
                }}>
                  <KeyRound size={28} style={{ color: '#ffffff' }} />
                </div>
                <div className="font-display" style={{ fontSize: 22, color: C.text }}>
                  WILLKOMMEN, {selectedPlayer.name.toUpperCase()}!
                </div>
                <div style={{ fontSize: 13, marginTop: 6, color: C.textMut, lineHeight: 1.5 }}>
                  Erstes Mal hier — vergib dir eine PIN.<br />
                  Mit dieser PIN loggst Du dich künftig ein.
                </div>
              </div>

              <Label>NEUE PIN (4-6 STELLEN)</Label>
              <input className="input"
                style={{ textAlign: 'center', fontFamily: 'Bebas Neue, sans-serif', fontSize: 28, letterSpacing: '0.5em', marginBottom: 12 }}
                type="password" inputMode="numeric"
                value={pin}
                onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                placeholder="••••" autoFocus
              />

              <Label>PIN WIEDERHOLEN</Label>
              <input className="input"
                style={{ textAlign: 'center', fontFamily: 'Bebas Neue, sans-serif', fontSize: 28, letterSpacing: '0.5em' }}
                type="password" inputMode="numeric"
                value={pinConfirm}
                onChange={e => { setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleSetPin()}
                placeholder="••••"
              />

              {error && <ErrorBox>{error}</ErrorBox>}

              <button className="btn btn-gold" style={{ width: '100%', marginTop: 14 }} onClick={handleSetPin}>
                PIN SETZEN & EINSTEIGEN <Sparkles size={16} />
              </button>
              <div style={{ fontSize: 11, textAlign: 'center', marginTop: 10, color: C.textMut }}>
                ⚠️ Merk dir die PIN gut — bei Verlust muss der Admin sie zurücksetzen.
              </div>
            </>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 12, color: C.textMut }}>
          ⚽ Tipp das genaue Ergebnis — gewinn den ganzen Pott
        </div>
      </div>
    </div>
  );
}

function StatCard({ value, label, color }) {
  return (
    <div className="card" style={{ padding: '12px 8px', textAlign: 'center' }}>
      <div className="font-display" style={{ fontSize: 24, color, lineHeight: 1 }}>{value}</div>
      <div className="font-display" style={{ fontSize: 10, marginTop: 4, color: C.textMut, letterSpacing: '0.18em' }}>{label}</div>
    </div>
  );
}

// === VIEW: HEUTE ===
function TodayView({ config, matches, results, tips, payments, pot, currentUser, selectedDate, setSelectedDate }) {
  const matchDays = useMemo(() => Array.from(new Set(matches.map(m => m.date))).sort(), [matches]);

  useEffect(() => {
    const today = todayKey();
    if (!matchDays.includes(selectedDate)) {
      const next = matchDays.find(d => d >= today) || matchDays[matchDays.length - 1] || matchDays[0];
      if (next) setSelectedDate(next);
    }
  // eslint-disable-next-line
  }, []);

  const todayMatches = matches.filter(m => m.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  const dayTips = Object.entries(tips).filter(([k]) => k.startsWith(selectedDate + ':'));
  const myTipKey = `${selectedDate}:${currentUser.id}`;
  const myTip = tips[myTipKey];
  const tippers = config.players.filter(p => tips[`${selectedDate}:${p.id}`]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: C.text }} className="fade-in">
      {/* Pott Display - Hero Card */}
      <div className="card pulse" style={{
        padding: 20, overflow: 'hidden', position: 'relative',
        background: `linear-gradient(135deg, ${C.omv} 0%, ${C.omvLight} 100%)`,
        color: '#ffffff',
        border: 'none',
        boxShadow: '0 8px 24px rgba(0, 63, 127, 0.3)',
      }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(245,180,0,0.18)' }} />
        <div style={{ position: 'absolute', bottom: -20, right: 40, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', position: 'relative' }}>
          <div>
            <div className="font-display" style={{ fontSize: 11, letterSpacing: '0.22em', color: 'rgba(255,255,255,0.85)' }}>AKTUELLER POTT</div>
            <div className="font-display" style={{ fontSize: 52, lineHeight: 1, color: C.gold, marginTop: 4, textShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>€{pot.toFixed(2)}</div>
            <div style={{ fontSize: 12, marginTop: 6, color: 'rgba(255,255,255,0.75)' }}>Einsatz: €{config.stake.toFixed(2)} pro Tipp</div>
          </div>
          <Coins size={56} style={{ color: C.gold, opacity: 0.85 }} />
        </div>
      </div>

      {/* Tag-Auswahl */}
      <DateScroller dates={matchDays} selected={selectedDate} onSelect={setSelectedDate} />

      <div>
        <div className="font-display" style={{ fontSize: 24, color: C.text }}>{formatDateFull(selectedDate)}</div>
        <div style={{ fontSize: 13, color: C.textMut, marginTop: 2 }}>
          {todayMatches.length} Spiel(e) · {tippers.length}/{config.players.length} haben getippt
        </div>
      </div>

      {/* Mein Tipp */}
      {myTip ? (
        <div className="card" style={{ padding: 16, borderLeft: `4px solid ${C.success}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Check size={16} style={{ color: C.success }} />
            <span className="font-display" style={{ fontSize: 13, color: C.success, letterSpacing: '0.1em' }}>DEIN TIPP</span>
          </div>
          {(() => {
            const m = matches.find(x => x.id === myTip.matchId);
            if (!m) return <div style={{ color: C.text }}>Match nicht gefunden</div>;
            const r = results[m.id];
            const won = r && r.home === myTip.home && r.away === myTip.away;
            const v = venueOf(m);
            return (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: C.text, fontSize: 15 }}>{m.home} vs {m.away}</div>
                    <div style={{ fontSize: 12, color: C.textMut, marginTop: 2 }}>
                      {m.time} Uhr {v && `· ${v.city}`}
                    </div>
                  </div>
                  <div className="font-display" style={{ fontSize: 32, color: C.gold, lineHeight: 1 }}>
                    {myTip.home}:{myTip.away}
                  </div>
                </div>
                {r && (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: C.textMut }}>ENDSTAND</span>
                      <span className="font-display" style={{ fontSize: 26, color: C.text }}>{r.home}:{r.away}</span>
                    </div>
                    {won ? (
                      <div className="font-display" style={{ marginTop: 10, padding: '10px 12px', borderRadius: 8, textAlign: 'center', background: `linear-gradient(135deg, ${C.goldDark} 0%, ${C.gold} 100%)`, color: '#fff', fontSize: 16, letterSpacing: '0.1em' }}>
                        🏆 VOLLTREFFER! POTT GEWONNEN!
                      </div>
                    ) : (
                      <div style={{ marginTop: 10, textAlign: 'center', fontSize: 13, color: C.textMut }}>Nicht getroffen — Pott rollt!</div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      ) : (
        todayMatches.length > 0 && (
          <div className="card" style={{ padding: 16, textAlign: 'center', borderLeft: `4px solid ${C.gold}`, background: C.goldSoft }}>
            <Target size={26} style={{ color: C.goldDark, margin: '0 auto 8px', display: 'block' }} />
            <div className="font-display" style={{ fontSize: 18, color: C.text }}>DU HAST NOCH NICHT GETIPPT</div>
            <div style={{ fontSize: 13, marginTop: 4, color: C.textMut }}>Wechsle zum Tab "Tippen" und gib deinen Tipp ab.</div>
          </div>
        )
      )}

      {/* Spiele */}
      {todayMatches.length === 0 ? (
        <div className="card" style={{ padding: 32, textAlign: 'center', color: C.textMut }}>
          <Calendar size={32} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
          <div>Keine Spiele an diesem Tag</div>
        </div>
      ) : (
        <div>
          <SectionTitle>SPIELE & ERGEBNISSE</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {todayMatches.map(m => (
              <MatchCard key={m.id} match={m} result={results[m.id]} tips={dayTips} players={config.players} />
            ))}
          </div>
        </div>
      )}

      {/* Tipp-Status */}
      <div className="card" style={{ padding: 16 }}>
        <SectionTitle>TIPP-STATUS {formatDate(selectedDate)}</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
          {config.players.map(p => {
            const has = !!tips[`${selectedDate}:${p.id}`];
            const paid = payments[`${selectedDate}:${p.id}`];
            return (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, color: C.text }}>{p.name}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="chip" style={{
                    background: has ? C.successSoft : C.bgAlt,
                    color: has ? C.success : C.textMut,
                  }}>
                    {has ? '✓ TIPP' : 'OFFEN'}
                  </span>
                  {has && (
                    <span className="chip" style={{
                      background: paid ? C.goldSoft : C.bgAlt,
                      color: paid ? C.goldDark : C.textMut,
                    }}>
                      {paid ? '💰 BEZAHLT' : 'OFFEN'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div className="font-display" style={{ fontSize: 12, color: C.textMut, letterSpacing: '0.18em', marginBottom: 10 }}>
      {children}
    </div>
  );
}

function MatchCard({ match, result, tips = [], players = [] }) {
  const v = venueOf(match);
  const tipsForMatch = tips.filter(([, t]) => t.matchId === match.id);
  return (
    <div className="card" style={{ padding: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: C.text, fontSize: 15 }}>
            {match.home} <span style={{ color: C.textSoft, fontWeight: 400 }}>vs</span> {match.away}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 12, color: C.textMut, marginTop: 4 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Clock size={11} />{match.time}
            </span>
            {match.group && <span>· Gruppe {match.group}</span>}
          </div>
          {v && (
            <div style={{ fontSize: 11, marginTop: 4, color: C.textSoft, display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={10} />
              <span>{v.city} · {v.name} ({fmtCap(v.cap)} Plätze)</span>
            </div>
          )}
        </div>
        <div className="font-display" style={{ fontSize: 24, color: result ? C.gold : C.textSoft, whiteSpace: 'nowrap', lineHeight: 1 }}>
          {result ? `${result.home}:${result.away}` : '–:–'}
        </div>
      </div>
      {tipsForMatch.length > 0 && (
        <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.border}`, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {tipsForMatch.map(([k, t]) => {
            const playerId = k.split(':')[1];
            const player = players.find(p => p.id === playerId);
            const won = result && result.home === t.home && result.away === t.away;
            return (
              <span key={k} className="chip" style={{
                background: won ? C.success : C.bgAlt,
                color: won ? '#fff' : C.text,
              }}>
                {player?.name || '?'}: {t.home}:{t.away}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DateScroller({ dates, selected, onSelect }) {
  return (
    <div className="scroll-x" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, margin: '0 -16px', padding: '0 16px 4px' }}>
      {dates.map(d => {
        const sel = d === selected;
        const isPast = d < todayKey();
        return (
          <button key={d} onClick={() => onSelect(d)}
            style={{
              padding: '8px 14px', borderRadius: 10, whiteSpace: 'nowrap', cursor: 'pointer',
              background: sel ? C.omv : '#ffffff',
              color: sel ? '#fff' : (isPast ? C.textSoft : C.text),
              border: `1.5px solid ${sel ? C.omv : C.border}`,
              fontFamily: 'Bebas Neue, sans-serif', fontSize: 14, letterSpacing: '0.04em',
              transition: 'all 0.15s',
            }}>
            {formatDate(d)}
          </button>
        );
      })}
    </div>
  );
}

// === SCORE STEPPER (Plus/Minus + Direkteingabe) ===
function ScoreStepper({ label, teamName, value, onChange }) {
  const num = value === '' ? 0 : (parseInt(value) || 0);

  const increase = () => onChange(String(Math.min(99, num + 1)));
  const decrease = () => onChange(String(Math.max(0, num - 1)));

  // Direkte Eingabe erlauben (für 2-stellige Zahlen oder schnelles Tippen)
  const handleInput = (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 2);
    onChange(v);
  };

  return (
    <div style={{ flex: 1, textAlign: 'center', maxWidth: 130 }}>
      <div className="font-display" style={{ fontSize: 10, color: C.textMut, letterSpacing: '0.18em', marginBottom: 4 }}>{label}</div>
      <div style={{
        fontWeight: 600, marginBottom: 10, color: C.text, fontSize: 13,
        minHeight: 38, display: 'flex', alignItems: 'center', justifyContent: 'center',
        lineHeight: 1.2, padding: '0 2px',
      }}>{teamName}</div>

      {/* + Button oben */}
      <button onClick={increase} aria-label="erhöhen"
        style={{
          width: 68, height: 32, margin: '0 auto', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          background: `linear-gradient(135deg, ${C.omv} 0%, ${C.omvLight} 100%)`,
          color: '#fff', border: 'none', borderRadius: '8px 8px 0 0',
          cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,63,127,0.25)',
          transition: 'transform 0.1s',
        }}
        onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
        onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        <ChevronUp size={22} strokeWidth={3} />
      </button>

      {/* Score-Box (direkt editierbar) */}
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        className="score-box"
        style={{
          width: 68, height: 68, borderRadius: 0,
          borderTop: 'none', borderBottom: 'none',
          margin: '0 auto', display: 'block',
        }}
        value={value === '' ? '' : num}
        onChange={handleInput}
        onFocus={e => e.target.select()}
        placeholder="0"
      />

      {/* - Button unten */}
      <button onClick={decrease} aria-label="verringern" disabled={num === 0}
        style={{
          width: 68, height: 32, margin: '0 auto', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          background: num === 0 ? C.bgAlt : '#ffffff',
          color: num === 0 ? C.textSoft : C.text,
          border: `2px solid ${C.border}`, borderTop: 'none',
          borderRadius: '0 0 8px 8px',
          cursor: num === 0 ? 'not-allowed' : 'pointer',
          transition: 'transform 0.1s',
        }}
        onMouseDown={e => num > 0 && (e.currentTarget.style.transform = 'scale(0.95)')}
        onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        <ChevronDown size={22} strokeWidth={3} />
      </button>
    </div>
  );
}

// === VIEW: TIPP ABGEBEN ===
function TipView({ config, matches, results, tips, setTips, payments, setPayments, pot, setPot, currentUser, selectedDate, setSelectedDate }) {
  const matchDays = useMemo(() => Array.from(new Set(matches.map(m => m.date))).sort(), [matches]);
  const todayMatches = matches.filter(m => m.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  const myTipKey = `${selectedDate}:${currentUser.id}`;
  const myTip = tips[myTipKey];

  const [selectedMatch, setSelectedMatch] = useState(myTip?.matchId || null);
  const [homeScore, setHomeScore] = useState(myTip?.home ?? '');
  const [awayScore, setAwayScore] = useState(myTip?.away ?? '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const t = tips[`${selectedDate}:${currentUser.id}`];
    if (t) {
      setSelectedMatch(t.matchId);
      setHomeScore(String(t.home));
      setAwayScore(String(t.away));
    } else {
      setSelectedMatch(null);
      setHomeScore('');
      setAwayScore('');
    }
    setError(''); setSuccess('');
  // eslint-disable-next-line
  }, [selectedDate]);

  const submitTip = async () => {
    setError(''); setSuccess('');
    if (!selectedMatch) { setError('Match auswählen'); return; }
    if (homeScore === '' || awayScore === '') { setError('Beide Ergebnisse eingeben'); return; }
    const h = parseInt(homeScore), a = parseInt(awayScore);
    if (isNaN(h) || isNaN(a) || h < 0 || a < 0) { setError('Ungültige Zahlen'); return; }
    if (results[selectedMatch]) { setError('Match ist bereits abgeschlossen'); return; }

    const newTips = { ...tips, [myTipKey]: { matchId: selectedMatch, home: h, away: a, ts: Date.now() } };
    let newPot = pot;
    if (!myTip) newPot = pot + config.stake;
    await storageSet(STORE.TIPS, newTips);
    await storageSet(STORE.POT, newPot);
    setTips(newTips); setPot(newPot);
    setSuccess('Tipp gespeichert! 🎯');
  };

  const deleteTip = async () => {
    if (!confirm('Tipp wirklich löschen? Einsatz wird vom Pott abgezogen.')) return;
    const newTips = { ...tips };
    delete newTips[myTipKey];
    const newPot = Math.max(0, pot - config.stake);
    const newPayments = { ...payments };
    delete newPayments[myTipKey];
    await storageSet(STORE.TIPS, newTips);
    await storageSet(STORE.POT, newPot);
    await storageSet(STORE.PAYMENTS, newPayments);
    setTips(newTips); setPot(newPot); setPayments(newPayments);
    setSelectedMatch(null); setHomeScore(''); setAwayScore('');
    setSuccess('Tipp gelöscht');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: C.text }} className="fade-in">
      <div>
        <div className="font-display" style={{ fontSize: 32, color: C.text, lineHeight: 1 }}>DEIN TIPP</div>
        <div style={{ fontSize: 13, color: C.textMut, marginTop: 4 }}>Wähle ein Match und tippe das genaue Ergebnis</div>
      </div>

      <DateScroller dates={matchDays} selected={selectedDate} onSelect={setSelectedDate} />

      {todayMatches.length === 0 ? (
        <div className="card" style={{ padding: 32, textAlign: 'center', color: C.textMut }}>
          <Calendar size={32} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
          <div>Keine Spiele an diesem Tag</div>
        </div>
      ) : (
        <>
          <div>
            <SectionTitle>1. MATCH WÄHLEN</SectionTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {todayMatches.map(m => {
                const sel = selectedMatch === m.id;
                const r = results[m.id];
                const disabled = !!r;
                const v = venueOf(m);
                return (
                  <button key={m.id} disabled={disabled}
                    onClick={() => { setSelectedMatch(m.id); if (myTip?.matchId !== m.id) { setHomeScore(''); setAwayScore(''); } }}
                    style={{
                      width: '100%', textAlign: 'left', padding: 12, borderRadius: 14,
                      background: sel ? `linear-gradient(135deg, ${C.omv} 0%, ${C.omvLight} 100%)` : '#ffffff',
                      border: `1.5px solid ${sel ? C.omv : C.border}`,
                      color: sel ? '#fff' : C.text,
                      opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer',
                      transition: 'all 0.15s',
                      fontFamily: 'inherit',
                      boxShadow: sel ? '0 4px 14px rgba(0,63,127,0.25)' : '0 1px 2px rgba(15,30,58,0.04)',
                    }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>
                          {m.home} <span style={{ opacity: 0.6, fontWeight: 400 }}>vs</span> {m.away}
                        </div>
                        <div style={{ fontSize: 12, marginTop: 4, opacity: sel ? 0.9 : 0.7 }}>
                          {m.time} Uhr {m.group && `· Gruppe ${m.group}`}
                        </div>
                        {v && (
                          <div style={{ fontSize: 11, marginTop: 4, opacity: sel ? 0.85 : 0.65, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={10} />{v.city} · {v.name} ({fmtCap(v.cap)})
                          </div>
                        )}
                      </div>
                      {r && <span className="font-display" style={{ fontSize: 22, opacity: 0.7 }}>{r.home}:{r.away}</span>}
                      {sel && !r && <Check size={22} style={{ color: C.gold }} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMatch && (() => {
            const m = matches.find(x => x.id === selectedMatch);
            if (!m) return null;
            return (
              <div className="card fade-in" style={{ padding: 20 }}>
                <SectionTitle>2. ERGEBNIS TIPPEN</SectionTitle>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 8, marginTop: 8, marginBottom: 14 }}>
                  <ScoreStepper
                    label="HEIM"
                    teamName={m.home}
                    value={homeScore}
                    onChange={setHomeScore}
                  />
                  <div className="font-display" style={{ fontSize: 36, color: C.textSoft, paddingTop: 92 }}>:</div>
                  <ScoreStepper
                    label="GAST"
                    teamName={m.away}
                    value={awayScore}
                    onChange={setAwayScore}
                  />
                </div>

                <div style={{ textAlign: 'center', fontSize: 12, color: C.textMut, marginBottom: 12 }}>
                  Einsatz: <strong style={{ color: C.goldDark }}>€{config.stake.toFixed(2)}</strong>
                  {myTip && <span> · bereits gezahlt</span>}
                </div>

                {error && <ErrorBox>{error}</ErrorBox>}
                {success && (
                  <div style={{ padding: '8px 12px', background: C.successSoft, color: C.success, borderRadius: 8, fontSize: 13, textAlign: 'center', fontWeight: 500, marginTop: 8 }}>
                    {success}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={submitTip}>
                    {myTip ? 'TIPP AKTUALISIEREN' : 'TIPP ABGEBEN'}
                  </button>
                  {myTip && (
                    <button className="btn btn-secondary" onClick={deleteTip} style={{ color: C.danger }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                {myTip && (
                  <div style={{ fontSize: 11, textAlign: 'center', marginTop: 8, color: C.textMut }}>
                    Du kannst deinen Tipp bis Anpfiff ändern
                  </div>
                )}
              </div>
            );
          })()}
        </>
      )}
    </div>
  );
}

// === VIEW: STAND ===
function StandingsView({ config, matches, results, tips, payments, pot }) {
  const stats = useMemo(() => {
    return config.players.map(p => {
      let tipCount = 0, wins = 0, totalStaked = 0;
      Object.entries(tips).forEach(([k, t]) => {
        const [, pid] = k.split(':');
        if (pid !== p.id) return;
        tipCount++;
        totalStaked += config.stake;
        const r = results[t.matchId];
        if (r && r.home === t.home && r.away === t.away) wins++;
      });
      return { player: p, tipCount, wins, totalStaked };
    });
  }, [config, tips, results]);

  const payouts = useMemo(() => {
    return Object.entries(payments)
      .filter(([k]) => k.startsWith('payout:'))
      .map(([k, v]) => ({ date: k.split(':')[1], ...v }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [payments]);

  const totalWonBy = useMemo(() => {
    const m = {};
    payouts.forEach(p => { m[p.playerId] = (m[p.playerId] || 0) + p.amount; });
    return m;
  }, [payouts]);

  const sortedStats = [...stats].sort((a, b) => (totalWonBy[b.player.id] || 0) - (totalWonBy[a.player.id] || 0));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: C.text }} className="fade-in">
      <div>
        <div className="font-display" style={{ fontSize: 32, color: C.text, lineHeight: 1 }}>STAND</div>
        <div style={{ fontSize: 13, color: C.textMut, marginTop: 4 }}>Wer holt den meisten Pott?</div>
      </div>

      <div className="card" style={{ padding: 16, textAlign: 'center' }}>
        <div className="font-display" style={{ fontSize: 11, color: C.textMut, letterSpacing: '0.2em' }}>AKTUELLER POTT</div>
        <div className="font-display" style={{ fontSize: 40, color: C.goldDark, marginTop: 4 }}>€{pot.toFixed(2)}</div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <SectionTitle>RANGLISTE</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {sortedStats.map((s, idx) => {
            const won = totalWonBy[s.player.id] || 0;
            const net = won - s.totalStaked;
            const medals = ['🥇', '🥈', '🥉'];
            return (
              <div key={s.player.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: 10, borderRadius: 10,
                background: idx === 0 ? C.goldSoft : 'transparent',
                border: idx === 0 ? `1px solid ${C.gold}` : '1px solid transparent',
              }}>
                <div className="font-display" style={{ fontSize: 20, width: 32, textAlign: 'center', color: C.text }}>
                  {idx < 3 ? medals[idx] : `${idx + 1}.`}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: C.text, fontSize: 14 }}>{s.player.name}</div>
                  <div style={{ fontSize: 11, color: C.textMut }}>
                    {s.tipCount} Tipps · {s.wins} Treffer
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="font-display" style={{ fontSize: 18, color: won > 0 ? C.goldDark : C.text, lineHeight: 1 }}>
                    +€{won.toFixed(2)}
                  </div>
                  <div style={{ fontSize: 11, marginTop: 2, color: net >= 0 ? C.success : C.danger }}>
                    Netto: {net >= 0 ? '+' : ''}€{net.toFixed(2)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {payouts.length > 0 && (
        <div className="card" style={{ padding: 16 }}>
          <SectionTitle>AUFLÖSUNGEN</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {payouts.map((p, i) => {
              const player = config.players.find(pp => pp.id === p.playerId);
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, background: C.surfaceMut, borderRadius: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: C.text }}>{player?.name || '?'}</div>
                    <div style={{ fontSize: 11, color: C.textMut }}>{formatDateFull(p.date)}</div>
                  </div>
                  <div className="font-display" style={{ fontSize: 18, color: C.goldDark }}>€{p.amount.toFixed(2)}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// === VIEW: SPIELPLAN ===
function ScheduleView({ matches, results }) {
  const grouped = useMemo(() => {
    const g = {};
    matches.forEach(m => {
      if (!g[m.date]) g[m.date] = [];
      g[m.date].push(m);
    });
    Object.values(g).forEach(arr => arr.sort((a, b) => a.time.localeCompare(b.time)));
    return Object.entries(g).sort();
  }, [matches]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: C.text }} className="fade-in">
      <div>
        <div className="font-display" style={{ fontSize: 32, color: C.text, lineHeight: 1 }}>SPIELPLAN</div>
        <div style={{ fontSize: 13, color: C.textMut, marginTop: 4 }}>{matches.length} Spiele insgesamt</div>
      </div>

      {grouped.map(([date, ms]) => (
        <div key={date}>
          <div className="font-display" style={{
            fontSize: 18, padding: '6px 10px', marginBottom: 8,
            color: C.omv, background: C.bgAlt, borderRadius: 8,
            position: 'sticky', top: 92, zIndex: 5,
          }}>
            {formatDateFull(date)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ms.map(m => <MatchCard key={m.id} match={m} result={results[m.id]} players={[]} tips={[]} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

// === VIEW: ADMIN ===
function AdminView({ config, setConfig, matches, setMatches, results, setResults, tips, setTips, payments, setPayments, pot, setPot, selectedDate, setSelectedDate }) {
  const [tab, setTab] = useState('results');
  const tabs = [
    { id: 'results',  label: 'ERGEBNISSE' },
    { id: 'payments', label: 'KASSE' },
    { id: 'matches',  label: 'SPIELE' },
    { id: 'players',  label: 'SPIELER' },
    { id: 'settings', label: 'EINSTELL.' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: C.text }} className="fade-in">
      <div>
        <div className="font-display" style={{ fontSize: 32, color: C.text, display: 'flex', alignItems: 'center', gap: 8, lineHeight: 1 }}>
          <Lock size={22} style={{ color: C.omv }} /> ADMIN
        </div>
        <div style={{ fontSize: 13, color: C.textMut, marginTop: 4 }}>Verwaltung der Tipp-Runde</div>
      </div>

      <div className="scroll-x" style={{ display: 'flex', gap: 6, overflowX: 'auto', margin: '0 -16px', padding: '0 16px 4px' }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              padding: '8px 14px', borderRadius: 10, whiteSpace: 'nowrap', cursor: 'pointer',
              background: tab === t.id ? C.omv : '#ffffff',
              color: tab === t.id ? '#fff' : C.text,
              border: `1.5px solid ${tab === t.id ? C.omv : C.border}`,
              fontFamily: 'Bebas Neue, sans-serif', fontSize: 13, letterSpacing: '0.06em',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'results' && <AdminResults {...{ matches, results, setResults, tips, payments, setPayments, pot, setPot, config, selectedDate, setSelectedDate }} />}
      {tab === 'payments' && <AdminPayments {...{ matches, tips, payments, setPayments, config, selectedDate, setSelectedDate }} />}
      {tab === 'matches' && <AdminMatches {...{ matches, setMatches }} />}
      {tab === 'players' && <AdminPlayers {...{ config, setConfig }} />}
      {tab === 'settings' && <AdminSettings {...{ config, setConfig, setPot, setMatches }} />}
    </div>
  );
}

// === ADMIN: ERGEBNISSE ===
function AdminResults({ matches, results, setResults, tips, payments, setPayments, pot, setPot, config, selectedDate, setSelectedDate }) {
  const matchDays = useMemo(() => Array.from(new Set(matches.map(m => m.date))).sort(), [matches]);
  const todayMatches = matches.filter(m => m.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));

  const [editingId, setEditingId] = useState(null);
  const [h, setH] = useState('');
  const [a, setA] = useState('');

  const saveResult = async (matchId) => {
    if (h === '' || a === '') return;
    const newResults = { ...results, [matchId]: { home: parseInt(h), away: parseInt(a) } };
    await storageSet(STORE.RESULTS, newResults);
    setResults(newResults);
    setEditingId(null); setH(''); setA('');
  };

  const removeResult = async (matchId) => {
    if (!confirm('Ergebnis löschen?')) return;
    const newResults = { ...results };
    delete newResults[matchId];
    await storageSet(STORE.RESULTS, newResults);
    setResults(newResults);
  };

  const resolvePot = async () => {
    const dayMatchIds = todayMatches.map(m => m.id);
    const dayTips = Object.entries(tips).filter(([k, t]) => k.startsWith(selectedDate + ':') && dayMatchIds.includes(t.matchId));
    const winners = dayTips.filter(([, t]) => {
      const r = results[t.matchId];
      return r && r.home === t.home && r.away === t.away;
    });

    if (winners.length === 0) {
      alert(`Keine Gewinner am ${formatDate(selectedDate)} — Pott €${pot.toFixed(2)} rollt weiter!`);
      return;
    }

    const share = pot / winners.length;
    const winnerNames = winners.map(([k]) => {
      const pid = k.split(':')[1];
      return config.players.find(p => p.id === pid)?.name;
    }).join(', ');

    if (!confirm(`Pott €${pot.toFixed(2)} auflösen?\n\nGewinner: ${winnerNames}\nAnteil: €${share.toFixed(2)} pro Person`)) return;

    const newPayments = { ...payments };
    winners.forEach(([k]) => {
      const pid = k.split(':')[1];
      const payoutKey = `payout:${selectedDate}:${pid}:${Date.now()}`;
      newPayments[payoutKey] = { playerId: pid, amount: share, ts: Date.now() };
    });

    await storageSet(STORE.PAYMENTS, newPayments);
    await storageSet(STORE.POT, 0);
    setPayments(newPayments); setPot(0);
    alert(`Aufgelöst! ${winnerNames} bekommt €${share.toFixed(2)}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <DateScroller dates={matchDays} selected={selectedDate} onSelect={setSelectedDate} />

      {todayMatches.length === 0 ? (
        <div className="card" style={{ padding: 24, textAlign: 'center', color: C.textMut }}>Keine Spiele an diesem Tag</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {todayMatches.map(m => {
            const r = results[m.id];
            const isEditing = editingId === m.id;
            return (
              <div key={m.id} className="card" style={{ padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: C.text, fontSize: 14 }}>{m.home} vs {m.away}</div>
                    <div style={{ fontSize: 12, color: C.textMut }}>{m.time}</div>
                  </div>
                  {isEditing ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input type="number" min="0" className="input" style={{ width: 56, textAlign: 'center', padding: 8 }} value={h} onChange={e => setH(e.target.value)} placeholder="0" />
                      <span style={{ color: C.text }}>:</span>
                      <input type="number" min="0" className="input" style={{ width: 56, textAlign: 'center', padding: 8 }} value={a} onChange={e => setA(e.target.value)} placeholder="0" />
                      <button className="btn btn-primary" style={{ padding: 8 }} onClick={() => saveResult(m.id)}><Check size={14} /></button>
                      <button className="btn btn-secondary" style={{ padding: 8 }} onClick={() => setEditingId(null)}><X size={14} /></button>
                    </div>
                  ) : r ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="font-display" style={{ fontSize: 22, color: C.goldDark }}>{r.home}:{r.away}</span>
                      <button className="btn btn-secondary" style={{ padding: 8 }} onClick={() => { setEditingId(m.id); setH(r.home); setA(r.away); }}><Edit2 size={12} /></button>
                      <button className="btn btn-secondary" style={{ padding: 8, color: C.danger }} onClick={() => removeResult(m.id)}><Trash2 size={12} /></button>
                    </div>
                  ) : (
                    <button className="btn btn-primary" style={{ padding: '8px 12px', fontSize: 13 }} onClick={() => { setEditingId(m.id); setH(''); setA(''); }}>
                      <Plus size={14} /> ERGEBNIS
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <button className="btn btn-gold" style={{ width: '100%', marginTop: 14, padding: '14px 18px', fontSize: 16 }} onClick={resolvePot}>
            <Trophy size={18} /> POTT AUFLÖSEN ({formatDate(selectedDate)})
          </button>
          <div style={{ fontSize: 11, textAlign: 'center', color: C.textMut }}>
            Aktueller Pott: €{pot.toFixed(2)} · Bei keinem Gewinner rollt er weiter
          </div>
        </div>
      )}
    </div>
  );
}

// === ADMIN: KASSE ===
function AdminPayments({ matches, tips, payments, setPayments, config, selectedDate, setSelectedDate }) {
  const matchDays = useMemo(() => Array.from(new Set(matches.map(m => m.date))).sort(), [matches]);

  const togglePaid = async (playerId) => {
    const key = `${selectedDate}:${playerId}`;
    const newPayments = { ...payments, [key]: !payments[key] };
    if (!newPayments[key]) delete newPayments[key];
    await storageSet(STORE.PAYMENTS, newPayments);
    setPayments(newPayments);
  };

  const dayTippers = config.players.filter(p => tips[`${selectedDate}:${p.id}`]);
  const paidCount = dayTippers.filter(p => payments[`${selectedDate}:${p.id}`]).length;
  const totalExpected = dayTippers.length * config.stake;
  const totalReceived = paidCount * config.stake;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <DateScroller dates={matchDays} selected={selectedDate} onSelect={setSelectedDate} />

      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16, textAlign: 'center' }}>
          <div>
            <div className="font-display" style={{ fontSize: 24, color: C.text, lineHeight: 1 }}>{dayTippers.length}</div>
            <div style={{ fontSize: 10, color: C.textMut, letterSpacing: '0.15em', marginTop: 4 }}>TIPPS</div>
          </div>
          <div>
            <div className="font-display" style={{ fontSize: 24, color: C.success, lineHeight: 1 }}>{paidCount}</div>
            <div style={{ fontSize: 10, color: C.textMut, letterSpacing: '0.15em', marginTop: 4 }}>BEZAHLT</div>
          </div>
          <div>
            <div className="font-display" style={{ fontSize: 24, color: C.danger, lineHeight: 1 }}>€{(totalExpected - totalReceived).toFixed(2)}</div>
            <div style={{ fontSize: 10, color: C.textMut, letterSpacing: '0.15em', marginTop: 4 }}>OFFEN</div>
          </div>
        </div>

        {dayTippers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 24, color: C.textMut }}>Niemand hat an diesem Tag getippt</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {dayTippers.map(p => {
              const paid = payments[`${selectedDate}:${p.id}`];
              return (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, background: C.surfaceMut, borderRadius: 10 }}>
                  <div>
                    <div style={{ fontWeight: 600, color: C.text, fontSize: 14 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: C.textMut }}>€{config.stake.toFixed(2)}</div>
                  </div>
                  <button onClick={() => togglePaid(p.id)}
                    style={{
                      padding: '8px 14px', borderRadius: 10,
                      fontFamily: 'Bebas Neue, sans-serif', fontSize: 13, letterSpacing: '0.08em',
                      cursor: 'pointer', transition: 'all 0.15s',
                      background: paid ? C.success : '#ffffff',
                      color: paid ? '#fff' : C.textMut,
                      border: `1.5px solid ${paid ? C.success : C.border}`,
                    }}>
                    {paid ? '✓ BEZAHLT' : 'OFFEN'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// === ADMIN: SPIELE ===
function AdminMatches({ matches, setMatches }) {
  const emptyMatch = { date: '', time: '', home: '', away: '', group: '', venueKey: '', venue: '', stadium: '', capacity: '' };
  const [newMatch, setNewMatch] = useState(emptyMatch);
  const [editingId, setEditingId] = useState(null);
  const [edit, setEdit] = useState({});
  const [filterDate, setFilterDate] = useState('all');

  const addMatch = async () => {
    if (!newMatch.date || !newMatch.time || !newMatch.home || !newMatch.away) return;
    const m = { id: 'm' + uid(), ...newMatch };
    if (m.capacity) m.capacity = parseInt(m.capacity) || 0;
    const newMatches = [...matches, m];
    await storageSet(STORE.MATCHES, newMatches);
    setMatches(newMatches);
    setNewMatch({ ...emptyMatch, date: newMatch.date, group: newMatch.group });
  };

  const updateMatch = async (id) => {
    const newMatches = matches.map(m => m.id === id ? { ...m, ...edit, capacity: parseInt(edit.capacity) || 0 } : m);
    await storageSet(STORE.MATCHES, newMatches);
    setMatches(newMatches);
    setEditingId(null);
  };

  const deleteMatch = async (id) => {
    if (!confirm('Spiel löschen?')) return;
    const newMatches = matches.filter(m => m.id !== id);
    await storageSet(STORE.MATCHES, newMatches);
    setMatches(newMatches);
  };

  const allDates = useMemo(() => Array.from(new Set(matches.map(m => m.date))).sort(), [matches]);
  const sorted = [...matches]
    .filter(m => filterDate === 'all' || m.date === filterDate)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ padding: 16 }}>
        <SectionTitle>NEUES SPIEL HINZUFÜGEN</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <input type="date" className="input" value={newMatch.date} onChange={e => setNewMatch({ ...newMatch, date: e.target.value })} />
          <input type="time" className="input" value={newMatch.time} onChange={e => setNewMatch({ ...newMatch, time: e.target.value })} />
          <input className="input" placeholder="Heim" value={newMatch.home} onChange={e => setNewMatch({ ...newMatch, home: e.target.value })} />
          <input className="input" placeholder="Gast" value={newMatch.away} onChange={e => setNewMatch({ ...newMatch, away: e.target.value })} />
          <input className="input" style={{ gridColumn: '1 / -1' }} placeholder="Gruppe / Runde (z.B. E, Achtelfinale)" value={newMatch.group} onChange={e => setNewMatch({ ...newMatch, group: e.target.value })} />
        </div>
        <Label style={{ marginTop: 12 }}>STADION (OPTIONAL)</Label>
        <select className="input" value={newMatch.venueKey || ''}
          onChange={e => setNewMatch({ ...newMatch, venueKey: e.target.value, venue: '', stadium: '', capacity: '' })}>
          <option value="">— bekanntes Stadion wählen —</option>
          {Object.entries(STADIUMS).map(([k, s]) => (
            <option key={k} value={k}>{s.city} — {s.name} ({fmtCap(s.cap)})</option>
          ))}
        </select>
        {!newMatch.venueKey && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
            <input className="input" placeholder="Ort" value={newMatch.venue} onChange={e => setNewMatch({ ...newMatch, venue: e.target.value })} />
            <input className="input" placeholder="Stadion" value={newMatch.stadium} onChange={e => setNewMatch({ ...newMatch, stadium: e.target.value })} />
            <input type="number" className="input" placeholder="Kap." value={newMatch.capacity} onChange={e => setNewMatch({ ...newMatch, capacity: e.target.value })} />
          </div>
        )}
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 12 }} onClick={addMatch}>
          <Plus size={14} /> HINZUFÜGEN
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Label style={{ margin: 0 }}>FILTER:</Label>
        <select className="input" style={{ flex: 1 }} value={filterDate} onChange={e => setFilterDate(e.target.value)}>
          <option value="all">Alle Tage ({matches.length})</option>
          {allDates.map(d => <option key={d} value={d}>{formatDateFull(d)}</option>)}
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {sorted.map(m => {
          const v = venueOf(m);
          return (
            <div key={m.id} className="card" style={{ padding: 10 }}>
              {editingId === m.id ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <input type="date" className="input" value={edit.date} onChange={e => setEdit({ ...edit, date: e.target.value })} />
                    <input type="time" className="input" value={edit.time} onChange={e => setEdit({ ...edit, time: e.target.value })} />
                    <input className="input" value={edit.home} onChange={e => setEdit({ ...edit, home: e.target.value })} />
                    <input className="input" value={edit.away} onChange={e => setEdit({ ...edit, away: e.target.value })} />
                    <input className="input" style={{ gridColumn: '1 / -1' }} placeholder="Gruppe" value={edit.group || ''} onChange={e => setEdit({ ...edit, group: e.target.value })} />
                  </div>
                  <select className="input" value={edit.venueKey || ''}
                    onChange={e => setEdit({ ...edit, venueKey: e.target.value, venue: '', stadium: '', capacity: '' })}>
                    <option value="">— Stadion wählen —</option>
                    {Object.entries(STADIUMS).map(([k, s]) => (
                      <option key={k} value={k}>{s.city} — {s.name}</option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => updateMatch(m.id)}><Check size={14} /> SPEICHERN</button>
                    <button className="btn btn-secondary" onClick={() => setEditingId(null)}>ABBRECHEN</button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: C.text, fontSize: 14 }}>{m.home} vs {m.away}</div>
                    <div style={{ fontSize: 12, color: C.textMut }}>{formatDate(m.date)} · {m.time} {m.group && `· ${m.group}`}</div>
                    {v && <div style={{ fontSize: 10, color: C.textSoft, marginTop: 2 }}>{v.city} · {v.name}</div>}
                  </div>
                  <button className="btn btn-ghost" style={{ padding: 6 }} onClick={() => { setEditingId(m.id); setEdit({ ...m }); }}><Edit2 size={14} /></button>
                  <button className="btn btn-ghost" style={{ padding: 6, color: C.danger }} onClick={() => deleteMatch(m.id)}><Trash2 size={14} /></button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// === ADMIN: SPIELER ===
function AdminPlayers({ config, setConfig }) {
  const [newName, setNewName] = useState('');

  const addPlayer = async () => {
    if (!newName.trim()) return;
    const newCfg = { ...config, players: [...config.players, { id: uid(), name: newName.trim(), pin: null }] };
    await storageSet(STORE.CONFIG, newCfg);
    setConfig(newCfg);
    setNewName('');
  };

  const removePlayer = async (id) => {
    if (id === config.adminId) { alert('Admin kann nicht entfernt werden'); return; }
    if (!confirm('Spieler entfernen? Bisherige Tipps bleiben in der Historie.')) return;
    const newCfg = { ...config, players: config.players.filter(p => p.id !== id) };
    await storageSet(STORE.CONFIG, newCfg);
    setConfig(newCfg);
  };

  const resetPin = async (id) => {
    const p = config.players.find(x => x.id === id);
    if (!confirm(`PIN von ${p.name} zurücksetzen? Spieler muss sich beim nächsten Login eine neue PIN vergeben.`)) return;
    const newCfg = { ...config, players: config.players.map(x => x.id === id ? { ...x, pin: null } : x) };
    await storageSet(STORE.CONFIG, newCfg);
    setConfig(newCfg);
    alert('PIN zurückgesetzt');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ padding: 16 }}>
        <SectionTitle>NEUER SPIELER</SectionTitle>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addPlayer()} placeholder="Name..." />
          <button className="btn btn-primary" onClick={addPlayer}><Plus size={14} /></button>
        </div>
        <div style={{ fontSize: 11, marginTop: 8, color: C.textMut }}>
          Neuer Spieler vergibt sich beim ersten Login selbst eine PIN
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {config.players.map(p => (
          <div key={p.id} className="card" style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, color: C.text, fontSize: 14 }}>{p.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                {p.id === config.adminId && (
                  <span className="chip" style={{ background: C.omv, color: '#fff' }}>🔑 ADMIN</span>
                )}
                <span className="chip" style={{
                  background: p.pin ? C.successSoft : C.goldSoft,
                  color: p.pin ? C.success : C.goldDark,
                }}>
                  {p.pin ? 'PIN ✓' : 'OHNE PIN'}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              {p.id !== config.adminId && p.pin && (
                <button onClick={() => resetPin(p.id)} className="btn btn-secondary" style={{ padding: 8 }} title="PIN zurücksetzen">
                  <KeyRound size={14} />
                </button>
              )}
              {p.id !== config.adminId && (
                <button onClick={() => removePlayer(p.id)} className="btn btn-ghost" style={{ padding: 8, color: C.danger }}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// === ADMIN: EINSTELLUNGEN ===
function AdminSettings({ config, setConfig, setPot, setMatches }) {
  const [stake, setStake] = useState(config.stake);
  const [pin, setPin] = useState('');
  const [pinNew, setPinNew] = useState('');

  const saveStake = async () => {
    const newCfg = { ...config, stake: parseFloat(stake) || 2 };
    await storageSet(STORE.CONFIG, newCfg);
    setConfig(newCfg);
    alert('Einsatz aktualisiert');
  };

  const savePin = async () => {
    if (pin !== config.adminPin) { alert('Aktuelle PIN falsch'); return; }
    if (pinNew.length < 4) { alert('Neue PIN min. 4 Stellen'); return; }
    const newPlayers = config.players.map(p => p.id === config.adminId ? { ...p, pin: pinNew } : p);
    const newCfg = { ...config, adminPin: pinNew, players: newPlayers };
    await storageSet(STORE.CONFIG, newCfg);
    setConfig(newCfg);
    setPin(''); setPinNew('');
    alert('PIN geändert');
  };

  const resetPot = async () => {
    if (!confirm('Pott wirklich auf 0 setzen? (z.B. wenn Bargeld ausgezahlt wurde)')) return;
    await storageSet(STORE.POT, 0);
    setPot(0);
  };

  const reloadDefaultMatches = async () => {
    if (!confirm('Spielplan auf Default-Werte zurücksetzen? Eigene Spiele werden überschrieben.')) return;
    await storageSet(STORE.MATCHES, DEFAULT_MATCHES);
    setMatches(DEFAULT_MATCHES);
    alert('Spielplan zurückgesetzt');
  };

  const factoryReset = async () => {
    const confirmText = prompt('Alle Daten löschen! Tippe "LÖSCHEN" zur Bestätigung:');
    if (confirmText !== 'LÖSCHEN') return;
    await storageSet(STORE.CONFIG, null);
    await storageSet(STORE.MATCHES, null);
    await storageSet(STORE.RESULTS, {});
    await storageSet(STORE.TIPS, {});
    await storageSet(STORE.PAYMENTS, {});
    await storageSet(STORE.POT, 0);
    location.reload();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ padding: 16 }}>
        <SectionTitle>EINSATZ PRO TIPP</SectionTitle>
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="number" step="0.5" min="0.5" className="input" value={stake} onChange={e => setStake(e.target.value)} />
          <button className="btn btn-primary" onClick={saveStake}><Check size={14} /></button>
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <SectionTitle>ADMIN-PIN ÄNDERN</SectionTitle>
        <input type="password" inputMode="numeric" className="input" style={{ marginBottom: 8 }} placeholder="Aktuelle PIN" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} />
        <input type="password" inputMode="numeric" className="input" style={{ marginBottom: 8 }} placeholder="Neue PIN" value={pinNew} onChange={e => setPinNew(e.target.value.replace(/\D/g, '').slice(0, 6))} />
        <button className="btn btn-secondary" style={{ width: '100%' }} onClick={savePin}>PIN ÄNDERN</button>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <SectionTitle>POTT</SectionTitle>
        <button className="btn btn-secondary" style={{ width: '100%' }} onClick={resetPot}>POTT AUF €0 SETZEN</button>
        <div style={{ fontSize: 11, marginTop: 8, color: C.textMut }}>Nur nutzen wenn Bargeld manuell ausgezahlt</div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <SectionTitle>SPIELPLAN</SectionTitle>
        <button className="btn btn-secondary" style={{ width: '100%' }} onClick={reloadDefaultMatches}>WM-2026-DEFAULT NEU LADEN</button>
        <div style={{ fontSize: 11, marginTop: 8, color: C.textMut }}>Setzt den Spielplan auf die vorinstallierten WM-2026-Spiele zurück</div>
      </div>

      <div className="card" style={{ padding: 16, borderColor: C.danger }}>
        <div className="font-display" style={{ fontSize: 12, color: C.danger, letterSpacing: '0.18em', marginBottom: 10 }}>GEFAHRENZONE</div>
        <button className="btn btn-danger" style={{ width: '100%' }} onClick={factoryReset}>
          <AlertCircle size={14} /> ALLE DATEN LÖSCHEN
        </button>
      </div>

      <div style={{ textAlign: 'center', fontSize: 11, color: C.textMut, marginTop: 4 }}>
        OMV Hödn · WM Tipp-Runde 2026 · v3.0 · made with ⚽
      </div>
    </div>
  );
}
