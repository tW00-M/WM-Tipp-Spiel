# 🏆 OMV Hödn — WM Tipp-Runde 2026 · Setup-Anleitung

Diese Anleitung führt dich Schritt für Schritt durch das Deployment. **Geschätzte Dauer: 30-45 Minuten.** Du brauchst keine Programmierkenntnisse — nur sauber Klick für Klick durchgehen.

---

## 📋 Was Du brauchst

- ✅ Einen GitHub-Account (haste schon)
- ✅ Einen Mac mit Internet
- ⚪ Einen Supabase-Account (legen wir gleich an, kostenlos)
- ⚪ Einen Vercel-Account (legen wir gleich an, kostenlos)

---

## SCHRITT 1: Supabase einrichten (Datenbank) — 10 Min

### 1.1 Account erstellen

1. Geh auf **[supabase.com](https://supabase.com)**
2. Klick rechts oben auf **"Start your project"**
3. Login mit GitHub (einfachster Weg) → erlauben
4. Vielleicht musst Du noch eine Organisation anlegen — nimm "Personal", Free Plan

### 1.2 Projekt anlegen

1. Klick auf **"New Project"**
2. Felder ausfüllen:
   - **Name:** `omv-hoedn-wm` (oder wie Du willst)
   - **Database Password:** generier dir was Starkes (Knopf "Generate a password") → **kopier es in eine Notiz, brauchst Du nur einmal**
   - **Region:** `Central EU (Frankfurt)` (am schnellsten für Österreich)
   - **Plan:** Free
3. Klick **"Create new project"**
4. ⏳ **Warten — ca. 2 Minuten** bis das Projekt bereit ist

### 1.3 Datenbank-Tabelle anlegen

1. In der linken Sidebar: Klick auf das **SQL-Editor-Symbol** (sieht aus wie `</>` oder "SQL")
2. Klick auf **"New query"** (oder "+ New")
3. Öffne die Datei `supabase-setup.sql` aus dem Projektordner
4. Kopier den **kompletten Inhalt** und füg ihn in den SQL-Editor ein
5. Klick rechts unten auf **"Run"** (oder ⌘ + Enter)
6. Du solltest unten eine grüne Erfolgs-Meldung sehen ("Success. No rows returned")

### 1.4 API-Zugangsdaten kopieren

1. In der linken Sidebar: ganz unten **"Project Settings"** (Zahnrad-Icon)
2. Klick auf **"API"** im Untermenü
3. Du siehst zwei wichtige Werte. **Kopier beide in eine Notiz:**

   **a) Project URL:**
   ```
   https://abcdefgh.supabase.co
   ```

   **b) Project API Keys → anon public:**
   ```
   eyJhbGciOiJI... (sehr langer String)
   ```

   ⚠️ **NICHT** den `service_role` Key kopieren — der ist geheim! Wir brauchen NUR den `anon public`.

✅ **Schritt 1 fertig!** Datenbank läuft.

---

## SCHRITT 2: Code auf GitHub hochladen — 10 Min

### 2.1 GitHub-Repository anlegen

