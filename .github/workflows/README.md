# GitHub Actions CI/CD

## Workflows

### CI Pipeline (`ci.yml`)

Runs on:

- Pull requests to `main` or `develop`
- Pushes to `main` or `develop`
- Manual workflow dispatch

### Release (`release.yml`)

Runs on a `v*` tag: publishes the tagged commit's arm64 image to ghcr.io under
that tag, once the commit has a green CI run.

`ci.yml`, `cleanup-pr-image.yml` and `release.yml` call the shared workflows in
[GunarsK-portfolio/workflows][workflows], whose README lists the jobs.

[workflows]: https://github.com/GunarsK-portfolio/workflows
