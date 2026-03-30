import * as dotenv from 'dotenv';
import * as crypto from 'crypto';
import {
  PrismaClient,
  UserRole,
  TransactionType,
  CryptoNetwork,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

dotenv.config();

const prisma = new PrismaClient();

const ALGO = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

function getAmountKey(): Buffer {
  const raw = process.env.AMOUNT_ENCRYPTION_KEY;
  if (!raw || raw.length < 8) {
    throw new Error(
      'AMOUNT_ENCRYPTION_KEY must be set in .env for seed (same as backend).',
    );
  }
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, 'hex');
  }
  return crypto.createHash('sha256').update(raw).digest();
}

function encryptDecimal(plain: string): string {
  const key = getAmountKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString('base64');
}

/** 0 = pending, 1 = approved, -1 = rejected */
const REQUEST_PENDING = 0;
const REQUEST_APPROVED = 1;
const REQUEST_REJECTED = -1;

const REQUEST_TEMPLATES: string[] = [
  'Need approval for the upcoming project timeline. Please review the milestones and confirm if the delivery date works for your team.',
  'Requesting access to the shared documentation folder for the Q2 audit. I need read-only access by end of week if possible.',
  'Could you approve the budget adjustment for the marketing campaign? The revised figures are attached in the internal wiki.',
  'I would like to schedule a short review meeting next Tuesday afternoon to align on the integration requirements.',
  'Please review my request to work remotely on Fridays for the next month due to family commitments.',
  'Asking for sign-off on the new vendor contract before we proceed with the purchase order.',
  'Need your confirmation that the security checklist has been completed for the staging environment deployment.',
  'Requesting permission to use the premium analytics tool for the pilot; trial ends soon and we need a decision.',
  'Can someone from admin validate the user list export I generated? I want to ensure PII fields are redacted correctly.',
  'Following up: pending approval for overtime during the release window this weekend. Please confirm by Thursday.',
  'I need approval to invite two external consultants to the Slack workspace for a two-week engagement.',
  'Please review and approve the updated data retention policy draft before legal sends it company-wide.',
  'Requesting a hardware upgrade for my workstation; current machine is below spec for the new build pipeline.',
  'Could you approve my travel pre-authorization for the client visit in Osaka next month?',
  'Seeking sign-off on the design mockups for the dashboard refresh before engineering starts implementation.',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function randomPastDate(maxDaysAgo: number): Date {
  const ms = Math.random() * maxDaysAgo * 24 * 60 * 60 * 1000;
  return new Date(Date.now() - ms);
}

async function seedPersonalRequests() {
  const users = await prisma.user.findMany({
    where: { role: UserRole.USER },
    select: { id: true, username: true },
  });
  if (users.length === 0) {
    console.log('No USER accounts found; skipping requests seed.');
    return;
  }

  const existing = await prisma.personalRequest.count();
  const fresh =
    process.env.SEED_FRESH_REQUESTS === '1' ||
    process.argv.includes('--fresh-requests');
  if (existing > 0 && !fresh) {
    console.log(
      `requests table already has ${existing} row(s); skip demo requests (set SEED_FRESH_REQUESTS=1 or pass --fresh-requests to replace).`,
    );
    return;
  }
  if (fresh && existing > 0) {
    await prisma.personalRequest.deleteMany({});
    console.log(`Cleared ${existing} existing request row(s) before re-seed.`);
  }

  const count = 20;
  const data: {
    userId: number;
    content: string;
    status: number;
    isUserViewed: boolean;
    isAdminViewed: boolean;
    createdAt: Date;
  }[] = [];

  for (let i = 0; i < count; i++) {
    const user = pick(users);
    let base = pick(REQUEST_TEMPLATES);
    if (base.length < 80) {
      base += ` Ref: REQ-${Date.now().toString(36)}-${i}.`;
    }
    const statusRoll = Math.random();
    const status =
      statusRoll < 0.45
        ? REQUEST_PENDING
        : statusRoll < 0.75
          ? REQUEST_APPROVED
          : REQUEST_REJECTED;

    const isPending = status === REQUEST_PENDING;
    const isApproved = status === REQUEST_APPROVED;

    data.push({
      userId: user.id,
      content: base.slice(0, 500),
      status,
      isUserViewed: isPending
        ? Math.random() > 0.3
        : isApproved
          ? Math.random() > 0.5
          : Math.random() > 0.4,
      isAdminViewed: isPending
        ? Math.random() > 0.35
        : Math.random() > 0.45,
      createdAt: randomPastDate(21),
    });
  }

  await prisma.personalRequest.createMany({ data });
  console.log(`Seeded ${count} rows into requests table.`);
}

const SAMPLE_ADDRESSES: Record<CryptoNetwork, string> = {
  ERC20: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  BEP20: '0x8894Bf0f416Fa5993Fc6A1205Ff70F23843C876d',
  TRC20: 'TXYZopYRdj2D9XRtbG411X45Pvgk54842H',
};

const TX_DESCRIPTIONS = [
  'Quarterly bonus payout',
  'Client invoice settlement',
  'Refund for overcharge',
  'Treasury rebalance',
  'Vendor payment batch',
  'Staking rewards withdrawal',
  'Cross-chain bridge settlement',
];

async function seedTransactionRequestsAndLedger() {
  const users = await prisma.user.findMany({
    where: { role: UserRole.USER },
    select: { id: true },
  });
  if (users.length === 0) {
    console.log('No USER accounts; skipping transaction_requests seed.');
    return;
  }

  const fresh =
    process.env.SEED_FRESH_TRANSACTIONS === '1' ||
    process.argv.includes('--fresh-transactions');
  const targetTransactionRequests = parseInt(
    process.env.SEED_TARGET_TRANSACTION_REQUESTS ?? '320',
    10,
  );
  const targetTransactions = parseInt(
    process.env.SEED_TARGET_TRANSACTIONS ?? '320',
    10,
  );

  let existingReq = await prisma.transactionRequest.count();
  let existingLedger = await prisma.ledgerTransaction.count();

  if (fresh && (existingReq > 0 || existingLedger > 0)) {
    await prisma.transactionRequest.deleteMany({});
    console.log(
      `Cleared ${existingReq} transaction_request row(s) (and linked transactions).`,
    );
    existingReq = 0;
    existingLedger = 0;
  }

  const requiredRequests = targetTransactionRequests - existingReq;
  const requiredLedger = targetTransactions - existingLedger;
  const toInsert = Math.max(0, Math.max(requiredRequests, requiredLedger));

  if (toInsert === 0) {
    console.log(
      `transaction_requests has ${existingReq} row(s) and transactions has ${existingLedger} row(s); nothing to seed (targets: requests=${targetTransactionRequests}, transactions=${targetTransactions}).`,
    );
    return;
  }
  let ledgerRows = 0;

  for (let i = 0; i < toInsert; i++) {
    const user = pick(users);
    const type =
      Math.random() < 0.55 ? TransactionType.DEPOSIT : TransactionType.WITHDRAW;
    const method = pick([
      CryptoNetwork.ERC20,
      CryptoNetwork.BEP20,
      CryptoNetwork.TRC20,
    ]);
    const amountPlain = (Math.random() * 4500 + 50).toFixed(2);
    const amountEncrypted = encryptDecimal(amountPlain);
    const address = SAMPLE_ADDRESSES[method];
    const description =
      Math.random() > 0.25 ? pick(TX_DESCRIPTIONS) : null;

    const createdAt = randomPastDate(30);
    const status = REQUEST_APPROVED;

    const baseData = {
      userId: user.id,
      type,
      amountEncrypted,
      method,
      address,
      description,
      status,
      isUserViewed: Math.random() > 0.45,
      isAdminViewed: Math.random() > 0.4,
      createdAt,
    };

    await prisma.$transaction(async (tx) => {
      const req = await tx.transactionRequest.create({
        data: baseData,
      });
      const approvedAt = new Date(
        createdAt.getTime() + Math.random() * 3 * 24 * 60 * 60 * 1000,
      );
      await tx.ledgerTransaction.create({
        data: {
          userId: req.userId,
          requestId: req.id,
          type: req.type,
          amountEncrypted: req.amountEncrypted,
          method: req.method,
          address: req.address,
          description: req.description,
          approvedAt,
          createdAt: approvedAt,
        },
      });
    });
    ledgerRows += 1;
  }

  console.log(
    `Seeded ${toInsert} transaction_requests and ${ledgerRows} linked transactions (approved). Targets were requests=${targetTransactionRequests}, transactions=${targetTransactions}.`,
  );
}

async function seed() {
  const password = await bcrypt.hash('123456', 10);
  const users: {
    username: string;
    ipAddress: string;
    role: UserRole;
    fullname?: string | null;
  }[] = [
    { username: 'manager', ipAddress: '127.0.0.1', role: UserRole.ADMIN, fullname: 'Manager' },
    { username: 'kjy', ipAddress: '172.20.1.22', role: UserRole.USER },
    { username: 'sjm', ipAddress: '172.20.1.19', role: UserRole.USER },
    { username: 'kdh', ipAddress: '172.20.1.16', role: UserRole.USER },
    { username: 'cjk', ipAddress: '172.20.1.17', role: UserRole.USER },
    { username: 'khs', ipAddress: '172.20.1.21', role: UserRole.USER },
    { username: 'sjw', ipAddress: '172.20.1.39', role: UserRole.USER },
    { username: 'rhg', ipAddress: '172.20.1.36', role: UserRole.USER },
    { username: 'rh', ipAddress: '172.20.1.33', role: UserRole.USER },
    { username: 'jwd', ipAddress: '172.20.1.20', role: UserRole.USER },
    { username: 'cd', ipAddress: '172.20.1.18', role: UserRole.USER },
    { username: 'ehm', ipAddress: '172.20.1.37', role: UserRole.USER },
    { username: 'rwi', ipAddress: '172.20.1.38', role: UserRole.USER },
    { username: 'kgj', ipAddress: '172.20.1.35', role: UserRole.USER },
    { username: 'cch', ipAddress: '172.20.1.34', role: UserRole.USER },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { username: u.username },
      create: {
        username: u.username,
        password,
        ipAddress: u.ipAddress,
        role: u.role,
        fullname: u.fullname ?? null,
      },
      update: {
        password,
        ipAddress: u.ipAddress,
        role: u.role,
        fullname: u.fullname ?? null,
      },
    });
  }

  await seedPersonalRequests();
  await seedTransactionRequestsAndLedger();

  console.log('Seeding completed!');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
