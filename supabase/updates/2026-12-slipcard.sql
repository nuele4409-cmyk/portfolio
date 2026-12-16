-- Optional: the site already shows these Slipcard details (src/data/portfolio.ts +
-- src/lib/content.ts). This stores them in the database too, so the admin editor shows them.
-- Content comes from the "Slipcard portfolio brief". Only runs while the project still has
-- its first title ("SlipCard"), so anything you edited in the dashboard is left alone.
-- Safe to re-run.
update public.projects
set data = data || '{
  "slug": "slipcard",
  "title": "Slipcard",
  "category": "mobile",
  "categoryLabel": "Business & finance app",
  "year": "2026",
  "featured": true,
  "summary": "From market stalls to growing companies, sales happen on WhatsApp, but receipts are handwritten, screenshotted or skipped. Slipcard turns a sale into a branded invoice or receipt, ready to send on WhatsApp in seconds.",
  "metrics": [
    "27 currencies, one dashboard",
    "No account, works offline"
  ],
  "role": "Designed and built it all: product, brand, UI/UX, motion and code",
  "platforms": [],
  "annotation": "a receipt in about ten seconds",
  "status": "Coming soon to iPhone & Android",
  "appStoreUrl": "",
  "playStoreUrl": "",
  "visual": {
    "kind": "phone",
    "screen": "finance",
    "palette": {
      "bg": "#F5F4EE",
      "surface": "#F7F3DF",
      "brand": "#143829",
      "ink": "#141413",
      "soft": "#7FD3A0"
    },
    "image": "/images/work/slipcard-home.jpg"
  },
  "caseStudy": {
    "tagline": "Branded invoices and receipts for small and big businesses, sent on WhatsApp in seconds.",
    "timeline": "Started December 2026",
    "team": "Solo: design and build",
    "tools": [
      "Expo SDK 58",
      "React Native 0.88",
      "TypeScript",
      "Expo Router",
      "SQLite (expo-sqlite)",
      "Drizzle ORM",
      "expo-print",
      "Reanimated 4",
      "RevenueCat",
      "Lucide",
      "EAS Build & Submit",
      "Jest",
      "Claude Code"
    ],
    "problem": [
      "From market stalls to growing companies, sales happen on WhatsApp, but receipts are handwritten, screenshotted or skipped.",
      "Customers can''t tell what''s genuine: a photo of a handwritten slip doesn''t build trust, and it is easy to fake. Owners lose track of money owed, because unpaid invoices live in chat threads.",
      "Invoicing software is built for accountants and desktops, needs accounts and subscriptions, and isn''t designed around sending a document into a WhatsApp chat."
    ],
    "exploration": {
      "intro": "Slipcard makes a professional invoice or receipt in about ten seconds and shares it straight into a WhatsApp chat. Set up once with your business name, logo and payout details, tap New receipt or New invoice, add items, and share it as a PDF or image in one tap. The look is warm, tactile fintech: calm paper tones with one deep forest green, so documents feel trustworthy without looking like a bank.",
      "notes": [
        {
          "title": "Paper, not a bank",
          "body": "Paper and cream backgrounds with a subtle grain, Deep Forest green for the brand, mint for success and terracotta for overdue."
        },
        {
          "title": "Numbers that line up",
          "body": "Inter with tabular numbers for amounts, IBM Plex Mono for document numbers like RCT-0008, and a handwritten script for signatures."
        },
        {
          "title": "Motion with a job",
          "body": "Amounts roll digit by digit like a mechanical counter, the tab bar thumb stretches like a drop of liquid, and everything respects Reduce Motion."
        }
      ]
    },
    "decisions": [
      {
        "title": "No sign-up, no server",
        "body": "All data lives in SQLite on the phone, so it works offline. Backup and restore is a file you can take to a new phone."
      },
      {
        "title": "Built for the chat",
        "body": "Every invoice or receipt shares to WhatsApp as a PDF or image in one tap, with your account details and a one-tap Copy for the customer."
      },
      {
        "title": "Know who still owes",
        "body": "Home shows what was collected this month, the share paid, and what''s unpaid or overdue, totalled for each of 27 currencies."
      },
      {
        "title": "Hold to confirm",
        "body": "Actions like Mark paid and Delete fill up as you hold them, so nothing important happens by accident."
      }
    ],
    "results": [
      {
        "value": "27",
        "label": "Currencies supported, one dashboard"
      },
      {
        "value": "5",
        "label": "Brand themes for every document"
      },
      {
        "value": "0",
        "label": "Accounts or servers: data stays on the phone"
      },
      {
        "value": "1 tap",
        "label": "To share on WhatsApp"
      }
    ],
    "gallery": [
      {
        "src": "/images/work/slipcard-receipt.jpg",
        "caption": "items, tax and currency in one screen"
      },
      {
        "src": "/images/work/slipcard-share.jpg",
        "caption": "share on WhatsApp in one tap"
      },
      {
        "src": "/images/work/slipcard-pro-plan.jpg",
        "caption": "your logo and signature on every page"
      }
    ]
  }
}'::jsonb
where slug = 'slipcard'
  and data->>'title' = 'SlipCard';
