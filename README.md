# Pardon Run — Pelarian Kalkun Thanksgiving

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/muherilobak-web/pardon-run-turkey-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/muherilobak-web/pardon-run-turkey-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Pardon Run** adalah game pelarian kalkun Thanksgiving: kalkun melarikan diri
dari santapan makan malam dalam tiga babak — halaman pertanian, gudang jerami,
lalu dapur — dikejar petani yang berpatroli, curiga, dan mengejar, sambil
menghindari oven yang menyembur panas dan pisau ukir yang meluncur di lantai.
Capai pintu belakang dan kalkun resmi **diampuni**!

## Cara bermain

| Kontrol | Aksi |
|---|---|
| ← → / A D | Berlari |
| Spasi / ↑ / W | Melompat |
| Shift (tahan) | Sprint — memakai stamina, pulih saat berlari biasa |
| ↓ / S (di dekat jerami) | Bersembunyi di tumpukan jerami |
| Mouse | Klik tombol menu (Mulai / Main Lagi) |
| M | Suara hidup/mati |

- **Petani** punya tiga keadaan: **berpatroli** (kerucut pandang kuning),
  **curiga** (tanda seru!), dan **mengejar** (lebih cepat dari lari biasa).
  Bersembunyi di jerami memutus pandangannya — ia akan mencari-cari lalu
  kembali berpatroli.
- **Nyawa: 3.** Tertangkap, kena api oven, atau kena pisau mengurangi satu
  nyawa. Tertangkap tiga kali berarti jadi santapan.
- **Skor** dari jarak yang ditempuh, makanan (jagung, labu, biji ek), dan
  bonus +100 saat nyaris tertangkap tapi berhasil lolos.
- **Babak 2** punya lantai berderit: berlari cepat di atasnya membuat petani
  langsung curiga. **Babak 3** punya oven (aba-aba merah sebelum menyembur)
  dan pisau ukir yang meluncur.
- Suara disintesis di browser (WebAudio) — tanpa file audio, tanpa network.

## Struktur

- `main.ts` — program entry: menyalin `game/` + `screenshots/` ke output dan
  menulis `dossier.json` memakai library vendored.
- `serve.ts` — server statis kecil untuk pengembangan lokal.
- `game/index.html` + `game/styles.css` — halaman dan tampilan.
- `game/src/main.js` — bootstrap + keadaan screenshot deterministik.
- `game/src/game.js` — state machine, fisika, tabrakan, dan alur tiga babak.
- `game/src/levels.js` — tata letak ketiga babak (halaman, gudang, dapur).
- `game/src/farmer.js` — kecerdasan petani (patroli, curiga, mengejar, mencari).
- `game/src/draw.js` — semua gambar canvas: kalkun, petani, latar, HUD, menu.
- `game/src/input.js` — keyboard + mouse.
- `game/src/audio.js` — suara sintetis WebAudio.
- `game/src/rng.js` — angka acak berbenih untuk keadaan deterministik.
- `vendor/makefun-game.ts` — library dossier dari kit (disalin tanpa diubah).

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Keadaan screenshot deterministik: `?shot=title`, `?shot=play`,
`?shot=kitchen`, atau `?shot=escaped` (dengan `&seed=7`).

## Build entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Dua run menulis byte yang sama persis ke folder output.

## Lisensi

MIT — lihat `LICENSE`.
