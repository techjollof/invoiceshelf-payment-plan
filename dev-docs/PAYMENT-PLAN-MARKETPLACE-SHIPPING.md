# PaymentPlan Marketplace Shipping

**Status:** Reference guide

This document explains how PaymentPlan moves from reviewed module code to a
marketplace-visible module. A GitHub module release and a marketplace listing
are related, but they are not the same thing.

## Summary

PaymentPlan appears in InvoiceShelf's Administration > Modules page only when
the marketplace catalog includes a published `payment-plan` entry.

The current PaymentPlan GitHub workflows create release archives. They do not
publish catalog rows into the marketplace service.

```text
GitHub Release archive exists
        does not automatically mean
Marketplace catalog entry exists
```

## Current Release Package Flow

Use this flow to create a versioned PaymentPlan archive.

1. Finish the feature or fix branch.
2. Promote the branch to `dev`.
3. Promote `dev` to `staging`.
4. Verify staging.
5. Promote `staging` to `main`.
6. Update `module.json` to the intended release version through review.
7. Run **Create PaymentPlan Release** from the `main` branch.

The release workflow creates:

```text
v<version>
PaymentPlan-<version>.zip
```

For beta releases, run **Create PaymentPlan Beta Release** from `main`. It
checks out `staging` and creates:

```text
v<version>-beta.<number>
PaymentPlan-<version>-beta.<number>.zip
```

## Required Marketplace Data

For the module to appear in the host marketplace browser, the marketplace
service must expose a catalog entry and a downloadable release for:

```text
slug: payment-plan
module name: PaymentPlan
version: <version>
channel: stable or insider
state: published
artifact: PaymentPlan-<version>.zip
sha256: <zip checksum>
signature: <signed manifest>
```

The host calls marketplace endpoints shaped like:

```text
GET  /api/marketplace/v1/modules
POST /api/marketplace/v1/modules/payment-plan/releases/<version>/download
```

The release response must include:

```text
success
manifest
signature
key_id
artifact
release_state
yanked_reason
```

## Marketplace Publishing Steps

After the GitHub release archive exists:

1. Download the release archive.
2. Calculate its SHA-256 checksum.
3. Build the marketplace release manifest using `module.json` identity and
   compatibility metadata.
4. Sign the manifest with the marketplace signing key.
5. Upload or attach the archive to the marketplace artifact store.
6. Create or update the marketplace module catalog row for `payment-plan`.
7. Create the release row for the version and channel.
8. Mark the release as `published`.
9. Verify the host can install it from Administration > Modules.

## Verification

In an InvoiceShelf installation pointed at the marketplace:

1. Open:

   ```text
   /admin/administration/modules
   ```

2. Confirm PaymentPlan appears in the list.
3. Open its detail page.
4. Install the release.
5. Confirm the local `modules` table has:

   ```text
   name: PaymentPlan
   slug: payment-plan
   installed: true
   enabled: true
   state: installed
   ```

6. Confirm Administration > Modules now shows installed/enabled state.
7. Confirm the module pages load:

   ```text
   /admin/modules/payment-plan
   /admin/settings/payment-plan
   /admin/administration/settings/payment-plan
   ```

## Current Gap

The repository has workflows for GitHub release packaging:

```text
.github/workflows/release.yml
.github/workflows/release-beta.yml
```

There is currently no PaymentPlan workflow that publishes the release into the
marketplace catalog.

Recommended future workflow:

```text
Publish PaymentPlan to Marketplace
```

It should run after a GitHub release exists and should:

- download the GitHub release archive;
- compute checksum and artifact metadata;
- create and sign the marketplace manifest;
- upload the artifact;
- create or update the marketplace catalog and release records;
- verify the release endpoint can serve the signed release.

## Important Distinction

Local or manually installed modules can be enabled and used, but they do not
reliably appear in Administration > Modules unless the marketplace catalog also
knows about them.

```text
Manual/local module install:
  visible in module pages and company module settings
  not guaranteed in Administration > Modules

Marketplace-published module:
  visible in Administration > Modules
  install/update/uninstall UX is available from the marketplace browser
```
