This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Install Dependencies

Before running the project, install the necessary dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install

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

## Content (CMS)

Articles and categories come from our CMS. Only the website server talks to it (`src/server/cms`).

### Environment variables (server only)

| Name | Value |
| --- | --- |
| `CMS_API_URL` | Address of the CMS, without `/api` |
| `CMS_API_KEY` | API key with `read` on `category` and `article` |
| `BASE_URL` | Public address of this website, used by the sitemap (optional) |

Locally, copy `.env.example` to `.env.local`. The CMS and Next.js both default to port 3000, so run one of them on another port.
In production set the values at runtime in the hosting platform. Never add the key to `env` in `next.config.ts` and never prefix it with `NEXT_PUBLIC_`.

### Required CMS setup

Create `category` first, then `article`. Names are case-sensitive.

| Content type | Field | Type | Settings |
| --- | --- | --- | --- |
| `category` | `name` | Text | required |
| `article` | `title` | Text | required, unique (the article address is built from it) |
| `article` | `body` | Rich Text | |
| `article` | `category` | Relation to `category` | many-to-one |
| `article` | `publishedAt` | Datetime | required |
| `article` | `seoInfo` | JSON | optional: `title`, `description`, `keywords`, `og_title`, `og_description`, `og_image`, `twitter_title`, `twitter_description`, `canonical_url` |

Then:

1. Create a role with only `read` on both types (plus API key management if its user creates the key), a user for it, and a key with `read` on both types.
2. Set `PUBLIC_URL` on the CMS to its public address, so images in articles load.
3. Publish categories and articles. Drafts never appear on the website.

Changes appear on the website after about 60 seconds. `seoInfo.og_image` must be an absolute URL.
