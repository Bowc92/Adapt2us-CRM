import tempfile
import unittest
from pathlib import Path
from crm.store import Store

class TestCRM(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path=Path(self.tmp.name)/'test.sqlite'
        self.store=Store(self.path,'a')
    def test_deduplicate(self):
        self.assertTrue(self.store.add_organization('Example','https://www.example.org','https://example.org/about'))
        self.assertFalse(self.store.add_organization('Example','https://example.org/contact','https://example.org/about'))
    def test_workspace(self):
        self.store.add_organization('Example','https://example.org','https://example.org')
        self.assertEqual(Store(self.path,'b').stats()['organizations'],0)
    def test_suppression(self):
        self.store.record_permission('a@example.org','granted','test opt-in')
        self.assertTrue(self.store.permission_granted('a@example.org'))
        self.store.record_permission('a@example.org','revoked','test opt-out')
        self.assertFalse(self.store.permission_granted('a@example.org'))
        with self.assertRaises(ValueError):
            self.store.record_permission('a@example.org','granted','test')
    def test_unknown(self):
        self.assertFalse(self.store.permission_granted('unknown@example.org'))
    def test_message_idempotency(self):
        args=('mailbox','id','thread','received','2026-01-01T00:00:00+00:00')
        self.assertTrue(self.store.record_message(*args))
        self.assertFalse(self.store.record_message(*args))
        self.assertEqual(self.store.stats()['received'],1)
    def test_reject_bad_website(self):
        with self.assertRaises(ValueError):
            self.store.add_organization('Bad','file:///etc/passwd','https://example.org')
