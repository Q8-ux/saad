import importlib.util
from pathlib import Path
import tempfile
import unittest

path=Path(__file__).resolve().parents[1]/'deployment/publish.py'
spec=importlib.util.spec_from_file_location('publisher',path)
publisher=importlib.util.module_from_spec(spec)
spec.loader.exec_module(publisher)

class PublishTest(unittest.TestCase):
    def test_overlay_changes_only_owned_project(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            (root/'index.html').write_text('existing root')
            (root/'other-project').mkdir()
            (root/'other-project/index.html').write_text('existing project')
            before=publisher.fingerprints(root)
            publisher.overlay(root)
            self.assertEqual(before,publisher.fingerprints(root))
            self.assertTrue((root/'work-permits/assets/app.mjs').is_file())
            self.assertFalse((root/'work-permits/docs').exists())
            self.assertTrue((root/'work-permits/release.json').is_file())

if __name__=='__main__':
    unittest.main()
