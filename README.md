# DDFV2 Issuer — Server

NestJS backend for the **DDFV2 Issuer** workflow engine. Powers the `issuer-client` operator console: orchestrates single and bulk issuance jobs, manages credentials/documents, anchors audit events to Hedera, and stores content on IPFS via Filebase.

---

## Tech Stack

- **Framework:** [NestJS](https://nestjs.com/) (TypeScript)
- **Database:** MongoDB (Mongoose)
- **Storage:** Filebase (IPFS-compatible S3)
- **Blockchain:** Hedera (HCS / HTS via @hashgraph/sdk)
- **Auth:** JWT, bcrypt
- **Messaging:** Firebase Admin SDK (FCM), SMTP (Nodemailer)
- **Cloud:** AWS SDK
- **Deployment:** Docker / docker-compose

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the sample env file and fill in your values:

```bash
cp sample.env .env
```

See [`sample.env`](./sample.env) for the full list of required variables (MongoDB, JWT, AWS, Firebase Admin, Hedera, Filebase, SMTP, endorsement RSA keys).

### 3. Run the server

```bash
# development (watch mode)
npm run start:dev

# standard dev
npm run start

# production
npm run start:prod
```

The API runs on the port defined by `PORT` (default `4000`).

---

## Tests

```bash
npm run test         # unit tests
npm run test:e2e     # e2e tests
npm run test:cov     # coverage
```

---

## Docker

```bash
# build & run
docker build -t issuer-server .
docker run -p 4000:4000 --env-file .env issuer-server

# or with compose
docker-compose up --build
```
