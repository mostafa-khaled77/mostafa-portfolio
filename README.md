# Mostafa Khaled — Portfolio

<div align="center">

**Full-Stack Developer | Node.js, MongoDB, React & Next.js**

[Portfolio](https://github.com/mostafa-khaled77) · [LinkedIn](https://www.linkedin.com/in/mostafa-khaliid) · [CV](https://drive.google.com/file/d/1f-5t37syz5jbhGVl5HWgUkYCeAsamcTw/view) · [Email](mailto:mostafakhalid.engineer@gmail.com)

</div>

A modern, responsive developer portfolio for Mostafa Khaled, built with Next.js 16 and React 19. It showcases full-stack projects, technical skills, training and experience, while including a secure admin dashboard and contact-message inbox.

## Highlights

- Dark, animated and responsive user interface
- Server-rendered portfolio content with a configurable MongoDB back end
- Built-in default content, so the public site works without a database
- Project showcase with dedicated detail pages
- Live public GitHub activity and language overview
- Editable hero, about, projects, skills and experience from `/admin`
- Contact form with validation, spam protection and a message inbox
- Optional email notifications through Resend
- Open Graph, Twitter card and JSON-LD metadata
- Security headers, rate limiting and signed, HTTP-only admin sessions

## Tech Stack

### Front end

- Next.js 16 — App Router
- React 19
- TypeScript
- Custom CSS
- Responsive and accessible UI components

### Back end

- Next.js Route Handlers
- MongoDB
- Mongoose
- JOSE for authenticated admin sessions
- Resend for optional email notifications

### Integrations and tooling

- GitHub REST API
- MongoDB Atlas or local MongoDB
- npm
- Vercel

## Main Features

### Portfolio

The public site presents:

- A personal introduction and call-to-action links
- About section, location and education
- Featured and selected projects
- Skill categories
- Experience and training timeline
- Public GitHub activity
- Contact form

### Content Administration

Authorized users can manage portfolio content at `/admin`.

The admin dashboard supports updating:

- Name, title and tagline
- About text and contact details
- Social and CV links
- Projects and project details
- Skills and skill categories
- Experience and education

### Contact and Inbox

The contact form is protected against common abuse and submission errors. Valid messages are stored in MongoDB and can be reviewed at `/admin/messages`.

## Project Structure

```text
src/
├── app/
│   ├── (site)/              # Public portfolio and project pages
│   ├── admin/               # Login, editor and message inbox
│   ├── api/                 # Content, authentication and contact APIs
│   ├── layout.tsx           # Global metadata and layout
│   └── ...
├── components/              # Portfolio UI and interactive components
├── lib/
│   ├── auth.ts              # Admin authentication helpers
│   ├── content.ts           # MongoDB and default-content access
│   ├── github.ts            # GitHub activity integration
│   ├── db.ts                # Database connection
│   └── default-content.ts   # Built-in portfolio content
└── assets/                  # Shared visual assets
scripts/
└── hash-password.mjs        # Generate an ADMIN_PASSWORD_HASH value
```

## Getting Started

### Requirements

- Node.js 20 or newer
- npm
- MongoDB Atlas or a local MongoDB server

### Installation

```bash
git clone https://github.com/mostafa-khaled77/Mostafa-Portfolio.git
cd Mostafa-Portfolio
npm install
```

Create the local environment file:

```bash
cp .env.example .env.local
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Copy `.env.example` and configure the values for your environment.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | For admin and contact features | MongoDB connection string |
| `ADMIN_PASSWORD` | No, if using `ADMIN_PASSWORD_HASH` | Plain-text password for local setup |
| `ADMIN_PASSWORD_HASH` | Recommended for production | Securely hashed admin password |
| `AUTH_SECRET` | Yes | Secret of at least 32 characters used to sign admin sessions |
| `RESEND_API_KEY` | No | API key for contact email notifications |
| `CONTACT_TO_EMAIL` | No | Destination email address |
| `CONTACT_FROM` | No | Verified sender name and address |
| `SITE_URL` | No | Public production URL, used for metadata and share links |
| `GITHUB_TOKEN` | No | Optional public-data API token for a higher GitHub rate limit |

Without `MONGODB_URI`, the public portfolio uses the built-in content. The admin dashboard and contact form require a database connection.

### Generate a secure admin password

```bash
node scripts/hash-password.mjs
```

Add the generated `ADMIN_PASSWORD_HASH` value to `.env.local` and leave `ADMIN_PASSWORD` unset.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production server |
| `npm run typecheck` | Check TypeScript types |

## Deployment

The project is optimized for deployment on Vercel.

1. Import the repository into Vercel.
2. Add the required environment variables.
3. Set `SITE_URL` to the final production domain.
4. Deploy.

For a custom domain, configure the domain in Vercel and update `SITE_URL` accordingly.

Public pages use incremental revalidation. Portfolio edits made in `/admin` trigger an on-demand refresh of the public content.

## Security

- HTTP-only, same-site, signed admin session cookies
- Optional password hashing using `scrypt`
- Server-side input validation and sanitization
- Rate-limited login and contact endpoints
- Honeypot field and origin checks for the contact form
- Security headers including CSP, HSTS and frame protection
- Password and authentication data are never exposed to public pages

## Selected Projects

- **Hotel Management System** — Hotel rooms, guests, staff and booking APIs built with Node.js, Express, MongoDB and JWT.
- **Book Store API** — REST API with authentication, role-based access, validation, uploads and password recovery.
- **FreshCart** — Next.js App Router storefront with ISR, cart, wishlist and server actions.
- **Masrofy** — Team-built personal finance dashboard with charts and external currency APIs.

## About

Mostafa Khaled is a Computer Science student and full-stack developer based in Cairo, Egypt. He builds REST APIs and back-end systems with Node.js and MongoDB, and creates responsive interfaces with React and Next.js.

Open to full-stack development, back-end and junior software engineering opportunities.

## License

This project is available for portfolio and educational use.
