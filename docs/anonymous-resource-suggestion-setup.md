# No-login resource suggestion form — setup and verification

Tracked in [issue #87](https://github.com/mghtymse/digital-forensics-resource-directory/issues/87).

## Why an external form is needed

GitHub Pages serves a static Docusaurus site and does not provide a server-side inbox. GitHub Issues requires a GitHub login, even when its issue-form template removes the need to edit YAML. Do **not** claim a no-login submission path exists until a separate public form is live and a test submission is received.

## Recommended starting point: Tally

Tally provides public forms, free self-email notifications and anti-spam features. The **maintainer** must create/own the form; visitors should not need a Tally or GitHub account. See the provider's current privacy, retention and pricing terms before use.

1. Sign in to [Tally](https://tally.so/) as the form owner. Create a new form called **Suggest a Digital Forensics Resource**.
2. Add **required** fields:
   - Resource name (short text)
   - Official website or repository URL (URL)
   - Brief description / reason it should be included (long text)
   - Affiliation: No affiliation / Creator or maintainer / Contributor / Other
   - Checkbox: "I checked the directory for an existing resource" (required)
3. Add **optional** fields:
   - Resource type and forensic domains
   - Reply email address (explicitly optional; add a short explanation that it is used only to follow up about this suggestion)
4. Add a brief notice: "Suggestions are reviewed by the directory maintainer before inclusion. Do not include sensitive personal data, case details or confidential evidence. Submission does not guarantee publication."
5. Set the form to **public**. Do not require respondent login, verified email, passwords, file uploads or one-response-per-person restrictions that could impose account access. Enable spam protections such as Tally's CAPTCHA and configure free **self email notifications** to the maintainer; keep submission details private.
6. Set the completion message to: "Thank you. Your suggested resource has been received for review. Inclusion is not guaranteed."
7. Open the **published form URL in an incognito/private window** and submit a clearly marked test with no account signed in. Confirm the test arrives in the private submissions dashboard and the maintainer's email notification. Check the mobile experience too.
8. After a successful test, edit `website/docusaurus.config.ts`: replace `anonymousSuggestionFormUrl: string | null = null` with the **actual verified Tally public form URL**, not the form editor/admin URL. The navbar and footer will automatically switch to **Suggest a Resource (no login)**.
9. Keep the GitHub issue form available as a separate option (currently linked in `CONTRIBUTING.md`). Update that page to describe both pathways when the public form is active. Verify site navigation and run build/Playwright tests before merging.

## Privacy and moderation requirements

- Do not add secret credentials, owner edit URLs or personal email delivery addresses to the GitHub repository.
- Don't publish submissions as GitHub issues automatically; the maintainer reviews and verifies every suggestion.
- Don't collect files or actual forensic evidence. Only public resource pointers and high-level descriptions should be accepted.
- Visitors must be able to decline optional contact email without losing access to the form.
- If the form URL is unavailable or untested, leave `anonymousSuggestionFormUrl` set to `null` and label the GitHub link honestly as requiring login.

## Acceptance evidence

Record the date, browser/device, signed-out test result, and maintainer delivery confirmation in issue #87. Then remove the activation placeholder in a follow-up commit or PR.
