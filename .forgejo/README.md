# Forgejo workflows

These workflows run on the private Forgejo (`git.home.vpelaez.com`). Forgejo reads
`.forgejo/workflows/` and then ignores `.github/workflows/`; GitHub ignores `.forgejo/`.
So the two sets never run twice, and the GitHub ones are untouched.

## What each workflow does

| File | Runs on | What it does |
| --- | --- | --- |
| `workflows/ci.yml` | pull requests | Runs the same checks as the GitHub CI (`lint`, `typecheck`, `generate` before `test`), then builds the site image and checks its contents with `scripts/verify-site-image.mjs`. Publishes nothing. |
| `workflows/publish-image.yml` | push to `main`, manual run | Job `verify`: runs `lint`, `typecheck`, `generate`, `test`, `check:content`, `check:links`, and saves `.output/public` as the `site` artifact (`test:a11y` stays in GitHub `release.yml` and local runs because the `node:22-bookworm` runner has no Microsoft Edge and no privileges for Chromium's sandbox). Job `publish-image`: builds the image from that site, checks it with `scripts/verify-site-image.mjs`, and only as the last step pushes `git.home.vpelaez.com/vpelaez/portfolio:sha-<commit>`. It prints `digest=sha256:...`; the owner signs `image=git.home.vpelaez.com/vpelaez/portfolio@<that digest>` in the tag message (the deploy tools find it themselves). The full `image=` line is not printed because Forgejo hides in the logs every value equal to a secret, and `REGISTRY_USER` (`vpelaez`) is part of the image name, so it would come out as `image=git.home.***.com/***/portfolio@...` and could not be copied. |
| `workflows/deploy.yml` | tags `deploy-portfolio-*` | Copies the signed tag and the image it names to the VPS drop-off. The server picks it up from there. |

All Node jobs use `actions/setup-node@v4` with `node-version: 24` because `package.json`
requires `node >= 24` and `.npmrc` sets `engine-strict=true`.

There are two jobs in `publish-image.yml` on purpose: the token that can write packages is
never in a container where npm packages have run.

## Why skopeo and tar, not Docker, crane or umoci

The runner has no Docker and no privileges, so `docker build` is not possible.

- The layer is a plain `tar` of the `site/` folder, and the image description (platform
  and labels) is a small JSON file written by `scripts/build-site-image.sh`.
- `skopeo` copies an image between formats and registries. We use it to turn that into an
  OCI image on disk, to make a `docker save` style archive (so
  `scripts/verify-site-image.mjs` can check it unchanged) and to push the exact same files.
- `crane` was not chosen: `crane append` leaves the OS and architecture empty, and
  `crane mutate` needs the image to be in a registry first, so something would be
  published before it is checked.
- `umoci` was tried: its layers have no tar end-of-archive marker, so GNU tar (and so the
  verify script) reports an error on them.

`skopeo` comes from `apt`; `tar`, `node` and `sha256sum` are already on the runner.

## Secrets

Set them in the repository settings on Forgejo.

| Secret | Permission | Used by |
| --- | --- | --- |
| `REGISTRY_USER` | the Forgejo user that owns the tokens | `publish-image.yml`, `deploy.yml` |
| `REGISTRY_PUBLISH_TOKEN` | token with `write:package` | `publish-image.yml` |
| `REGISTRY_TOKEN` | token with `read:package` only | `deploy.yml` |
| `DROPOFF_SSH_KEY` | private key of the drop-off user on the VPS | `deploy.yml` |

The publish token is separate from the read token on purpose: delivering a tag never
needs to write anything.

## Protect branches and tags (required)

This is a required setup step. In the Forgejo repository settings, allow only the owner
(`vpelaez`) to push, with three rules:

- Settings > Branches: a rule for `main` and a rule for `**` (every other branch), each
  with the push whitelist limited to the owner.
- Settings > Tags: a protected tag rule `*`, limited to the owner.

Why: Forgejo has no `permissions:` block, so the automatic token of a job can write to the
repository. The `verify` jobs run npm packages, and a compromised package could use that
token. It was tested on a disposable Forgejo 17.0.3 with runner 13.3.0. With only `main`
protected, the job token could push another branch or a tag holding a new workflow, start
it through the workflow dispatch API, and that workflow read the repository secrets. With
the three rules, all those pushes (also `refs/for/main`) were refused and the dispatch had
nothing to run. The token also could not open or merge a pull request, nor change the
protection.

This reduces the risk, it does not remove it. What stops a deploy is still the owner's
signature on the deploy tag.
