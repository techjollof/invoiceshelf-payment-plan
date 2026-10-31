# CI and Release Flow

**Status: [PENDING VERIFICATION]**

The workflow files are present and their intended branch flow is documented
below. Repository-level verification remains pending for GitHub environment
approvals, branch protection, and the permission that allows
`GITHUB_TOKEN` to create pull requests.

This repository uses three long-lived branches:

```text
feature/* or fix/*
        |
        v
      dev
        |
        v
    staging
        |
        v
      main
```

`dev` is the integration branch, `staging` is the release-candidate branch, and `main` contains production-ready module versions.

## Workflows

### Payment Plan CI

`.github/workflows/ci.yml` runs automatically on every branch push and on pull
requests targeting `dev`, `staging`, or `main`. It can also be run manually
for diagnosis.

It performs the following checks:

- Composer metadata validation.
- `module.json` and `composer.json` validation.
- PHP syntax validation for source, migrations, and tests.
- Verification that the compiled `dist/init.js` asset exists.
- Installation of the module into a clean official InvoiceShelf `3.x` checkout.
- Payment Plan frontend asset compilation with the host's Vite toolchain.
- The Payment Plan test suite against the official host.

Runtime classes use the host's `app/` module layout. Tests run with
`--bootstrap Modules/PaymentPlan/tests/bootstrap.php` so module classes and
factories are available before PHPUnit discovers tests, even when the host
does not merge module Composer files.

The required promotion checks are:

- `Module validation`
- `InvoiceShelf host integration`

### Promote Feature to Dev

`.github/workflows/promote.yml` is started manually from the GitHub Actions
page with a feature or fix branch selected in **Use workflow from**.

It rejects `dev`, `staging`, and `main` as source branches, then opens or
reuses a pull request from the selected branch to `dev`.

The workflow reuses an existing open promotion pull request instead of creating a duplicate.

It does not push, merge, tag, or release automatically. A maintainer must
review and merge the generated pull request.

### Promote Dev to Staging

`.github/workflows/promote-dev-to-staging.yml` is a separate manual workflow
with a fixed `dev -> staging` branch pair. Run it from `main`. It requires
the `staging-promotion` environment approval and does not merge the pull
request.

### Promote Staging to Main

`.github/workflows/promote-staging-to-main.yml` is a separate manual workflow
with a fixed `staging -> main` branch pair. Run it from `main`. It requires
the `production-promotion` environment approval and does not merge the pull
request.

Neither workflow accepts a promotion destination input or merges a pull request.

### Create PaymentPlan Beta Release

`.github/workflows/release-beta.yml` is started manually from `main`, checks
out the current `staging` commit, and publishes a prerelease tag in the form
`v<version>-beta.<number>`. Enter a positive beta number; an existing tag is
refused.

**Status: [COMPLETE]** Workflow definition is present. A real beta release
remains a release operation and must be run only after staging verification.

### Create PaymentPlan Release

`.github/workflows/release.yml` is started manually from the `main` branch.
It reads the version from `module.json`, requires `dist/init.js`, creates the
matching `v<version>` tag, and publishes a GitHub Release with a drop-in module
archive.

The archive contains the runtime files required by InvoiceShelf:

- `app/`, `config/`, `database/`, `dist/`, and `resources/`
- `LICENSE`, `README.md`, `composer.json`, `module.json`, and `vite.config.mjs`

The workflow refuses to overwrite an existing tag. Increase the version in
`module.json` through the reviewed `staging -> main` promotion before creating
the release.

**Status: [COMPLETE]** Workflow definition is present. No production release
has been declared by this document.

## GitHub Repository Configuration

Configure these environments under **Settings -> Environments**:

### `staging-promotion`

Add the people who may approve a promotion into staging as required reviewers.

### `production-promotion`

Add the people who may approve a production promotion as required reviewers. This should be a smaller group than the staging group.

The promotion workflow pauses at the environment approval before it can open the pull request. The pull request still requires normal branch review and successful CI checks before it can be merged.

**Pending repository configuration:**

- Confirm required reviewers are configured for both environments.
- Confirm Actions are allowed to create pull requests with `GITHUB_TOKEN`.
- Confirm required status-check names match the current workflow job names.
- Confirm branch protection is enabled on `dev`, `staging`, and `main`.

## Branch Protection

Apply branch protection rules to `dev`, `staging`, and `main`.

Recommended settings for all three branches:

- Require a pull request before merging.
- Require at least one approving review.
- Dismiss stale approvals when new commits are pushed.
- Require conversation resolution before merging.
- Require the `Module validation` status check.
- Require the `InvoiceShelf host integration` status check.
- Block force pushes.
- Block branch deletion.

Additional settings for `staging` and `main`:

- Require branches to be up to date before merging.
- Restrict who can push directly to the branch.
- Disable direct pushes for normal contributors.

Additional settings for `main`:

- Require two approving reviews if the repository has more than one maintainer.
- Require the pull request to be approved by someone other than its author.
- Keep direct pushes disabled, including administrator bypass where practical.

The promotion workflow creates the correct source and target branch pair, but branch protection is the control that prevents an incorrect or unreviewed merge.

## Promotion Procedure

1. Open a feature or fix branch from `dev`.
2. Run **Promote Feature to Dev** with that branch selected as the workflow source.
3. Wait for CI and review approval.
4. Merge the generated pull request into `dev`.
5. Run **Promote Dev to Staging** manually from `main`.
6. Approve the `staging-promotion` environment.
7. Review and merge the generated `dev -> staging` pull request.
8. Deploy and verify the staging environment.
9. Run **Promote Staging to Main** manually from `main`.
10. Approve the `production-promotion` environment.
11. Review and merge the generated `staging -> main` pull request.
12. Update `module.json` to the intended release version through the reviewed
    promotion.
13. Run **Create PaymentPlan Release** manually from `main`.
14. Approve the `production-promotion` environment.
15. Confirm the created GitHub Release and attached module archive.

No workflow in this repository automatically merges or pushes to `main`.

## Initial Branch State

The repository is bootstrapped with:

- `dev`: CI and promotion workflows enabled.
- `staging`: created from the same commit as `dev`.
- `main`: unchanged until the first reviewed `staging -> main` promotion.

The first promotion to `main` should be treated as the point where the branch-protection rules become mandatory. Configure those rules before merging that pull request.

## Current Documentation Status

- [x] Validation workflow exists and runs on branch pushes and promotion PRs.
- [x] Feature-to-`dev` promotion workflow exists.
- [x] `dev`-to-`staging` promotion workflow exists.
- [x] `staging`-to-`main` promotion workflow exists.
- [x] Beta and production release workflows exist.
- [ ] GitHub environment reviewers verified.
- [ ] GitHub Actions pull-request creation permission verified.
- [ ] Branch protection and required status checks verified.
- [ ] A complete promotion and release rehearsal completed.
