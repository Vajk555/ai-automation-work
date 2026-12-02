# AI Automation Work — Gergely Vajk Szántó

Portfolio repository: production automations I designed and built for a premium Shopify Plus fashion e-commerce company and for SMB clients of my agency, V-Enterprise. All credentials, customer data, store names and addresses have been removed or replaced with placeholders (`YOUR_API_KEY`, `example-store.com`, …).

| Folder | What it is | Stack |
|---|---|---|
| `ecommerce-ai-chatbot/` | Storefront AI support chatbot: Shopify App Embed widget + Make.com backend with intent routing, live order lookup, product search, complaint hand-off and conversation logging | Claude Haiku 4.5, Make.com, Shopify Admin API, Google Sheets, Outlook, Cloudinary, vanilla JS |
| `ai-email-support/` | AI email customer service: watches the support inbox, extracts order data with Claude (JSON), looks up the order in Shopify and drafts a policy-aware reply | Claude Haiku 4.5 + Sonnet 4.6, Make.com, Outlook, Shopify, Data Store |
| `billingo-invoice-cancel/` | Bulk invoice reversal: reads flagged orders from a sheet, finds the matching Billingo invoice via API and cancels it only on an exact single match, then writes the status back | Billingo API v3, Make.com, Google Sheets |
| `messenger-booking-bot/` | Booking chatbot for a hospitality client: Messenger ↔ Voiceflow runtime bridge with text/choice handling, plus a webhook that books Google Calendar events and sends confirmations | Voiceflow API, Facebook Messenger, Make.com, Google Calendar, Gmail |

## Importing a blueprint
Make.com → Create a new scenario → `…` → **Import Blueprint** → select the `.json`, then reconnect your own accounts and replace every `YOUR_…` placeholder.

Case studies with results: https://v-enterprisebp.com/portfolio-v7k2q/

© Gergely Vajk Szántó. All rights reserved. Not licensed for reuse.