1. Geh auf **[github.com/new](https://github.com/new)**
2. Felder:
   - **Repository name:** `omv-hoedn-wm`
   - **Public** oder **Private** → egal, Private ist sauberer
   - Haken bei **"Add a README file"** NICHT setzen (wir laden eh alles hoch)
3. Klick **"Create repository"**

### 2.2 Code hochladen (einfachster Weg: per Web)

Du brauchst kein Git auf dem Mac. Mach's einfach per Drag & Drop:

1. Auf der frisch erstellten GitHub-Seite klick auf **"uploading an existing file"** (im grauen Text in der Mitte)
2. Öffne im Finder den Projektordner `omv-hoedn`
3. **Wichtig:** Markier ALLE Dateien IM Ordner (`⌘+A` im Ordner), aber **nicht** den Ordner selbst — die müssen direkt im Repository-Root liegen
4. Zieh alle markierten Dateien ins Browserfenster
5. Unten: **Commit message** schreiben (z.B. "Initial commit")
6. Klick **"Commit changes"**

Sollte etwa so aussehen — folgende Dateien sind hochgeladen:
```
.env.example
.gitignore
index.html
package.json
SETUP.md
supabase-setup.sql
vite.config.js
src/App.jsx
src/main.jsx
src/supabase.js
```

✅ **Schritt 2 fertig!** Code liegt auf GitHub.

---

## SCHRITT 3: Auf Vercel deployen — 10 Min

### 3.1 Vercel-Account erstellen

1. Geh auf **[vercel.com](https://vercel.com)**
2. **"Sign Up"** → mit GitHub anmelden
3. Erlaubnisse bestätigen
4. Bei "Choose your plan" → **"Hobby"** (kostenlos)

### 3.2 Projekt importieren

1. Im Vercel-Dashboard: Klick **"Add New..."** → **"Project"**
2. Du siehst eine Liste deiner GitHub-Repos. Such `omv-hoedn-wm` und klick **"Import"**
3. Falls Du's nicht siehst: Klick auf **"Adjust GitHub App Permissions"** und gewähr Vercel Zugriff auf das Repo

### 3.3 Konfigurieren

Du siehst jetzt einen Konfigurations-Bildschirm:

- **Framework Preset:** sollte automatisch **"Vite"** erkennen — passt
- **Root Directory:** `./` lassen
- **Build Command:** `npm run build` (auto-detected, passt)
- **Output Directory:** `dist` (auto-detected, passt)

### 3.4 Environment Variables setzen — WICHTIG!

Klick auf **"Environment Variables"** (Akkordeon öffnen). Hier kommen deine Supabase-Werte rein:

**Variable 1:**
- Name: `VITE_SUPABASE_URL`
- Value: `https://abcdefgh.supabase.co` ← die URL aus Schritt 1.4
- Klick **"Add"**

**Variable 2:**
- Name: `VITE_SUPABASE_ANON_KEY`
- Value: `eyJhbGciOiJI...` ← der anon public Key aus Schritt 1.4
- Klick **"Add"**

### 3.5 Deploy starten

1. Klick **"Deploy"**
2. ⏳ Warten — ca. 1-2 Minuten

Du siehst Bauschritte durchlaufen. Wenn alles grün ist: **🎉 fertig!**

3. Klick auf das große Vorschaubild → die App öffnet sich

✅ **Deine App läuft jetzt unter einer URL wie:**
```
https://omv-hoedn-wm.vercel.app
```

---

## SCHRITT 4: URL anpassen (optional) — 2 Min

Vercel gibt dir eine etwas unhübsche URL. Du kannst sie ändern:

1. Im Vercel-Dashboard → dein Projekt → **"Settings"** → **"Domains"**
2. Du siehst die aktuelle URL. Klick auf die drei Punkte → **"Edit"**
3. Ändere z.B. `omv-hoedn-wm` zu `omv-hoedn` → fertige URL: `omv-hoedn.vercel.app`
4. Speichern

(Eigene Domain wie `omv-hoedn.at` ginge auch, kostet aber paar Euro im Jahr — für eine WM-Tipprunde overkill.)

---

## SCHRITT 5: Mit der WhatsApp-Gruppe teilen — 30 Sek

1. Kopier die finale URL aus Vercel
2. Schmeiß sie in eure WhatsApp-Gruppe:

   > 🏆 **OMV Hödn — WM Tipp-Runde 2026** 🏆
   >
   > Hier könnts mittippen! Pro Tipp €2 Einsatz, wer's genaue Ergebnis trifft holt sich den ganzen Pott. Bei Fehltipps rollt der Pott zum nächsten Spieltag.
   >
   > 👉 https://omv-hoedn.vercel.app
   >
   > Beim ersten Öffnen klickt einfach euren Namen an und vergebt euch eine PIN. Viel Spaß!

3. **Du** machst beim ersten Öffnen das einmalige Setup (Admin-PIN, Spielernamen, Einsatz)
4. Danach kann jeder selbst tippen

---

## 🆘 Problembehebung

### "Verbindung fehlgeschlagen"-Screen
- Internet checken
- Vercel-Environment-Variablen prüfen (Settings → Environment Variables) — sind beide gesetzt?
- Nach Änderung an ENVs: in Vercel "Redeploy" klicken (Deployments → letztes Deployment → Drei Punkte → Redeploy)

### Supabase-Projekt pausiert
Nach 7 Tagen Inaktivität pausiert Supabase. Während der WM kein Problem (täglich genutzt), aber falls's mal passiert:
1. supabase.com einloggen
2. Dein Projekt anklicken
3. Knopf "Restore project" drücken
4. Nach ~30 Sekunden läuft alles wieder

### Tipps werden nicht synchronisiert
- App neu laden (⌘+R)
- Browser-Cache leeren falls hartnäckig
- Refresh läuft alle 8 Sekunden automatisch — paar Sekunden warten

### Spieler hat PIN vergessen
- Du als Admin: **Admin → Spieler → Schlüssel-Symbol bei dem Spieler → "PIN zurücksetzen"**
- Spieler kann beim nächsten Login wieder eine neue setzen

---

## 💰 Kosten

**Komplett kostenlos** für eine Tipprunde mit ~10 Personen und 1-2 Monaten WM-Nutzung:
- Supabase Free: 500 MB DB, 5 GB Bandbreite — ihr werdet vielleicht 1 MB nutzen
- Vercel Hobby: 100 GB Bandbreite — wir liegen bei <50 MB

---

## 🔒 Sicherheit

Ein paar ehrliche Worte:
- Die Datenbank ist mit dem `anon`-Key öffentlich erreichbar — das ist OK für eine Tipprunde unter Freunden
- PINs werden in der Datenbank im Klartext gespeichert (kein Krypto-Banking-Standard, halt für eine Wettrunde)
- Wenn jemand technisch versiert ist und den anon-Key auseinandernimmt, könnte er Daten manipulieren — aber das ist eher unwahrscheinlich bei einer privaten Runde
- Wer ganz sicher gehen will: macht das Vercel-Projekt "Private" und teilt den Link nur in der WhatsApp-Gruppe

---

## ✨ Tipps für den Betrieb

- **Vor dem ersten Spiel** (11.6.) einrichten und Link teilen — gibt den Mitspielern Zeit, ihre PIN zu setzen
- **Nach jedem Spieltag** als Admin die Ergebnisse eintragen und den Pott auflösen (Admin → Ergebnisse → "Pott auflösen")
- **Kasse**: Bezahlungen abhaken (Admin → Kasse) hilft, den Überblick zu behalten
- **K.O.-Phase**: Sobald die Gruppenphase rum ist, kannst Du als Admin die Achtelfinal-Spiele anlegen (Admin → Spiele → "Neues Spiel hinzufügen")

---

## 🚀 Wenn was kaputt geht

1. Erst: Browser neu laden
2. Dann: Vercel-Dashboard prüfen — Deployment-Status grün?
3. Dann: Supabase-Dashboard — Projekt aktiv?
4. Wenn alles steht aber App spinnt: in Vercel "Redeploy" klicken — das setzt alles zurück
5. Letzte Option: Frag mich nochmal, ich helf dir 🍻

**Viel Glück mit der Tipprunde, mögt Ihr alle den Pott einkassieren!** ⚽🏆
