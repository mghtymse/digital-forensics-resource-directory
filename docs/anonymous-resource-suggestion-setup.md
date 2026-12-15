# No-login resource suggestion form — setup and verification

Tracked in [issue #87](https://github.com/mghtymse/digital-forensics-resource-directory/issues/87).

## Why an external form is needed

GitHub Pages serves a static Docusaurus site and does not provide a server-side inbox. GitHub Issues requires a GitHub login, even when its issue-form template removes the need to edit YAML. Do **not** claim a no-login submission path exists until a separate public form is live and a test submission is received.

## Selected form: Tally — https://tally.so/r/bZlpX7

The maintainer supplied the public-share URL **https://tally.so/r/bZlpX7** on 15 December 2026. The website navbar and footer are configured to point to this URL. The URL's contents, anonymous access, spam settings and submission delivery still need to be independently confirmed by an incognito end-to-end test. The form owner should check current provider privacy and retention settings.

1. In the [existing Tally form](https://tally.so/r/bZlpX7), confirm its title and public status in the owner dashboard.
2. Confirm **required** fields:
   - Resource name (short text)
   - Official website or repository URL (URL)
   - Brief description / reason it should be included (long text)
   - Checkbox: "I checked the directory for an existing resource" (required)
3. Add **optional** fields:
   - Resource type, forensic domains and contributor affiliation (if desired)
   - Reply email address (explicitly optional; add a short explanation that it is used only to follow up about this suggestion)
4. Add a brief notice: "Suggestions are reviewed by the directory maintainer before inclusion. Do not include sensitive personal data, case details or confidential evidence. Submission does not guarantee publication."
5. Set the form to **public**. Do not require respondent login, verified email, passwords, file uploads or one-response-per-person restrictions that could impose account access. Enable spam protections such as Tally's CAPTCHA and configure free **self email notifications** to the maintainer; keep submission details private.
6. Set the completion message to: "Thank you. Your suggested resource has been received for review. Inclusion is not guaranteed."
7. Open the **published form URL in an incognito/private window** and submit a clearly marked test with no account signed in. Confirm the test arrives in the private submissions dashboard and the maintainer's email notification. Check the mobile experience too.
8. The website has already been configured to use this maintainer-provided link. Once test delivery succeeds, record evidence and merge the website PR.
9. The GitHub issue form remains available as an alternative in `CONTRIBUTING.md`; the contribution guide now describes both pathways. Verify site navigation and run build/Playwright tests before merging.

## Privacy and moderation requirements

- Do not add secret credentials, owner edit URLs or personal email delivery addresses to the GitHub repository.
- Don't publish submissions as GitHub issues automatically; the maintainer reviews and verifies every suggestion.
- Don't collect files or actual forensic evidence. Only public resource pointers and high-level descriptions should be accepted.
- Visitors must be able to decline optional contact email without losing access to the form.
- If the public link is unusable during the signed-out test, do not merge this PR until corrected. Revert `anonymousSuggestionFormUrl` to `null` if necessary to keep the GitHub-only fallback honest.

## Acceptance evidence

Record the date, browser/device, signed-out test result, and maintainer delivery confirmation in issue #87. Then remove the activation placeholder in a follow-up commit or PR.
