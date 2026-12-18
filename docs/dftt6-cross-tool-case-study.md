# DFTT #6: Cross-tool FAT deleted-file recovery case study

**Study date:** 17–18 December 2026  
**Status:** Examiner-observed case study; comparison against *author-published* expected hashes. Not a certification, comprehensive validation, independent reconstruction of ground truth, or general accuracy benchmark.  
**Tools:** TestDisk **7.3-WIP** (exact WIP build/date not recorded); The Sleuth Kit **4.14.0** (`fls`, `icat -r`).  
**Examiner environment:** Windows PowerShell; precise Windows release/build and executable hashes not recorded.  
**Case tracking:** [Issue #96](https://github.com/mghtymse/digital-forensics-resource-directory/issues/96).

## Question and method

For Brian Carrier's [DFTT #6 FAT Undelete Test #1](https://dftt.sourceforge.net/test6/index.html), can two tools enumerate six deleted file records and recover their contents to match the test author's published file-length and MD5 expectations? In particular, how do they handle three fragmented deleted files?

An examiner downloaded and extracted the original raw FAT **filesystem/partition** image, then:

1. Used `scripts/dftt6_check.py` to compare the image MD5 against the author's value and record SHA-256.
2. Ran **TestDisk 7.3-WIP** against the raw image. An initial export selected only one entry; a subsequent export to a new `Recovered2` folder produced all six deleted files, including nested directories. The second export is the comparable TestDisk run.
3. Enumerated deleted entries with **The Sleuth Kit 4.14.0** using `fls -r -d -p IMAGE`, and used `icat -r IMAGE ADDRESS` to export six deleted files by their TSK metadata addresses to a separate directory, preserving binary output.
4. Compared the exported files using the same locally executed checker and the author-published expected file sizes and MD5s. The examiner supplied the original TestDisk `results2.json`, TSK `tsk_deleted_files.txt` and TSK `tsk_results.json` summaries. The examiner's executable binaries, raw image bytes and exports were **not** uploaded for independent re-examination here.

No attempt was made to edit the image. The comparison script does **not** recover files; it computes hashes of the raw image and already-exported files.

## Image identity and integrity

| Attribute | Observed value |
|---|---|
| Evidence filename | `6-fat-undel.dd` |
| Image size | **6,160,384 bytes** |
| Expected image MD5 (author) | `4aeb06ecd361777242ab78735d51ace6` |
| Observed image MD5 | `4aeb06ecd361777242ab78735d51ace6` — **match** |
| Observed image SHA-256 | `e6f1f3bc53d426ae6f81b2d7b75598bc95f7447853e38b8f9ca1d1b65f7b3512` |

The SHA-256 is the **examiner's observed checksum**, not an author-published independent reference value. A matched published MD5 supports image identification; it is not independent proof that every published file-content expectation is correct.

## Recovered-file results

All file lengths in both sets of exports match the author's published file sizes. All six TSK-exported files and all six TestDisk-exported files have **identical observed MD5 hashes** on a file-by-file basis.

| Author expected path | TSK address | Bytes | Author expected MD5 | Both tools' observed MD5 | Content result |
|---|---:|---:|---|---|---|
| `sing.dat` | 6 | 780 | `59b20779f69ff9f0ac5fcd2c38835a79` | `59b20779f69ff9f0ac5fcd2c38835a79` | **Match** |
| `mult1.dat` | 7 | 3,801 | `ffd27bd782bdce67750b6b9ee069d2ef` | `ffd27bd782bdce67750b6b9ee069d2ef` | **Match** |
| `frag1.dat` | 4 | 1,584 | `7a3bc5b763bef201202108f4ba128149` | `c4f3b9a0f17d464f4fc61b94ecf6cc21` | **Known incorrect** |
| `frag2.dat` | 5 | 3,873 | `0e80ab84ef0087e60dfc67b88a1cf13e` | `965370acfa85aa7e26ab04bbd45cdcae` | **Known incorrect** |
| `dir1/mult2.dat` | 870 | 1,715 | `59cf0e9cd107bc1e75afb7374f6e05bb` | `59cf0e9cd107bc1e75afb7374f6e05bb` | **Match** |
| `dir1/dir2/frag3.dat` | 965 | 2,027 | `21121699487f3fbbdb9a4b3391b6d3e0` | `a7a14ac62f79fdea4056ed5e8bcf97ef` | **Known incorrect** |

**Scores for this image and examiner workflow only:**

- **Deleted-file enumeration:** TSK listed six of six expected files; TestDisk's corrected export contained six of six expected files. Two deleted directory entries were also visible in the TSK `fls` listing (`_ir1` address 8; `_ir1/dir2` address 869).
- **Export availability:** Six of six expected entries/files exported with each tool on the completed attempt.
- **Expected lengths:** Six of six for both tools.
- **Expected byte-exact content by MD5:** **Three of six** for each tool.
- **Fragmented deleted file contents:** **Zero of three** matched expected MD5 for either tool. Each mismatched MD5 is one of the author's known incorrect contiguous-recovery results.

In TSK's deleted listing, address **965** was listed once under `_ir1/dir2/frag3.dat` and again via `System Volume Information/.../_P1/frag3.dat`. These are **two reported paths for one metadata address**, not a seventh distinct file to score.

## How to reproduce the observed operations

Get the original image from [DFTT #6](https://dftt.sourceforge.net/test6/index.html) and independently record the ZIP SHA-256, raw image SHA-256 and MD5 before examination. Use an untouched source image and separate output folders for each tool.

Example PowerShell for the TSK enumeration with the examiner's installation location:

```powershell
$tsk = "C:\DFTT\TSK\sleuthkit-4.14.0-win32\bin"
$image = "C:\DFTT\6-fat-undel.dd"
& "$tsk\fls.exe" -V
& "$tsk\fls.exe" -r -d -p $image > "C:\DFTT\tsk_deleted_files.txt"
```

The corresponding TSK addresses are **4, 5, 6, 7, 870, 965** as mapped in the table. To avoid PowerShell binary-pipeline transformations, recover files using Python `subprocess.run([icat, "-r", image, str(address)], stdout=binary_file)` into a separate export folder. Check the process exit status and stderr for every file.

After TestDisk exports and TSK exports, run the same comparison utility **separately** for each tool:

```powershell
python "C:\DFTT\dftt6_check.py" --image "C:\DFTT\6-fat-undel.dd" --recovered-dir "C:\DFTT\Recovered2" --report "C:\DFTT\results2.json"
python "C:\DFTT\dftt6_check.py" --image "C:\DFTT\6-fat-undel.dd" --recovered-dir "C:\DFTT\TSK_Recovered" --report "C:\DFTT\tsk_results.json"
```

The scripts live at [`scripts/dftt6_check.py`](../scripts/dftt6_check.py); the full acquisition and scoring guide is [`docs/dftt6-pilot.md`](dftt6-pilot.md). A nonzero checker exit code when only 3/6 match is **expected** here; the JSON details are authoritative for the comparison.

## Interpretation

The examiner performed **two tool-based recovery attempts** with consistent file-size and file-hash results. This is valuable cross-tool corroboration of the *observed output* and demonstrates why successful enumeration, correct filename/path, and correct byte length cannot substitute for verifying recovered **content**.

The three fragmented-file hashes are consistent with the test author's published **incorrect contiguous-cluster recovery** outcomes. The precise reconstruction mechanism was **not independently proven** by manual analysis of the FAT cluster allocation and file data, and differing tool implementations may still converge on the same incorrect reconstruction. Cross-tool agreement alone does not establish ground-truth accuracy.

The result is **not** a universal “50% accuracy” statistic for either tool. It measures exact MD5 agreement for this author's **six** predefined files, one historical FAT image, and two specified tool versions/workflows. It does not measure NTFS, exFAT, other fragmentation layouts, or other tool builds.

## Audit trail and outstanding provenance

| Item | Status |
|---|---|
| Author's expected image and file hashes | Published by DFTT, linked above |
| Examiner-calculated image MD5/SHA-256 | Recorded in both checker JSON reports |
| TestDisk second-export JSON (`results2.json`) | Reviewed |
| TSK deleted-entry listing (`tsk_deleted_files.txt`) | Reviewed |
| TSK exported-file JSON (`tsk_results.json`) | Reviewed |
| TestDisk version | **7.3-WIP** supplied; precise build/date/executable SHA-256 unknown |
| TSK version | **4.14.0** supplied; executable SHA-256 unknown |
| Host OS build and timezone | Windows PowerShell evident; exact OS build/timezone not independently recorded |
| Download ZIP/hash, source-image bytes, actual exported bytes | Retain locally; not submitted for independent reinspection |
| TestDisk screen/log transcript and TSK `icat` stderr for all files | Not provided together as a complete examination log |
| Independent manual FAT cluster-layout reconstruction | Not yet performed |

To complete a fully archived reproducibility package, obtain the exact TestDisk WIP build/date and executable hash, OS/version details, SHA-256 of original ZIP and all exports, and a direct review of the fragmented files' cluster layout. Archive raw command transcripts and the original evidence under controlled access; do **not** add third-party evidence binaries to this repository without rights/security review.

## Sources

1. Brian Carrier, [DFTT #6 FAT Undelete Test #1](https://dftt.sourceforge.net/test6/index.html), published image and expected outcome manifest.
2. [The Sleuth Kit](https://www.sleuthkit.org/sleuthkit/), utilities `fls` and `icat`, **version 4.14.0** as reported by the examiner.
3. [TestDisk](https://www.cgsecurity.org/wiki/TestDisk), **version 7.3-WIP** as reported by the examiner.
4. Examination notes and reviewer comments: [issue #96](https://github.com/mghtymse/digital-forensics-resource-directory/issues/96). The numeric observations above are transcribed from examiner-supplied `results2.json` and `tsk_results.json`; published reference hashes come from the DFTT test definition.

**Editorial rule:** Do not update this case to “independently validated ground truth” or “fully reproducible across versions” until the missing controls are performed and recorded.
