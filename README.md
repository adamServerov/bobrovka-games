# Bobrovka (Бобровка)

Fourteen hands-on games for children aged 3–8 in the river town of Bobrik the beaver: baking, coding a van, pipes, jigsaws, a shop and more. Russian and English. No ads, no data collection.

**Want to publish it? Open [Publishing/README.md](Publishing/README.md).**

| Folder | What is inside |
|---|---|
| `download` | Your own Ultra version for testing: everything open |
| `src` | The app itself |
| `static` | Page, icons, pictures |
| `android` | Android project (Capacitor) |
| `Publishing` | Texts, pictures and guides for each platform |
| `tools` | Premium keys, icons, store pictures, promo video, Android settings |
| `test` | Checks |

`app.config.json` holds your name, e-mail, prices and payment links.

```
npm ci            # once
npm test          # check the rules
npm run build     # make the web version in www
```

Three editions come from one code: `store` (free part + Premium by key), `play` (free part only, for Google Play, Huawei and Samsung) and `ultra` (your own test version).
