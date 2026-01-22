# POS React (TypeScript) — MUI + Emotion

Features:
- Add / Edit / Delete products
- Search products by name
- Upload product image (auto-resized to max 200×200)
- Readable validation errors on add/edit form
- Products fetched/stored via FakeStore API (`https://fakestoreapi.com/products`)

## Run

```bash
npm install
npm run dev
```

## Notes
- Image uploads are resized to PNG Data URLs (after resize). The app sends that string in the API `image` field.
- Styling is done with MUI + Emotion (sx + styled).
