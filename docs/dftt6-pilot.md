# DFTT #6: FAT Undelete Pilot (read-only comparison)

**Status: Pilot procedure and comparator, with an examiner-observed two-tool exercise.** See the [TestDisk 7.3-WIP / TSK 4.14.0 case study](dftt6-cross-tool-case-study.md) for results, recorded provenance gaps and limitations. The case study does **not** establish independently reconstructed ground truth or general tool validation.

Authoritative test image, layout and expected MD5 hashes: https://dftt.sourceforge.net/test6/index.html (Brian Carrier, 2004). The page links a GPL-licensed ZIP containing a **raw FAT partition image**, not a partitioned whole-disk image. Never replace a failed image hash with another sample silently.

## Run

1. Download the ZIP from the author's page. Record the URL, retrieval date, ZIP size and SHA-256. Extract it into a read-only evidence directory; preserve the ZIP.
2. Verify the raw image with Python 3 (standard library only):

   ```bash
   python scripts/dftt6_check.py --image /evidence/6-fat-undel.dd --report /work/baseline.json
   ```

   The author-published image MD5 is `4aeb06ecd361777242ab78735d51ace6`. The script also records the sample SHA-256, but there is **no claimed author-published SHA-256**.

3. Use an appropriately documented forensic tool and version to examine the image **read-only as a raw filesystem**, enumerate six deleted files and two directories, and export files to a separate output folder. Record exact tool version, OS, options, screenshots, warnings, filesystem offsets, and timestamps/timezone assumptions.
4. Check the exports:

   ```bash
   python scripts/dftt6_check.py --image /evidence/6-fat-undel.dd \
       --recovered-dir /work/recovered --report /work/results.json
   ```

## Scoring semantics

- Exit 0: author image hash matches, and **if exports were supplied**, all six matching path/file exports have the expected size and MD5.
- Exit 1: author image hash matches, but not all six exported files match.
- Exit 2: author image hash mismatch; **recovery is not evaluated**.
- Exit 3: invalid input or an I/O error.
- Filename comparison is case insensitive and tolerates a leading `_` for FAT deleted 8.3 filenames. Ambiguous filenames are reported but never scored as matches. Non-matching original paths aren't silently remapped to other files.
- The three known **incorrect fragmented-file** hashes are reported separately; correct length alone does not pass.

### Important limitations

This script **does not** parse FAT, locate deleted files, recover fragments, or independently verify the test author's ground truth. A result of 6/6 is **not** a general certification of deleted-file recovery, NTFS/exFAT/ext4 handling or future tool versions. A missing or renamed export may be unscored even if a tool recovered its bytes; document those cases separately. Investigate FAT cluster information independently or with a second forensic method before interpreting unexpected matches/mismatches.

The script was written to support a real examination, not to simulate one. Its own regression tests use **synthetic bytes**, not the DFTT image. Record both enumeration results and exact-content recovery; they are not interchangeable.

See issue #96 for the larger method and expected-image ground-truth table: https://github.com/mghtymse/digital-forensics-resource-directory/issues/96 .
