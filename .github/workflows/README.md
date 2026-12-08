# GitHub Actions CI/CD

## Workflows

### CI Pipeline (`ci.yml`)

Runs on:

- Pull requests to `main` or `develop`
- Pushes to `main` or `develop`
- Manual workflow dispatch

`ci.yml` and `cleanup-pr-image.yml` call the shared workflows in
[GunarsK-portfolio/workflows][workflows], whose README lists the jobs.

[workflows]: https://github.com/GunarsK-portfolio/workflows
