# Projects API — Practical Work 7

NestJS + Prisma 7 + PostgreSQL. The project list supports pagination, filtering, deterministic sorting and metadata. Creating a project and its OWNER membership is atomic.

## Run locally
1. Copy `.env.example` to `.env`.
2. Run `docker compose up -d`.
3. Run `npm install`.
4. Run `npm run prisma:generate`.
5. Run `npm run prisma:migrate`.
6. Run `npm run prisma:seed`.
7. Run `npm run start:dev`.

## GET /api/projects
Query parameters: `page` (default 1, integer >= 1), `size` (default 10, 1–100), `status` (ACTIVE/COMPLETED/ARCHIVED), `assigneeId` (UUID), `sort` (createdAt/updatedAt/name), `order` (asc/desc). Defaults: createdAt desc. Every sort adds id in the same direction for stable ordering. Both filters are combined with AND. assigneeId means a ProjectMembership with role ASSIGNEE.

Example: `GET /api/projects?page=1&size=5&status=ACTIVE&sort=name&order=asc`.

Response: `{ data: [], meta: { page, size, total, totalPages, hasNextPage, hasPreviousPage } }`. A page beyond the end returns 200 with an empty data array.

## POST /api/projects
Body: `{ "name": "Demo", "description": "Example", "ownerId": "<existing-user-uuid>" }`. The owner must exist. Project and OWNER membership are inserted in one Prisma interactive transaction; if membership creation fails, the project insert rolls back.

## Add a project member

`POST /api/projects/:id/members` with `{ "userId": "<uuid>", "role": "ASSIGNEE" }` adds a member. Allowed roles: OWNER, ASSIGNEE, MEMBER. Repeating the same project/user pair returns HTTP 409 with `MEMBERSHIP_ALREADY_EXISTS`.

## Constraints and errors
`ProjectMembership @@unique([projectId, userId])` prevents duplicate memberships. Prisma P2002 maps to HTTP 409. Invalid query values and UUIDs return HTTP 400.

## Integration tests

Set `DATABASE_URL` to a dedicated test PostgreSQL database, apply migrations, then run `npm run test:integration`. The tests use a real Prisma client and PostgreSQL constraints; they are not mocks.

## Integration verification
Use a separate PostgreSQL test database and run the API against it. Verify query validation, filter intersections, stable order, OWNER membership, duplicate membership 409, and rollback by attempting membership creation with a deliberately invalid user FK inside a transaction, then querying Project by its test name/id to confirm it does not exist. Unit mocks alone do not prove PostgreSQL constraints or rollback.