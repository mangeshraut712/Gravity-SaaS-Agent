<div align="center">
  
# Gravity · AI Agent Platform

Route messages from web chat, WhatsApp and Telegram through a shared gateway.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![CI/CD](https://github.com/mangeshraut712/Gravity-SaaS-Agent/actions/workflows/ci.yml/badge.svg)](https://github.com/mangeshraut712/Gravity-SaaS-Agent/actions)

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Architecture](#architecture) • [Contributing](#-contributing)

</div>

---

[Simulate a request window](https://mangeshraut712.github.io/Gravity-SaaS-Agent/)

Change the channel and request volume to compare plan limits. The browser simulator makes no model calls and sends no messages.

[Gateway](apps/gateway) · [Dashboard](apps/dashboard) · [Deployment](docs/DEPLOYMENT.md) · [All guides](docs/README.md)

## 📖 Overview

Gravity is a multi-tenant agent platform that enables businesses to deploy branded AI agents across web chat, WhatsApp, Telegram, and custom API channels. Built with Next.js 16, Express, and Supabase, it provides everything you need to launch and scale an AI agent business.

### 🎯 Perfect For

- 🏢 **Agencies** building AI solutions for clients
- 💼 **SaaS Founders** launching AI agent products
- 🚀 **Startups** automating customer service
- 👨‍💻 **Developers** learning modern SaaS architecture

---

## Screenshots

Framed captures of the live app (current UI).

<div align="center">

<img src="docs/screenshots/01-home.webp" alt="Launch agents in minutes — Gravity landing page" width="720" />

<img src="docs/screenshots/02-features.webp" alt="Every channel, one desk — Gravity features" width="720" />

<img src="docs/screenshots/03-pricing.webp" alt="Start free, scale later — Gravity pricing" width="720" />

<img src="docs/screenshots/04-login.webp" alt="Sign in and ship agents — Gravity login and signup" width="720" />

</div>

---

## ✨ Features

### 🤖 AI Agent Management

- **Template Library** - Pre-built agents for common use cases (Customer Support, Sales, FAQ, Appointments)
- **Custom Agents** - Build agents with custom prompts, knowledge bases, and behaviors
- **Multi-Model Support** - Claude 4, GPT-4.1, and OpenRouter integration
- **Context Management** - Advanced conversation memory and context handling
- **Skills System** - Extensible skill framework (web search, file management, integrations)

### 💬 Multi-Channel Deployment

- **Web Chat** - Embeddable chat widget with customizable branding
- **WhatsApp Business** - Deploy to WhatsApp Business API
- **Telegram Bots** - Native Telegram bot integration
- **Slack Integration** - Deploy to Slack workspaces
- **REST API** - Custom integrations via comprehensive API

### 💳 Monetization & Billing

- **Subscription Tiers** - Free, Pro ($49/mo), Business ($199/mo)
- **Usage Tracking** - Message limits, agent counts, channel access
- **Polar.sh Integration** - Seamless billing and subscription management
- **Usage Analytics** - Real-time usage monitoring and alerts
- **Webhook Events** - Subscription lifecycle notifications

### 📊 Analytics & Insights

- **Real-time Dashboard** - Live metrics and conversation monitoring
- **Performance Analytics** - Response times, resolution rates, satisfaction scores
- **Usage Reports** - Daily, weekly, monthly usage breakdowns
- **Revenue Tracking** - MRR, churn, LTV metrics
- **Custom Charts** - Interactive data visualization with Recharts

### 🔐 Enterprise Security

- **JWT Authentication** - Secure token-based auth with refresh
- **Row Level Security** - Database-level access control via Supabase RLS
- **Rate Limiting** - Tier-based rate limits (Free: 10 req/min, Pro: 100 req/min, Business: 1000 req/min)
- **Input Validation** - Comprehensive request validation and sanitization
- **Security Headers** - Helmet.js, CSP, HSTS, CORS configuration
- **API Key Management** - Secure API key generation and rotation

### ⚡ Performance Optimizations

- **Two-Tier Caching** - LRU in-memory cache + Redis for distributed caching
- **Bundle Optimization** - Webpack vendor chunks (~400KB), code splitting
- **Static Generation** - 16 pages pre-rendered at build time
- **Image Optimization** - WebP/AVIF with Next.js Image component
- **Compression** - Gzip/Brotli compression enabled
- **CDN Ready** - Optimized for CloudFront/Vercel Edge Network

---

## 🎨 UI/UX Design (2026 Edition)

The dashboard features a **modern 2026-style design** with:

### ✨ Design Highlights

- **Clean White Theme** - Solid white backgrounds with black text for maximum readability
- **Violet Accents** - Consistent violet-600 color for buttons, links, and active states
- **Glassmorphic Elements** - Subtle glass effects on cards and modals
- **Premium Typography** - Inter font with proper hierarchy and tracking
- **Smooth Animations** - Framer Motion-powered micro-interactions
- **Responsive Layout** - Mobile-first design with adaptive components

### 📱 Pages Included

| Page | Description |
|------|-------------|
| **Landing Page** | Marketing homepage with hero, features, pricing |
| **Login/Signup** | Clean authentication forms with OAuth support |
| **Dashboard** | Metrics overview with activity feed |
| **Agents** | Agent management with CRUD operations |
| **Agent Builder** | Multi-step wizard for creating AI agents |
| **Analytics** | Charts and performance metrics |
| **Billing** | Subscription management portal |
| **Settings** | User preferences and account settings |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                  Dashboard (Next.js 16)                      │
│  ┌────────────┬──────────────┬──────────────┬─────────────┐ │
│  │  Landing   │ Auth (JWT)   │ Agent Builder│  Analytics  │ │
│  │   Pages    │ Supabase Auth│  Templates   │  Dashboards │ │
│  └────────────┴──────────────┴──────────────┴─────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │        Chat Widget • Billing Portal • Settings         │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────┬───────────────────────────────────────────┘
                   │ REST API / WebSocket
┌──────────────────▼───────────────────────────────────────────┐
│                   Gateway API (Express)                      │
│  ┌────────────┬──────────────┬──────────────┬─────────────┐ │
│  │  Channel   │ Rate Limiter │ Skills Engine│   Caching   │ │
│  │  Adapters  │ Circuit Break│ MCP Client   │ Redis + LRU │ │
│  └────────────┴──────────────┴──────────────┴─────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  WhatsApp • Telegram • Slack • Custom Channels         │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────┬───────────────────────────────────────────┘
                   │
┌──────────────────▼───────────────────────────────────────────┐
│               Supabase (PostgreSQL + Auth)                   │
│  ┌────────────┬──────────────┬──────────────┬─────────────┐ │
│  │   Users    │    Agents    │Conversations │  Messages   │ │
│  │  Profiles  │   Templates  │   Sessions   │  Events     │ │
│  └────────────┴──────────────┴──────────────┴─────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │     Analytics Events • Billing Events • RLS Policies   │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

### Tech Stack

#### Frontend (Dashboard)
- **Framework:** Next.js 16 (App Router)
- **UI:** React 18, Tailwind CSS, Radix UI
- **State:** Zustand, TanStack Query
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Icons:** Lucide React

#### Backend (Gateway)
- **Runtime:** Node.js 24 recommended
- **Framework:** Express.js
- **Language:** TypeScript 5.0
- **Caching:** Redis (ioredis) + LRU
- **Logging:** Winston
- **Security:** Helmet, CORS, Rate Limiting

#### Database & Auth
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth + JWT
- **Storage:** Supabase Storage
- **RLS:** Row Level Security enabled

#### AI/LLM
- **Primary:** Anthropic Claude 4
- **Fallback:** OpenRouter (multiple models)
- **Optional:** OpenAI GPT-4.1

#### DevOps
- **CI/CD:** GitHub Actions
- **Containers:** Docker + Docker Compose
- **Hosting:** Vercel (Dashboard), Railway (Gateway)
- **Monitoring:** Sentry (optional)

---

## 🚀 Quick Start

### Prerequisites

- Node.js 24 and npm (the locked dependencies no longer support Node.js 18)
- Supabase account ([free tier](https://supabase.com))
- Anthropic API key ([get one](https://console.anthropic.com))
- Polar.sh account ([optional](https://polar.sh))

### Installation

```bash
# Clone the repository
git clone https://github.com/mangeshraut712/Gravity-SaaS-Agent.git
cd Gravity-SaaS-Agent

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials (see detailed guide below)
```

### Environment Setup

For local npm development, create environment files in the workspaces:

- `apps/dashboard/.env.local`: Supabase URL and keys, app URL, and optional Polar settings. Keep the service-role and webhook secrets server-side; never add a `NEXT_PUBLIC_` prefix to them.
- `apps/gateway/.env`: provider settings such as `ANTHROPIC_API_KEY`, and optional `REDIS_URL`. Add shared settings to this file only if the gateway needs them.

The root [`.env.example`](.env.example) is a reference. The default npm
workspace commands run from the individual app directories, so the app
loaders do not automatically read a lone root `.env` file. This combined
example shows the settings; place them in the appropriate workspace file:

```bash
# Database (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# AI Provider (Required)
ANTHROPIC_API_KEY=sk-ant-xxxxx

# Security (Required)
JWT_SECRET=generate-a-strong-random-secret-min-32-chars

# Billing (Optional - for subscription features)
POLAR_PRO_PRODUCT_ID=prod_xxxxx
POLAR_BUSINESS_PRODUCT_ID=prod_xxxxx
# Required when the Polar webhook endpoint is enabled. Set only in the
# dashboard's server-side environment; never expose it to the browser.
POLAR_WEBHOOK_SECRET=whsec_xxxxx
# Browser checkout configuration (non-secret; match the product IDs above)
NEXT_PUBLIC_POLAR_PRO_PRODUCT_ID=prod_xxxxx
NEXT_PUBLIC_POLAR_BUSINESS_PRODUCT_ID=prod_xxxxx

# Application URL
APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Caching (Optional - falls back to in-memory if not set)
REDIS_URL=redis://localhost:6379
```

> 📝 **See [`.env.example`](.env.example) for all available options (100+ environment variables)**

### Database Setup

1. **Create Supabase Project**
   - Go to [Supabase Dashboard](https://app.supabase.com)
   - Create new project
   - Copy the Supabase URL and keys to `apps/dashboard/.env.local`

2. **Run Database Schema**
   ```bash
   # Copy the SQL from supabase/schema.sql
   # Paste and run in Supabase SQL Editor
   ```

### Start Development

```bash
# Start both dashboard and gateway
npm run dev

# Or start individually
npm run dev:dashboard  # Dashboard on http://localhost:3000
npm run dev:gateway    # Gateway on http://localhost:3003
```

**That's it!** 🎉 No Docker required for development.

### Access the Application

- **Dashboard:** http://localhost:3000
- **Gateway API:** http://localhost:3003
- **Health Check:** http://localhost:3003/health

---

## 📁 Project Structure

```
Gravity-SaaS-Agent/
├── apps/
│   ├── dashboard/              # Next.js frontend application
│   │   ├── src/
│   │   │   ├── app/           # App Router pages & API routes
│   │   │   │   ├── (auth)/   # Auth pages (login, signup)
│   │   │   │   ├── agents/   # Agent management
│   │   │   │   ├── analytics/ # Analytics dashboard
│   │   │   │   ├── billing/  # Subscription management
│   │   │   │   └── api/      # API routes
│   │   │   ├── components/   # React components
│   │   │   │   └── ui/       # Reusable UI components
│   │   │   ├── lib/          # Utilities & clients
│   │   │   ├── hooks/        # Custom React hooks
│   │   │   └── styles/       # Global styles
│   │   └── public/           # Static assets
│   │
│   └── gateway/               # Express backend server
│       ├── src/
│       │   ├── services/     # Business logic
│       │   ├── middleware/   # Express middleware
│       │   ├── adapters/     # Channel adapters
│       │   └── routes/       # API routes
│       └── Dockerfile
│
├── packages/                  # Shared packages
│   ├── types/                # TypeScript definitions
│   ├── db/                   # Database utilities
│   ├── memory/               # Memory management
│   └── mcp-client/           # MCP client
│
├── supabase/
│   └── schema.sql            # Database schema & RLS policies
│
├── docs/                     # Documentation
│   ├── screenshots/         # Product screenshots (README / portfolio)
│   ├── DEPLOYMENT.md         # Deployment guides
│   └── IMPROVEMENTS.md       # Recent improvements
│
├── .github/
│   ├── workflows/           # GitHub Actions
│   └── ISSUE_TEMPLATE/      # Issue templates
│
├── docker-compose.yml        # Multi-container orchestration
├── CONTRIBUTING.md          # Contributor guidelines
├── SECURITY.md              # Security policy
└── LICENSE                  # MIT License
```

---

## 📊 Subscription Plans

| Feature | Free | Pro | Business |
|---------|------|-----|----------|
| **Price** | $0/mo | $49/mo | $199/mo |
| **Agents** | 1 | 5 | 10,000 |
| **Messages/Month** | 100 | 5,000 | 1,000,000 |
| **Channels** | Web Only | All Channels | All Channels |
| **Branding** | "Powered by Gravity" | White-label | White-label |
| **API Access** | ❌ | ✅ | ✅ |
| **Custom Domain** | ❌ | ✅ | ✅ |
| **Priority Support** | ❌ | ✅ | ✅ Dedicated |
| **SLA** | ❌ | ❌ | 99.9% |
| **Custom Integrations** | ❌ | ❌ | ✅ |

---

## 🛠️ Available Scripts

### Development
```bash
npm run dev              # Start both dashboard & gateway with colored output
npm run dev:dashboard    # Start only dashboard (localhost:3000)
npm run dev:gateway      # Start only gateway (localhost:3003)
```

### Building
```bash
npm run build            # Build all workspaces
npm run build:dashboard  # Build dashboard only
npm run build:gateway    # Build gateway only
```

### Testing
```bash
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report
npm run test:ci          # Run tests in CI mode
```

### Code Quality
```bash
npm run lint             # Lint all workspaces
npm run lint:fix         # Auto-fix linting issues
npm run typecheck        # TypeScript type checking
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
npm run validate         # Run typecheck + lint + test
```

### Maintenance
```bash
npm run clean            # Remove all build artifacts & node_modules
npm run clean:cache      # Clear Next.js and build caches
```

### Docker
```bash
npm run docker:build     # Build Docker images
npm run docker:up        # Start containers
npm run docker:down      # Stop containers
npm run docker:logs      # View logs
npm run docker:restart   # Restart services
```

---

## 🌐 API Endpoints

### Dashboard API (Next.js)

#### Chat
```bash
POST /api/chat/:agentId
Content-Type: application/json

{
  "message": "Hello, how can I help?",
  "conversationId": "optional-conversation-id"
}
```

#### Webhooks
```bash
POST /api/webhooks/polar      # Polar.sh billing events
```

### Gateway API (Express)

```bash
# Health & Monitoring
GET  /health                   # Health check
GET  /stats                    # System statistics

# Skills
GET  /api/skills               # List available skills
POST /api/skills/:id/execute   # Execute a skill

# Channels
GET  /api/channels             # Channel status
POST /api/channels/:type/send  # Send message via channel

# Chat
POST /api/chat                 # Chat with AI (OpenRouter)
```

---

## 🚢 Deployment

### Quick Deploy

#### Vercel (Dashboard) - Recommended
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/mangeshraut712/Gravity-SaaS-Agent)

#### Railway (Gateway) - Recommended
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

### Other Options

- **Docker:** See [Docker Deployment](#docker-deployment)
- **AWS:** See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#deploy-to-aws)
- **Self-Hosted:** See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

### Docker Deployment

```bash
# Local/staging application stack with Docker Compose
docker compose up -d

# Services:
# - Dashboard: http://localhost:3000
# - Gateway: http://localhost:3001 (docker-compose sets PORT=3001)
# - Redis: localhost:6379 (optional)
#
# Local `npm run dev` still serves the gateway on http://localhost:3003.
```

> The included Compose file requires a Supabase environment; it does not
> bootstrap Supabase Auth from its plain PostgreSQL service. See the
> [deployment guide](docs/DEPLOYMENT.md#database-setup) before staging.

> 📖 **Full deployment guide:** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [**CONTRIBUTING.md**](CONTRIBUTING.md) | How to contribute to the project |
| [**DEPLOYMENT.md**](docs/DEPLOYMENT.md) | Comprehensive deployment guide |
| [**SECURITY.md**](SECURITY.md) | Security policy & vulnerability reporting |
| [**IMPROVEMENTS.md**](docs/IMPROVEMENTS.md) | Recent improvements & changelog |
| [**.env.example**](.env.example) | All environment variables explained |

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode for development
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run specific workspace tests
npm test -w @gravity/gateway
npm test -w @gravity/dashboard
```

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Quick Contribution Guide

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Run validation**
   ```bash
   npm run validate
   ```
5. **Commit with conventional commits**
   ```bash
   git commit -m "feat: add amazing feature"
   ```
6. **Push and create PR**
   ```bash
   git push origin feature/amazing-feature
   ```

### Development Guidelines

- ✅ Write tests for new features
- ✅ Follow TypeScript best practices
- ✅ Use Prettier for formatting
- ✅ Follow conventional commits
- ✅ Update documentation
- ✅ Ensure CI passes

---

## 🔒 Security

Security is a top priority. Please see our [Security Policy](SECURITY.md) for:

- Reporting vulnerabilities
- Security best practices
- Response timelines
- Known security features

**Found a security issue?** Email: **security@gravity.ai**

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

Built with amazing open-source technologies:

- [Next.js](https://nextjs.org/) - React framework
- [Supabase](https://supabase.com/) - Backend as a Service
- [Anthropic](https://www.anthropic.com/) - Claude AI
- [Radix UI](https://www.radix-ui.com/) - UI components
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Polar.sh](https://polar.sh/) - Billing

---

## 📞 Support & Community

- **GitHub Issues:** [Report bugs or request features](https://github.com/mangeshraut712/Gravity-SaaS-Agent/issues)
- **Discussions:** [Ask questions & share ideas](https://github.com/mangeshraut712/Gravity-SaaS-Agent/discussions)
- **Email:** dev@gravity.ai
- **Twitter:** [@GravityAI](https://twitter.com/gravityai)

---

## 🗺️ Roadmap

The public [sample workspace](http://localhost:3000/demo) runs with `npm run dev:dashboard`. Choose a sample customer question, compare plan usage and reset the session. Replies are scripted. No signup, model key or checkout is needed.

Future work includes live voice support, enterprise SSO and comparative agent evaluations.

---

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=mangeshraut712/Gravity-SaaS-Agent&type=Date)](https://star-history.com/#mangeshraut712/Gravity-SaaS-Agent&Date)

---

## 📈 Status

![Build Status](https://github.com/mangeshraut712/Gravity-SaaS-Agent/actions/workflows/ci.yml/badge.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![Next.js](https://img.shields.io/badge/Next.js-16.4-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)

---

<div align="center">

**Built with ❤️ by the Gravity Team**

[⬆ Back to Top](#gravity--ai-agent-platform)

</div>

---

<!-- codex:project-diagram:start -->

## Project Diagram

```mermaid
flowchart LR
    A["Browser"] --> B["Frontend"]
    B --> C["Backend / API"]
    C --> D["Data / Services"]
    B -. feedback .-> A
```

_Main application path from user interface through backend services._

<!-- codex:project-diagram:end -->
