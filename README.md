# 🏆 OMV Hödn — WM Tipp-Runde 2026

Web-App für eine kleine WM-Tipprunde: Tipps abgeben, Pott verwalten, automatische Pott-Übertragung wenn keiner trifft.

## 📖 Setup

Komplette Schritt-für-Schritt-Anleitung in **[SETUP.md](./SETUP.md)** — 30 Minuten, keine Programmierkenntnisse nötig.

## 🛠 Technik

- React 18 + Vite
- Supabase als Datenbank (Postgres + REST API)
- Vercel als Hosting
- Kein Login, kein Tracking, kein Werbung
- Komplett kostenlos im Free Tier

## 📁 Struktur

```
omv-hoedn/
├── src/
│   ├── App.jsx          ← Haupt-App
│   ├── supabase.js      ← Datenbank-Client
│   └── main.jsx         ← Einstiegspunkt
├── index.html
├── package.json
├── supabase-setup.sql   ← SQL zum Anlegen der Tabelle
├── .env.example         ← Vorlage für die Zugangsdaten
└── SETUP.md             ← Deployment-Anleitung
```

## 🚀 Lokale Entwicklung

```bash
npm install
cp .env.example .env.local  # und Werte eintragen
npm run dev
```
