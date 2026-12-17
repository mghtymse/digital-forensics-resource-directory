#!/usr/bin/env python3
"""Compare a DFTT #6 raw image and optional recovery exports with the author's hashes.

This verifies integrity and observed exports; it does NOT recover deleted files.
Source: https://dftt.sourceforge.net/test6/index.html
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys

IMAGE_MD5 = "4aeb06ecd361777242ab78735d51ace6"
EXPECTED = {
    "sing.dat": (780, "59b20779f69ff9f0ac5fcd2c38835a79"),
    "mult1.dat": (3801, "ffd27bd782bdce67750b6b9ee069d2ef"),
    "frag1.dat": (1584, "7a3bc5b763bef201202108f4ba128149"),
    "frag2.dat": (3873, "0e80ab84ef0087e60dfc67b88a1cf13e"),
    "dir1/mult2.dat": (1715, "59cf0e9cd107bc1e75afb7374f6e05bb"),
    "dir1/dir2/frag3.dat": (2027, "21121699487f3fbbdb9a4b3391b6d3e0"),
}
KNOWN_BAD = {
    "frag1.dat": "c4f3b9a0f17d464f4fc61b94ecf6cc21",
    "frag2.dat": "965370acfa85aa7e26ab04bbd45cdcae",
    "dir1/dir2/frag3.dat": "a7a14ac62f79fdea4056ed5e8bcf97ef",
}


def digest(path):
    md5, sha = hashlib.md5(), hashlib.sha256()
    with path.open("rb") as source:
        while chunk := source.read(1024 * 1024):
            md5.update(chunk)
            sha.update(chunk)
    return {"md5": md5.hexdigest(), "sha256": sha.hexdigest()}


def name_matches(actual, expected):
    """Allow '_' in place of the first FAT 8.3 character after deletion."""
    a, e = actual.casefold(), expected.casefold()
    return a == e or (len(a) == len(e) and a.startswith("_") and a[1:] == e[1:])


def path_matches(path, root, expected):
    actual = path.relative_to(root).parts
    wanted = expected.split("/")
    return len(actual) == len(wanted) and all(
        name_matches(a, e) for a, e in zip(actual, wanted)
    )


def inspect(image, recovered=None):
    if not image.is_file() or image.is_symlink():
        raise ValueError("Image must be a regular file, not a symlink")
    hashes = digest(image)
    verified = hashes["md5"] == IMAGE_MD5
    result = {
        "source": "https://dftt.sourceforge.net/test6/index.html",
        "image": {
            "file": image.name,
            "size_bytes": image.stat().st_size,
            **hashes,
            "expected_md5": IMAGE_MD5,
            "matches_author_md5": verified,
        },
        "recovery": {"status": "not_tested", "files": []},
        "note": "Published MD5 comparison is not independent ground-truth verification.",
    }
    if not verified or recovered is None:
        return result
    if not recovered.is_dir() or recovered.is_symlink():
        raise ValueError("Recovery export path must be a directory, not a symlink")
    files = [p for p in recovered.rglob("*") if p.is_file() and not p.is_symlink()]
    for rel, (size, md5) in EXPECTED.items():
        candidates = [p for p in files if path_matches(p, recovered, rel)]
        entry = {"expected_path": rel, "expected_size": size, "expected_md5": md5}
        if not candidates:
            entry["result"] = "not_found"
        elif len(candidates) > 1:
            entry["result"] = "ambiguous"
            entry["candidates"] = [p.relative_to(recovered).as_posix() for p in candidates]
        else:
            item = candidates[0]
            values = digest(item)
            entry.update(
                observed_path=item.relative_to(recovered).as_posix(),
                observed_size=item.stat().st_size,
                observed_md5=values["md5"],
                observed_sha256=values["sha256"],
            )
            entry["result"] = (
                "match" if item.stat().st_size == size and values["md5"] == md5
                else "known_contiguous_fragment_error" if KNOWN_BAD.get(rel) == values["md5"]
                else "mismatch"
            )
        result["recovery"]["files"].append(entry)
    result["recovery"].update(
        status="evaluated",
        matched=sum(r["result"] == "match" for r in result["recovery"]["files"]),
        expected_count=len(EXPECTED),
    )
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--image", required=True, type=Path, help="Original 6-fat-undel.dd")
    parser.add_argument("--recovered-dir", type=Path, help="Separate directory of exported files")
    parser.add_argument("--report", type=Path, help="Write JSON report outside source evidence")
    args = parser.parse_args()
    try:
        result = inspect(args.image, args.recovered_dir)
        output = json.dumps(result, indent=2) + "\n"
        if args.report:
            if args.report.resolve() == args.image.resolve():
                raise ValueError("Report path may not overwrite the source image")
            args.report.write_text(output, encoding="utf-8")
        print(output, end="")
        if not result["image"]["matches_author_md5"]:
            return 2
        if args.recovered_dir and result["recovery"]["matched"] != len(EXPECTED):
            return 1
        return 0
    except (ValueError, OSError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 3


if __name__ == "__main__":
    sys.exit(main())
