PRAGMA foreign_keys=ON;
CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE memberships (
 tenant_id TEXT NOT NULL REFERENCES tenants(id), identity_email TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('owner','staff','viewer')), active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
 PRIMARY KEY(tenant_id,identity_email));
CREATE TABLE organizations (
 id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), name TEXT NOT NULL,
 domain TEXT NOT NULL, source_url TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(tenant_id,domain));
CREATE TABLE message_events (
 tenant_id TEXT NOT NULL REFERENCES tenants(id), mailbox_id TEXT NOT NULL,
 provider_message_id TEXT NOT NULL, thread_id TEXT NOT NULL,
 direction TEXT NOT NULL CHECK(direction IN ('sent','received')),
 occurred_at TEXT NOT NULL, PRIMARY KEY(tenant_id,mailbox_id,provider_message_id));
CREATE TABLE audit_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id TEXT NOT NULL REFERENCES tenants(id),
 actor TEXT NOT NULL, action TEXT NOT NULL, subject TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX organizations_tenant_created ON organizations(tenant_id,created_at DESC,id);
CREATE INDEX messages_tenant_direction ON message_events(tenant_id,direction);
