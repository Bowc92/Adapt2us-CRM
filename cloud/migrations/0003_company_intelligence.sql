CREATE UNIQUE INDEX organizations_tenant_id ON organizations(tenant_id,id);
CREATE TABLE company_profiles (
 tenant_id TEXT NOT NULL, organization_id TEXT NOT NULL,
 industry TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '',
 products_services TEXT NOT NULL DEFAULT '', headquarters TEXT NOT NULL DEFAULT '',
 source_url TEXT NOT NULL, observed_at TEXT NOT NULL,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(tenant_id,organization_id),
 FOREIGN KEY(tenant_id,organization_id) REFERENCES organizations(tenant_id,id)
);
