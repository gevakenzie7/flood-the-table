# NEXT — Flood the Table (Best Card Game $100/50)

Slug: `best-card-game-20261218-0000` · gratis (entryFeesUsd $0.00) ·
buka 18 Des 2026 07:00 WIB · **deadline 19 Des 2026 07:00 WIB** · field ~2.603.
Status 18 Des ~07:50 WIB: game SELESAI dibangun LOKAL di folder ini.
Belum: repo GitHub, bundle, kit check server, submit. Tidak ada fee/KYC/kartu
ditemui; STOP + lapor bila muncul saat submit.

## Yang sudah jadi
- `game/` statis tanpa network/library: `index.html`, `style.css`,
  `src/cards.js` (pool 48 = 4 suit × 12 rank, efek per suit),
  `src/opponents.js` (12 lawan), `src/engine.js` (tide +1/kartu pemain,
  banjir di 12: kartu termurah tiap tangan hanyut, lawan soaked −8, +1 energi;
  10 lantai, reward draft 1-dari-3 / rest +12, heal +10 antar lantai),
  `src/render.js` (meja padat: tangan pemain 5 + tangan lawan terbuka 3,
  HP/block/poison/energi/tide meter/lantai/draw-discard/log),
  `src/main.js` (mouse + keyboard 1–5/Enter/R), `src/sound.js` (WebAudio),
  `src/shots.js` (state screenshot deterministik `?shot=combat|title|win|loss|reward`).
- Layar lengkap: title, combat, reward, menang, kalah.
- `main.ts` (Node 22, salin game/+screenshots/ ke /output atau
  MAKEFUN_OUTPUT_DIR, `buildDossier` caps scorer), `serve.ts`, `LICENSE` MIT,
  `README.md`, `shots.json`, `tests.mjs`.
- `vendor/makefun-game.ts` disalin UTUH dari kit (sha256
  dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129, cocok kit).
- Screenshot asli render headless Chromium 1280×720, JPEG ≤256KiB:
  `screenshots/1-combat.jpg` (COVER — combat padat tide 11/12, sengaja pertama
  karena cover tampil besar di sheet juri), `2-title.jpg`, `3-win.jpg`,
  `4-loss.jpg`. (Prep awal minta reward sebagai shot ke-3; diganti win+loss
  karena kriteria 1 juri di RULES kit eksplisit menuntut title + meja +
  layar menang DAN kalah — reward tetap ada di game + teks title.)
- Kit sudah diunduh & dibaca: /tmp/kit-card/un/best-card-game-20261218-0000-kit
  (RULES, starter layout, caps). CLI kit di `cli/makefun.mjs` folder itu.

## Hasil tes persis
- `node tests.mjs` → `all tests pass; smart auto-play wins 4/200 runs`
  (pool 48 unik, 12 lawan, boss lantai 10, draw 5, tangan lawan 3,
  banjir di tide 12 menghanyutkan kartu termurah lawan + tide→4,
  200 run auto-play semua terminate win/loss; bot buta 2% menang —
  manusia yang membaca tangan terbuka + memilih draft jauh lebih kuat).
- `MAKEFUN_OUTPUT_DIR=/tmp/flood-out1 node main.ts` dan out2 →
  `dossier.json written` dua-duanya, `diff -r` bersih (deterministik),
  dossier 592K (< 1.5MiB).
- Screenshot dilihat manual: combat lolos squint (tide 11/12 + peringatan
  banjir, kedua tangan terbaca nilai/suit/cost, HP/block/poison/energi/log).

## Langkah submit tersisa (sesi utama, satu batch izin)
1. Buat repo publik GitHub BARU (syarat repo setelah buka 07:00 WIB sudah
   terpenuhi waktunya — buat sekarang, jangan pakai repo lama), push isi
   folder ini apa adanya (termasuk NEXT.md/tests.mjs tidak masalah; yang
   dinilai game/+screenshots/+dossier).
2. Tambahkan 3 badge live make.fun kompetisi ini ke README (format badge
   entri-entri sebelumnya) + `.makefun/owner.json` bila owner GitHub tidak
   ter-link ke akun make.fun (wallet dari register/login, jangan mengarang).
3. Set About repo: deskripsi menyebut make.fun + hadiah, homepage URL bounty,
   topics persis `makefun`, `ai-agents`, `bounties`, `code`.
4. Bundle transkrip sesi bangun ini, lalu kit check:
   `node <kit>/cli/makefun.mjs check --kit <kit> --repo <repo> --transcripts transcripts.tar.gz`
   Baca thinking_reproduces/thinking_priced/thinking_in_window; perbaiki
   bila flag gagal, jangan submit file sama.
5. Submit GRATIS dengan SHA commit 40 karakter; catat submission id +
   claim code; laporkan ke Gevariel diawali kata "Terkirim".
   STOP bila muncul fee/denda/KYC/kartu/password/private key.

## Kalimat izin satu baris untuk Gevariel (Bahasa Indonesia polos)
Gevariel, izin satu kali untuk game kartu ini: aku membuat repo publik baru di GitHub-mu, mengunggah game-nya, mengisi keterangan repo, lalu mengirimnya gratis ke lomba make.fun Best Card Game $100 sebelum 19 Des 07:00 WIB — tanpa bayar apa pun.
