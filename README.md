This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Quran API credentials

Data is loaded from the **Quran Foundation** API via `@quranjs/api`. You need:

1. Copy `.env.example` to `.env.local`.
2. Set `QF_CLIENT_ID` and `QF_CLIENT_SECRET` from your Quran.com / Quran Foundation developer account.
3. Restart `npm run dev` after changing env vars.

If the app shows **connection failed** or mushaf fails to load, check: keys present in `.env.local`, network/VPN, and the terminal where `npm run dev` runs for server errors.

### Dev server 500 / “Cannot find module … turbopack …” / missing `build-manifest.json`

The Turbopack cache under `.next` can get corrupted. From the project root:

```bash
rm -rf .next
npm run dev
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
