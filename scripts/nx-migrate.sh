#!/usr/bin/env bash
set -euo pipefail

BASE_BRANCH="${GITHUB_BASE_REF:-main}"
DO_RESET="false"
DO_PUSH="false"
CI_MODE="false"
EXPLICIT_VERSION=""
COMMIT_MSG=""
HEAD_SHA=""
DETECTED_VERSION=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --base) BASE_BRANCH="$2"; shift 2 ;;
    --reset) DO_RESET="true"; shift ;;
    --push) DO_PUSH="true"; shift ;;
    --ci) CI_MODE="true"; shift ;;
    --version) EXPLICIT_VERSION="$2"; shift 2 ;;
    --commit-message) COMMIT_MSG="$2"; shift 2 ;;
    *) echo "Unknown arg: $1" >&2; exit 2 ;;
  esac
done

get_nx_ver_from_pkgjson() {
  jq -r '.devDependencies.nx // .dependencies.nx // empty' | sed 's/^[^0-9]*//'
}

pre_install() { if [[ "${CI_MODE}" == "true" ]]; then npm ci; else npm install; fi; }
post_install() { npm install; }

[[ "${CI_MODE}" == "true" ]] && export CI=1 || true

echo "==> Base branch: ${BASE_BRANCH}"
git fetch origin "${BASE_BRANCH}:${BASE_BRANCH}" || true

if [[ -n "${EXPLICIT_VERSION}" ]]; then
  DETECTED_VERSION="${EXPLICIT_VERSION}"
  echo "==> Using explicit Nx version: ${DETECTED_VERSION}"
else
  OLD_VER="$(git show "origin/${BASE_BRANCH}:package.json" | get_nx_ver_from_pkgjson || true)"
  NEW_VER="$(cat package.json | get_nx_ver_from_pkgjson || true)"
  if [[ -n "${NEW_VER}" && "${OLD_VER}" != "${NEW_VER}" ]]; then
    DETECTED_VERSION="${NEW_VER}"
    echo "==> Detected Nx bump: ${OLD_VER:-<none>} -> ${DETECTED_VERSION}"
  else
    DETECTED_VERSION="latest"
    echo "==> No Nx bump detected; defaulting to: ${DETECTED_VERSION}"
  fi
fi

if [[ "${DO_RESET}" == "true" ]]; then
  HEAD_SHA="$(git rev-parse HEAD)"
  echo "==> Resetting to before Dependabot commit"
  git reset --hard HEAD^
fi

echo "==> Installing deps (pre-migration)"
pre_install

echo "==> Planning Nx migration to ${DETECTED_VERSION}"
if [[ "${CI_MODE}" == "true" ]]; then
  npx --yes nx migrate "${DETECTED_VERSION}"
else
  npx nx migrate "${DETECTED_VERSION}"
fi

echo "==> Applying planned changes & lockfile"
post_install

echo "==> Running Nx migrations"
if [[ "${CI_MODE}" == "true" ]]; then
  npx --yes nx migrate --run-migrations --yes || npx --yes nx migrate --run-migrations
else
  npx nx migrate --run-migrations
fi

if [[ -z "${COMMIT_MSG}" ]]; then COMMIT_MSG="chore(nx): apply Nx migration to v<detected>"; fi
COMMIT_MSG="${COMMIT_MSG//<detected>/${DETECTED_VERSION}}"

git config user.name "github-actions[bot]" || true
git config user.email "github-actions[bot]@users.noreply.github.com" || true
git add -A
git diff --cached --quiet || git commit -m "${COMMIT_MSG}"

if [[ "${DO_RESET}" == "true" ]]; then
  echo "==> Cherry-picking ${HEAD_SHA}"
  set +e
  git cherry-pick "${HEAD_SHA}"
  CHERRY_STATUS=$?
  set -e
  if [[ ${CHERRY_STATUS} -ne 0 ]]; then
    echo "Resolve conflicts preferring migrated state"
    git checkout --theirs package.json || true
    git add -A
    git cherry-pick --continue || true
  fi
fi

if [[ "${DO_PUSH}" == "true" ]]; then
  git push --force-with-lease
fi

echo "==> Done."
