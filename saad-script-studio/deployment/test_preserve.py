import importlib.util
import io
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import patch
import urllib.request
import zipfile

spec = importlib.util.spec_from_file_location('preserve', Path(__file__).with_name('preserve.py'))
preserve = importlib.util.module_from_spec(spec)
spec.loader.exec_module(preserve)

def fixture(files):
    payload = io.BytesIO()
    with tarfile.open(fileobj=payload, mode='w') as archive:
        for name, value in files.items():
            data = value.encode()
            info = tarfile.TarInfo(name)
            info.size = len(data)
            archive.addfile(info, io.BytesIO(data))
    output = io.BytesIO()
    with zipfile.ZipFile(output, mode='w') as archive:
        archive.writestr('artifact.tar', payload.getvalue())
    return output.getvalue()

class PreservationTest(unittest.TestCase):
    def test_latest_successful_deployment_uses_exact_run_artifact(self):
        base = 'https://api.github.com/repos/Q8-ux/saad'
        responses = {
            f'{base}/deployments?environment=github-pages&per_page=30': [{'id': 5, 'sha': 'bad'}, {'id': 4, 'sha': 'good'}],
            f'{base}/deployments/5/statuses': [{'state': 'failure'}],
            f'{base}/deployments/4/statuses': [{'state': 'success', 'log_url': 'https://github.com/Q8-ux/saad/actions/runs/30/job/99'}],
            f'{base}/actions/runs/30': {'head_branch': 'main', 'head_sha': 'good', 'conclusion': 'success'},
            f'{base}/actions/runs/30/artifacts?per_page=100': {'artifacts': [{'name': 'github-pages', 'id': 17, 'expired': False}]},
            f'{base}/actions/artifacts/17/zip': b'exact active snapshot',
        }
        def fetch(url, token, binary=False):
            return responses[url]
        with patch.object(preserve, 'request', side_effect=fetch) as request:
            self.assertEqual(preserve.prior_artifact('fixture'), b'exact active snapshot')
            request.assert_called_with(f'{base}/actions/artifacts/17/zip', 'fixture', binary=True)
            responses[f'{base}/actions/runs/30/artifacts?per_page=100']['artifacts'].append({'name': 'github-pages', 'id': 18, 'expired': False})
            with self.assertRaisesRegex(RuntimeError, 'missing or ambiguous'):
                preserve.prior_artifact('fixture')
            responses[f'{base}/actions/runs/30']['head_sha'] = 'wrong'
            with self.assertRaisesRegex(RuntimeError, 'does not match'):
                preserve.prior_artifact('fixture')

    def test_authentication_is_not_forwarded_to_artifact_storage(self):
        req = urllib.request.Request('https://api.github.com/repos/a/b/actions/artifacts/1/zip', headers={'Authorization':'Bearer fake-test-token'})
        redirected = preserve.SafeRedirect().redirect_request(req, None, 302, 'Found', {}, 'https://example.blob.core.windows.net/artifact?sig=signed')
        self.assertIsNone(redirected.get_header('Authorization'))
        self.assertEqual(req.get_header('Authorization'), 'Bearer fake-test-token')
    def test_existing_sites_are_byte_identical_after_overlay(self):
        with tempfile.TemporaryDirectory() as folder:
            destination = Path(folder) / '_site'
            preserve.restore(fixture({'index.html':'<h1>Home</h1>','other-site/index.html':'<h1>Other site</h1>'}), destination)
            before = preserve.fingerprints(destination)
            preserve.overlay(destination)
            self.assertEqual(before, {k:v for k,v in preserve.fingerprints(destination).items() if k!='.nojekyll'})
            self.assertTrue((destination / preserve.PROJECT / 'assets/app.mjs').is_file())

    def test_unsafe_tar_path_is_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            with self.assertRaises(RuntimeError):
                preserve.restore(fixture({'index.html':'ok','../escape':'bad'}), Path(folder) / '_site')

    def test_missing_baseline_index_is_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            with self.assertRaises(RuntimeError):
                preserve.restore(fixture({'only-this-site/index.html':'ok'}), Path(folder) / '_site')

if __name__ == '__main__':
    unittest.main()
