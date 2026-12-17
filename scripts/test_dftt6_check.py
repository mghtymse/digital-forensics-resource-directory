"""Unit tests use synthetic bytes; they are not a run against actual DFTT evidence."""
import hashlib
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import dftt6_check


class Dftt6CheckerTests(unittest.TestCase):
    def test_image_mismatch_prevents_recovery_scoring(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            image = root / "image.dd"
            exports = root / "exports"
            image.write_bytes(b"not the DFTT image")
            exports.mkdir()
            report = dftt6_check.inspect(image, exports)
            self.assertFalse(report["image"]["matches_author_md5"])
            self.assertEqual(report["recovery"]["status"], "not_tested")

    def test_known_bad_hash_does_not_count_as_correct_recovery(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            image = root / "image.dd"
            exports = root / "exports"
            image.write_bytes(b"synthetic evidence")
            exports.mkdir()
            (exports / "_ING.DAT").write_bytes(b"example")
            digest = hashlib.md5(image.read_bytes()).hexdigest()
            known_bad = hashlib.md5(b"example").hexdigest()
            with patch.object(dftt6_check, "IMAGE_MD5", digest), patch.dict(
                dftt6_check.EXPECTED, {"sing.dat": (7, known_bad)}, clear=True
            ):
                report = dftt6_check.inspect(image, exports)
            self.assertEqual(report["recovery"]["files"][0]["result"], "match")
            self.assertEqual(report["recovery"]["matched"], 1)

    def test_ambiguous_recovered_names_are_not_scored(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            image = root / "image.dd"
            exports = root / "exports"
            image.write_bytes(b"synthetic")
            exports.mkdir()
            (exports / "SING.DAT").write_bytes(b"same")
            (exports / "_ING.DAT").write_bytes(b"same")
            with patch.object(dftt6_check, "IMAGE_MD5", hashlib.md5(image.read_bytes()).hexdigest()), patch.dict(
                dftt6_check.EXPECTED, {"sing.dat": (4, hashlib.md5(b"same").hexdigest())}, clear=True
            ):
                report = dftt6_check.inspect(image, exports)
            self.assertEqual(report["recovery"]["files"][0]["result"], "ambiguous")
            self.assertEqual(report["recovery"]["matched"], 0)


if __name__ == "__main__":
    unittest.main()
