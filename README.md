# Jenjo AI

The web app for Pheebemi, an AI tutor for Jenjo (Dza), spoken in Taraba State,
Nigeria. Next.js, Tailwind and react-three-fiber. The API is
[dza-backend](https://github.com/Pheebemi/dza-backend); point the app at it with
`NEXT_PUBLIC_API_URL` (default `http://localhost:8000`).

## Design

- **Four bands of cloth.** Red is the alphabet, green vocabulary, blue phrases and
  gold numbers. Colours live in `app/globals.css` and `components/three/palette.ts`.
- **3D models are code**, in `components/three/models.tsx`, so there are no model
  files to download. Add one there, then list it in `Hero.tsx` or a lesson page.
- **3D letters** come from `components/three/glyphs.json`, generated from the
  display font by `scripts/build_glyphs.py`.
- Scenes render only while on screen, hold still for people who prefer reduced
  motion, and pages still work without WebGL.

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
