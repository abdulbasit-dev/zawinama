# زەوینامە (Zawinama)

![زەوینامە](docs/mockup.png)

**Live:** https://zawinama.basit.dev

Unofficial Central Kurdish search for Erbil employee land-allocation lists. React + Vite, fully client-side.

```bash
npm install
npm run dev
```

- Data lives in `public/data.json` (`m` ministries, `s` areas, `r` rows: serial, name, ministry, plot, area).
- Serials 27988–28419 were in none of the source files.
- Lottery codes are omitted on purpose: in most source files they were volatile `RAND()` formulas.
- This is not a government website. Always confirm against the official list.
