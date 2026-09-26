# CI and Release Flow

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

`.github/workflows/ci.yml` runs on pull requests and pushes affecting `dev`, `staging`, or `main`.

It performs the following checks:

- Composer metadata validation.
- `module.json` and `composer.json` validation.
- PHP syntax validation for source, migrations, and tests.
- Verification that the compiled `dist/init.js` asset exists.
- Installation of the module into a clean official InvoiceShelf `3.x` checkout.
- Payment Plan frontend asset compilation with the host's Vite toolchain.
- The Payment Plan test suite against the official host.

The required promotion checks are:

- `Module validation`
- `InvoiceShelf host integration`

### Promote Payment Plan

`.github/workflows/promote.yml` is started manually from the GitHub Actions page.

Choose `staging` while running the workflow from `dev`. The workflow opens a `dev -> staging` pull request and does not merge it.

Choose `main` while running the workflow from `staging`. The workflow opens a `staging -> main` pull request and does not merge it.

The workflow reuses an existing open promotion pull request instead of creating a duplicate.

## GitHub Repository Configuration

Configure these environments under **Settings -> Environments**:

### `staging-promotion`

Add the people who may approve a promotion into staging as required reviewers.

### `production-promotion`

Add the people who may approve a production promotion as required reviewers. This should be a smaller group than the staging group.

The promotion workflow pauses at the environment approval before it can open the pull request. The pull request still requires normal branch review and successful CI checks before it can be merged.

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
2. Open a pull request into `dev`.
3. Wait for CI and review approval.
4. Merge into `dev`.
5. Run **Promote Payment Plan** manually from `dev` with target `staging`.
6. Approve the `staging-promotion` environment.
7. Review and merge the generated `dev -> staging` pull request.
8. Deploy and verify the staging environment.
9. Run **Promote Payment Plan** manually from `staging` with target `main`.
10. Approve the `production-promotion` environment.
11. Review and merge the generated `staging -> main` pull request.
12. Create the release tag or run the production release process from `main`.

No workflow in this repository automatically merges or pushes to `main`.

## Initial Branch State

The repository is bootstrapped with:

- `dev`: CI and promotion workflows enabled.
- `staging`: created from the same commit as `dev`.
- `main`: unchanged until the first reviewed `staging -> main` promotion.

The first promotion to `main` should be treated as the point where the branch-protection rules become mandatory. Configure those rules before merging that pull request.
