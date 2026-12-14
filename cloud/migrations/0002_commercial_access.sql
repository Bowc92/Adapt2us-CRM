CREATE TABLE subscriptions (
 tenant_id TEXT PRIMARY KEY REFERENCES tenants(id),
 status TEXT NOT NULL CHECK(status IN ('unpaid','active','past_due','canceled')),
 paid_through INTEGER NOT NULL DEFAULT 0,
 provider_ref TEXT UNIQUE
);
CREATE TABLE internal_grants (
 tenant_id TEXT NOT NULL, identity_email TEXT NOT NULL,
 internal_role TEXT NOT NULL CHECK(internal_role IN ('founder','developer','engineer')),
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
 PRIMARY KEY(tenant_id,identity_email),
 FOREIGN KEY(tenant_id,identity_email) REFERENCES memberships(tenant_id,identity_email)
);
CREATE TABLE registrations (
 identity_email TEXT PRIMARY KEY, tenant_id TEXT NOT NULL UNIQUE REFERENCES tenants(id)
);
CREATE TABLE campaign_drafts (
 id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id),
 name TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','archived')),
 created_by TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE subscriber_permissions (
 tenant_id TEXT NOT NULL REFERENCES tenants(id), email TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('unknown','opted_in','suppressed')),
 evidence TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(tenant_id,email)
);
