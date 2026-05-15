AutomateAi — Data Model (Firestore-focused)

Design goals
- Tenant-scoped: All primary collections include `organizationId`.
- Schemas are denormalized for read performance; use subcollections for high-volume items.

Top-level collections (examples)
- `organizations` {
  - id: string
  - name: string
  - settings: object
  - billingPlanId: string
  - createdAt, updatedAt
}

- `users` {
  - id: string (uid)
  - organizationId: string
  - email, displayName
  - roles: ["admin","user","viewer"]
  - createdAt, lastLogin
}

- `integrations` {
  - id
  - organizationId
  - provider: string (e.g., "google-maps", "facebook")
  - status: active|paused|error
  - credentialsRef: secretId (do NOT store raw tokens here)
  - config: object
  - syncMeta: {lastSyncAt, cursor}
}

- `leads` (subcollections per project or top-level) {
  - id
  - organizationId
  - source: string
  - name, email, phone, address
  - metadata: object (scored, tags)
  - createdAt, importedAt
}

- `campaigns` {
  - id
  - organizationId
  - name, type
  - templateId
  - status
}

- `tasks` / `jobs` {
  - id
  - organizationId
  - type (scrape, send-email, enrich)
  - payload: object
  - status: queued|running|failed|completed
  - attempts, lastError
}

- `billing` / `invoices` {
  - id, organizationId
  - amount, currency
  - providerReference
  - status
}

- `audit_logs` (append-only)
  - actorId, organizationId, action, resource, timestamp, details

Indexes & queries
- Index by `organizationId` plus commonly queried fields: `status`, `provider`, `createdAt`.

Security rules (notes)
- Enforce `request.auth != null` and `request.auth.token.organizationId == resource.data.organizationId` for writes.
- Limit reads by role using custom claims.

Secrets & credentials
- Store OAuth tokens and API keys in Secret Manager (or Firestore-encrypted collection with KMS).
- `integrations.credentialsRef` points to secret resource, not the raw token.
