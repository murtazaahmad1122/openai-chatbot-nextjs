# OpenAI Chatbot Platform

A portfolio-grade, multi-user AI chat application built with Next.js, Node.js,
MongoDB, and the OpenAI Responses API.

The project demonstrates production-minded backend organization, secure
authentication, role-based authorization, persistent conversation history, and
real-time response streaming.

## Highlights

- Token-by-token OpenAI response streaming
- Persistent MongoDB conversation history
- User registration and credential login
- bcrypt password hashing
- Signed JWT sessions stored in HTTP-only cookies
- User and administrator roles
- Server-enforced chat ownership
- Protected user and admin routes
- Markdown rendering for assistant responses
- Responsive, full-screen ChatGPT-inspired interface
- Auto-growing message composer
- Conversation navigation and jump-to-latest behavior
- Layered backend architecture

## Technology stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Next.js 16 App Router |
| Backend | Node.js, Next.js Route Handlers |
| AI | OpenAI JavaScript SDK, Responses API |
| Database | MongoDB native driver |
| Authentication | bcryptjs, JOSE JWT, HTTP-only cookies |
| Validation | Zod |
| Rendering | react-markdown, CSS Modules |
| Containers | Docker, Docker Compose |
| Testing | Cypress E2E, GitHub Actions |

## Architecture

The HTTP layer remains intentionally thin:

```text
Client component
      |
      v
Next.js Route Handler
      |
      v
Service layer
      |
      v
Repository layer
      |
      v
MongoDB / OpenAI
```

Responsibilities are separated as follows:

```text
src/
|-- app/             Pages, layouts, and HTTP Route Handlers
|   |-- login/       Public authentication page
|   |-- chat/        Authenticated chat page
|   |-- admin/       Administrator dashboard
|   |-- settings/    Profile, settings, and help
|   `-- api/         Auth, chat, history, and admin endpoints
|-- components/      Client-side UI components
|-- models/          Document factories and safe serializers
|-- repositories/    MongoDB queries
|-- services/        Business and integration logic
|-- validations/     Zod request schemas
`-- lib/             Database, sessions, and API infrastructure
```

In the Next.js App Router, `route.js` files provide the controller boundary.
They handle HTTP concerns and delegate application behavior to services.

## Security design

- OpenAI and MongoDB credentials remain server-side.
- `.env.local` is excluded from Git.
- Passwords are hashed with bcrypt before storage.
- Session JWTs are signed using a private server secret.
- Session cookies are HTTP-only, same-site, and secure in production.
- Every chat read and write includes the authenticated user ID.
- Admin APIs verify the `admin` role on the server.
- User records are serialized without exposing password hashes.
- API payloads are validated before use.

> This portfolio project provides a strong security baseline. A public
> production service should additionally implement rate limiting, email
> verification, password recovery, audit logging, monitoring, and abuse
> controls.

## Local setup

### 1. Clone and install

```bash
git clone https://github.com/murtazaahmad1122/openai-chatbot-nextjs.git
cd openai-chatbot-nextjs
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`, then provide your private values:

```bash
copy .env.example .env.local
```

On macOS or Linux:

```bash
cp .env.example .env.local
```

Required variables:

```env
OPENAI_API_KEY=your_openai_api_key
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=openai_chat
SESSION_SECRET=replace_with_a_random_secret_of_at_least_32_characters

ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_strong_password_of_12_or_more_characters
```

Never commit `.env.local` and never prefix private values with `NEXT_PUBLIC_`.

### 3. Create the administrator

```bash
npm run create-admin
```

The script safely hashes the configured password and creates or updates the
administrator in MongoDB.

### 4. Start development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Application routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Redirect based on authentication |
| `/login` | Public | Login and registration |
| `/chat` | Authenticated | AI conversations and history |
| `/settings` | Authenticated | Profile, settings, and help |
| `/admin` | Admin | User and conversation statistics |

## Useful commands

```bash
npm run dev
npm run lint
npm run build
npm run start
npm run create-admin
npm run test:e2e
npm run cypress:open
```

## Docker

The application uses a multi-stage Docker build. Only the optimized Next.js
standalone server and required runtime files are copied into the final,
non-root container.

Start the application and MongoDB:

```bash
docker compose up --build
```

The services include:

- `app`: production Next.js standalone server
- `mongodb`: persistent MongoDB 8 database
- health checks for both the application and database
- a named MongoDB volume

Stop the environment:

```bash
docker compose down
```

Remove the development database volume as well:

```bash
docker compose down -v
```

## Cypress testing

Cypress covers protected-route behavior, authentication UI states, API access
control, and mobile responsiveness.

Run Cypress headlessly with an isolated Next.js server on port `3100`:

```bash
npm run test:e2e
```

Open the interactive Cypress application:

```bash
npm run dev:test
npm run cypress:open
```

The tests can also run inside Docker:

```bash
docker compose --profile test run --rm cypress
```

GitHub Actions runs lint, the production build, and Cypress tests for pushes to
`main` and for pull requests.

## Data model overview

Users store identity, password hash, role, and timestamps. Chats store their
owner ID, title, ordered message history, and timestamps. Assistant responses
are streamed to the browser and persisted after generation completes.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for planned engineering work, including automated
tests, rate limiting, account recovery, advanced AI tools, observability, and
deployment improvements.

## Author

**Murtaza Ahmad**

- GitHub: [@murtazaahmad1122](https://github.com/murtazaahmad1122)

## License

This project is available under the [MIT License](LICENSE).
