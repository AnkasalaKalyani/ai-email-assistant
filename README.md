# AI Email Assistant

An AI-powered inbound email assistant built with Next.js. When someone sends an email to your domain, the assistant automatically replies using OpenAI's GPT model. It also tracks contacts, logs all email activity, and lets you send broadcast emails to all contacts.

---

## Features

- **Inbound email handling** — Receives emails via Resend webhooks and auto-replies using AI
- **AI-powered replies** — Uses OpenAI GPT-4o-mini to generate intelligent, context-aware responses
- **Welcome emails** — Automatically sends a welcome email to first-time contacts
- **Contact tracking** — Saves all contacts who email you to a local SQLite database
- **Email log** — View all inbound and outbound emails in a dashboard
- **Broadcast emails** — Send a message to all contacts at once from the dashboard

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | SQLite (via better-sqlite3) |
| ORM | Drizzle ORM |
| Email Service | Resend |
| AI Model | OpenAI GPT-4o-mini |
| Styling | Tailwind CSS |
| Tunnel (dev) | ngrok |

---

## Project Structure

```
project/
├── app/
│   ├── actions/
│   │   └── broadcast.ts       # Server action for broadcast emails
│   ├── api/
│   │   └── inbound/
│   │       └── route.ts       # Webhook endpoint for inbound emails
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Dashboard page
├── components/
│   ├── BroadcastForm.tsx      # Broadcast email form
│   ├── ContactList.tsx        # Contacts display
│   └── EmailLog.tsx           # Email activity log
├── lib/
│   ├── prompts/
│   │   └── inbound-assistant.ts  # AI system prompt
│   ├── db.ts                  # Database schema and queries
│   ├── email.ts               # Resend email functions
│   └── types.ts               # TypeScript types
├── styles/
│   └── index.css              # Global styles
├── email.db                   # SQLite database (auto-created)
└── .env                       # Environment variables
```

---

## Prerequisites

- Node.js 18+
- A [Resend](https://resend.com) account
- An [OpenAI](https://platform.openai.com) account
- A domain name with DNS managed by Cloudflare (or any DNS provider)
- [ngrok](https://ngrok.com) for local development

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/your-repo-name.git
cd your-repo-name
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
SENDER_EMAIL=you@mail.yourdomain.com
```

### 4. Set up Resend domain

1. Go to [resend.com/domains](https://resend.com/domains)
2. Add your domain (e.g. `mail.yourdomain.com` as a subdomain to avoid conflicts with existing email)
3. Add the DNS records shown by Resend to your DNS provider
4. Enable **Receiving** toggle in Resend domain settings
5. Wait for domain verification

### 5. Set up database

```bash
npm run db:push
```

### 6. Run the development server

```bash
npm run dev
```

### 7. Set up ngrok tunnel

In a separate terminal:

```bash
ngrok http 3000
```

Copy the ngrok URL (e.g. `https://xxxx.ngrok-free.dev`)

### 8. Add inbound webhook in Resend

1. Go to [resend.com/webhooks](https://resend.com/webhooks)
2. Click **Add webhook**
3. Set URL to: `https://xxxx.ngrok-free.dev/api/inbound`
4. Select event: `email.received`
5. Click **Add**

---

## How It Works

1. Someone sends an email to `you@mail.yourdomain.com`
2. Resend receives the email and sends a webhook to your `/api/inbound` endpoint
3. Your app fetches the full email content using the Resend API
4. If it's the contact's first email, a welcome email is sent
5. The message is passed to OpenAI GPT-4o-mini with a system prompt
6. The AI-generated reply is sent back to the sender via Resend
7. Both the inbound and outbound messages are saved to the SQLite database
8. The dashboard at `http://localhost:3000` shows all activity

---

## Dashboard

Open `http://localhost:3000` to view:

- **Contacts** — All people who have emailed you
- **Email Log** — Full history of inbound and outbound messages
- **Broadcast** — Send a custom email to all contacts at once

---

## Development Notes

- Every time you restart ngrok, you get a new URL — update the webhook URL in Resend accordingly
- For a permanent URL, consider deploying to [Railway](https://railway.app), [Render](https://render.com), or [Vercel](https://vercel.com)
- The SQLite database file (`email.db`) is local — for production use a hosted database like PostgreSQL

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `RESEND_API_KEY` | Your Resend API key (full access) |
| `OPENAI_API_KEY` | Your OpenAI API key |
| `SENDER_EMAIL` | The email address to send from (must be on your verified Resend domain) |

---

## License

MIT

## Author

Kalyani Ankasala