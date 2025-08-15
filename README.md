# FinSim – Backend (NestJS + Prisma)

> Servizio **REST API** per la **simulazione di investimenti**, sviluppato in **TypeScript** con **NestJS** in stile **Object-Oriented** (Controller/Service, Dependency Injection).  
> Persistenza su **PostgreSQL** via **Prisma**, **autenticazione JWT**, documentazione **Swagger** e avvio in **Docker** con hot-reload.

---

## Sommario
- Stack & requisiti  
- Struttura del progetto  
- Variabili d’ambiente  
- Avvio in sviluppo con Docker  
- Avvio locale senza Docker  
- Database & Prisma  
- Autenticazione  
- Documentazione API (Swagger)  
- Endpoint principali  
- Logica di simulazione (OOP)  
- Script disponibili  
- Troubleshooting

---

## Stack & requisiti

- **Runtime**: Node 18+
- **Linguaggio**: TypeScript
- **Framework**: NestJS (DI, Moduli, Controller/Service)
- **Auth**: JWT (stateless)
- **DB**: PostgreSQL 16
- **ORM**: Prisma 6
- **Dev tools**: pnpm 10, Docker & docker-compose, ESLint/Prettier
- **Docs**: Swagger (OpenAPI, `/api`)

> In `package.json` è impostato `packageManager` per l’uso con **Corepack**.

---

## Struttura del progetto

```
backend/
├─ docker/
│  └─ entrypoint.sh
├─ prisma/
│  ├─ migrations/                # generato dopo le migrate
│  ├─ schema.prisma
│  └─ seed.ts
├─ src/
│  ├─ auth/
│  │  ├─ dto/{login.dto.ts, register.dto.ts}
│  │  ├─ auth.controller.ts
│  │  ├─ auth.module.ts
│  │  ├─ auth.service.ts
│  │  ├─ jwt-auth.guard.ts
│  │  └─ jwt.strategy.ts
│  ├─ common/
│  │  ├─ decorators/current-user.decorator.ts
│  │  └─ types/jwt-user.interface.ts
│  ├─ prisma/prisma.service.ts
│  ├─ simulation/
│  │  ├─ dto/create-simulation.dto.ts
│  │  ├─ simulation.controller.ts
│  │  ├─ simulation.module.ts
│  │  └─ simulation.service.ts
│  ├─ users/
│  │  ├─ dto/update-user.dto.ts
│  │  ├─ users.controller.ts
│  │  ├─ users.module.ts
│  │  └─ users.service.ts
│  ├─ app.module.ts
│  └─ main.ts
├─ Dockerfile
├─ docker-compose.yml
├─ .env
└─ ...
```

---

## Variabili d’ambiente

File `.env` (sviluppo):

```ini
PORT=3000
JWT_SECRET=topSecretKey
# Avvio locale senza Docker:
DATABASE_URL="postgresql://dev:dev@localhost:5432/invest"
```

> In Docker Compose l’API usa `DATABASE_URL=postgres://dev:dev@db:5432/invest`.

---

## Avvio in sviluppo con Docker

Prerequisiti: **Docker** installato e in esecuzione.

```bash
# dalla cartella backend/
docker compose up --build api-dev
```

Pipeline di startup (comando del servizio `api-dev`):

1. `pnpm exec prisma generate`  
2. `pnpm exec prisma db push` (sync schema in dev)  
3. `pnpm exec prisma db seed` (utente demo + dati esempio)  
4. `pnpm run dev` (NestJS watch)

- API: http://localhost:3000  
- Swagger: http://localhost:3000/api  
- Postgres: `localhost:5432` (user: `dev`, pass: `dev`, db: `invest`)

Credenziali **demo** (seed):
```
email: demo@demo.io
password: demo123
```

---

## Avvio locale senza Docker

1. Avvia PostgreSQL localmente e imposta `DATABASE_URL` nel `.env`.
2. Installa e prepara il DB:
   ```bash
   pnpm install
   pnpm exec prisma generate
   pnpm exec prisma db push
   pnpm exec prisma db seed
   ```
3. Avvia il server:
   ```bash
   pnpm run start:dev
   ```

---

## Database & Prisma

**Schema (estratto)** – `prisma/schema.prisma`

