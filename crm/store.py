"""Local, single-operator CRM. No network access or message sending."""
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from urllib.parse import urlsplit

SCHEMA = """
CREATE TABLE IF NOT EXISTS organizations (
 id INTEGER PRIMARY KEY, workspace TEXT NOT NULL, name TEXT NOT NULL,
 website TEXT NOT NULL, source TEXT NOT NULL, discovered_at TEXT NOT NULL,
 UNIQUE(workspace, website));
CREATE TABLE IF NOT EXISTS contacts (
 id INTEGER PRIMARY KEY, workspace TEXT NOT NULL, email TEXT NOT NULL,
 permission TEXT NOT NULL DEFAULT 'unknown' CHECK(permission IN ('unknown','granted','revoked')),
 evidence TEXT NOT NULL DEFAULT '', UNIQUE(workspace,email));
CREATE TABLE IF NOT EXISTS messages (
 id INTEGER PRIMARY KEY, workspace TEXT NOT NULL, mailbox TEXT NOT NULL,
 external_id TEXT NOT NULL, thread_id TEXT NOT NULL, direction TEXT NOT NULL
 CHECK(direction IN ('sent','received')), occurred_at TEXT NOT NULL,
 UNIQUE(workspace,mailbox,external_id));
CREATE TABLE IF NOT EXISTS audit (
 id INTEGER PRIMARY KEY, workspace TEXT NOT NULL, event TEXT NOT NULL,
 subject TEXT NOT NULL, created_at TEXT NOT NULL);
"""
def now():
    return datetime.now(timezone.utc).isoformat()

def website_key(value):
    p = urlsplit(value.strip())
    if p.scheme not in ('http','https') or not p.hostname or p.username or p.password:
        raise ValueError('A public HTTP(S) organization website is required')
    return p.hostname.lower().removeprefix('www.')

class Store:
    def __init__(self, path, workspace):
        if not workspace or len(workspace)>100:
            raise ValueError('Workspace required')
        self.path, self.workspace = path, workspace
        with self.tx() as db:
            db.executescript(SCHEMA)

    @contextmanager
    def tx(self):
        db = sqlite3.connect(self.path, timeout=15)
        db.execute('PRAGMA foreign_keys=ON')
        try:
            with db:
                yield db
        finally:
            db.close()

    def _audit(self, db, event, subject):
        db.execute('INSERT INTO audit(workspace,event,subject,created_at) VALUES (?,?,?,?)',
                   (self.workspace,event,str(subject),now()))

    def add_organization(self,name,website,source):
        key = website_key(website)
        website_key(source)
        if not name.strip():
            raise ValueError('Name required')
        with self.tx() as db:
            cursor = db.execute('INSERT OR IGNORE INTO organizations(workspace,name,website,source,discovered_at) VALUES (?,?,?,?,?)',
                                (self.workspace,name.strip(),key,source,now()))
            if cursor.rowcount:
                self._audit(db,'organization_added',key)
            return bool(cursor.rowcount)

    def record_permission(self,email,permission,evidence):
        email = email.strip().lower()
        if email.count('@') != 1 or any(c.isspace() for c in email) or not all(email.split('@')):
            raise ValueError('Invalid address format')
        if permission not in ('unknown','granted','revoked') or not evidence.strip():
            raise ValueError('Permission and evidence required')
        with self.tx() as db:
            previous = db.execute('SELECT permission FROM contacts WHERE workspace=? AND email=?',(self.workspace,email)).fetchone()
            if previous and previous[0]=='revoked' and permission!='revoked':
                raise ValueError('Suppressed contact; separate re-consent review required')
            db.execute('INSERT INTO contacts(workspace,email,permission,evidence) VALUES (?,?,?,?) ON CONFLICT(workspace,email) DO UPDATE SET permission=excluded.permission,evidence=excluded.evidence',
                       (self.workspace,email,permission,evidence))
            self._audit(db,'permission_'+permission,email)

    def permission_granted(self,email):
        with self.tx() as db:
            row=db.execute('SELECT permission FROM contacts WHERE workspace=? AND email=?',(self.workspace,email.strip().lower())).fetchone()
            return bool(row and row[0]=='granted')

    def record_message(self,mailbox,external_id,thread_id,direction,occurred_at):
        if not all((mailbox,external_id,thread_id)) or direction not in ('sent','received'):
            raise ValueError('Incomplete message metadata')
        if datetime.fromisoformat(occurred_at).tzinfo is None:
            raise ValueError('Timezone required')
        with self.tx() as db:
            cursor=db.execute('INSERT OR IGNORE INTO messages(workspace,mailbox,external_id,thread_id,direction,occurred_at) VALUES (?,?,?,?,?,?)',
                              (self.workspace,mailbox,external_id,thread_id,direction,occurred_at))
            if cursor.rowcount:
                self._audit(db,'message_'+direction,external_id)
            return bool(cursor.rowcount)

    def stats(self):
        with self.tx() as db:
            result={table:db.execute('SELECT COUNT(*) FROM '+table+' WHERE workspace=?',(self.workspace,)).fetchone()[0]
                    for table in ('organizations','contacts','messages','audit')}
            for direction in ('sent','received'):
                result[direction]=db.execute('SELECT COUNT(*) FROM messages WHERE workspace=? AND direction=?',(self.workspace,direction)).fetchone()[0]
            result['research_today']=db.execute('SELECT COUNT(*) FROM organizations WHERE workspace=? AND substr(discovered_at,1,10)=?',(self.workspace,now()[:10])).fetchone()[0]
            result['research_target']=300
            return result
