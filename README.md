# AX WEAR

Egyptian streetwear store. React + Vite single-page shop: bilingual (English / Egyptian Arabic), products and orders backed by Supabase, cash on delivery and Vodafone Cash manual transfer.

## Live site

Deployed with GitHub Pages from this repository (workflow: .github/workflows/pages.yml).

## Development

    npm ci
    npm run dev
    npm run build

The built site lands in `dist/`.

## Configuration

Store settings (Supabase URL and publishable key, wallet number, card flag) live in `SHOP` at the top of `src/App.tsx`. The Supabase publishable key is public by design; database row-level security protects orders and product writes.