```prisma
model User {
  id            String       @id @default(uuid())
  email         String       @unique
  name          String
  passwordHash  String
  simulations   Simulation[]
}

model Simulation {
  id                 String         @id @default(uuid())
  userId             String
  user               User           @relation(fields: [userId], references: [id])
  title              String         @default("Untitled")
  initialAmount      Float
  durationYears      Int
  investmentType     String
  riskProfile        String
  expectedReturnRate Float
  finalAmount        Float
  createdAt          DateTime       @default(now())
  yearlyBreakdown    YearlyResult[]
  @@unique([id, userId])
}

model YearlyResult {
  id           String      @id @default(uuid())
  simulationId String
  simulation   Simulation  @relation(onDelete: Cascade, fields: [simulationId], references: [id])
  year         Int
  value        Float
}
```

**Comandi utili**

```bash
# client Prisma
pnpm exec prisma generate
# allineamento schema (dev)
pnpm exec prisma db push
# migrazioni (consigliate per ambienti reali)
pnpm exec prisma migrate dev -n init
# seeding (utente demo e dati)
pnpm exec prisma db seed
# GUI
pnpm exec prisma studio
```

---

## Autenticazione

- **Registrazione/Login** con email + password; hashing con `bcryptjs`.
- **JWT** firmato con `JWT_SECRET`. I controller protetti usano `@UseGuards(JwtAuthGuard)` e lo schema Bearer è esposto in Swagger.
- Il decoratore `@CurrentUser()` fornisce l’oggetto tipizzato `JwtUser` all’interno dei controller.

---

## Documentazione API (Swagger)

- **Endpoint**: `GET /api`
- **Uso**:
  1. Clicca **Authorize**.
  2. Incolla **solo** il token JWT (senza prefisso `Bearer `).
  3. Esegui le chiamate protette direttamente da Swagger UI.

---

## Endpoint principali

### Auth
- `POST /auth/register` → registra e ritorna JWT  
  ```json
  { "email": "demo@demo.io", "name": "Demo", "password": "demo" }
  ```
- `POST /auth/login` → autentica e ritorna JWT  
  ```json
  { "email": "demo@demo.io", "password": "demo" }
  ```

### Users
- `GET /users/me` → profilo corrente  
- `PATCH /users/me` → aggiorna `name` o `password`  
- `DELETE /users/me` → elimina account

### Simulations (persistenti)
- `POST /simulations` → crea & calcola
  ```json
  {
    "title": "ETF bilanciato",
    "initialAmount": 10000,
    "durationYears": 10,
    "investmentType": "etf",
    "riskProfile": "medium"
  }
  ```
- `GET /simulations?page=1&limit=10&sortBy=createdAt&order=desc` → lista paginata/ordinabile  
- `GET /simulations/{id}` → dettaglio  
- `DELETE /simulations/{id}` → elimina

### Compare (anteprima **senza persistenza**)
- `POST /simulations/compare`  
  Body:
  ```json
  {
    "scenarios": [
      { "title": "Scenario 1", "initialAmount": 3000, "durationYears": 10, "investmentType": "etf", "riskProfile": "medium" },
      { "title": "Scenario 2", "initialAmount": 5000, "durationYears": 10, "investmentType": "stocks", "riskProfile": "high" }
    ]
  }
  ```
  Risposta: array con CAGR atteso, montante finale e breakdown annuale calcolati a runtime **senza scrivere su DB**.

---

## Logica di simulazione (OOP)

La logica è incapsulata nel **`SimulationService`**:
- **RatePolicy**: tasso atteso derivato da `investmentType` e `riskProfile`.
- **InvestmentCalculator**: calcolo composto e **yearly breakdown** `{ year, value }`.
- **Servizi** e **DTO** tipizzati per ogni operazione; il **PrismaService** è iniettato (DI) dove serve.
- Route **compare** riusa i componenti di calcolo senza strato di persistenza.

Questo approccio **object-oriented** favorisce testabilità e manutenibilità (SRP/DI).

---

## Script disponibili

```bash
pnpm run dev         # NestJS in watch mode
pnpm run build       # build TS → JS
pnpm run start:prod  # avvio produzione (JS build)

pnpm exec prisma generate
pnpm exec prisma db push
pnpm exec prisma migrate dev -n <name>
pnpm exec prisma db seed
```

---

## Troubleshooting

- **Connessione al DB fallita in Docker**  
  Controlla che il servizio `db` sia up (`docker compose ps`) e che l’API usi `postgres://dev:dev@db:5432/invest`.

- **Token non applicato in Swagger**  
  Assicurati di aver cliccato **Authorize** e di incollare **solo** il JWT. I controller protetti devono avere `@ApiBearerAuth('access-token')`.

- **Modifiche allo schema non riflesse**  
  Esegui `pnpm exec prisma generate` e, in dev, `pnpm exec prisma db push`. Per ambienti reali utilizza le **migrazioni** (`prisma migrate`).
