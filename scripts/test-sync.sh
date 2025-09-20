#!/usr/bin/env bash
# scripts/test-sync.sh
set -Eeuo pipefail

# =========================
# Helpers & CLI
# =========================
group()   { echo "::group::$1"; }
endgroup(){ echo "::endgroup::"; }

reset_git_state() {
  git checkout -- . >/dev/null 2>&1 || true
  # Keep any .env* files (root or subfolders) while cleaning other untracked files
  git clean -fd -e ".env*" -e "*/.env*" >/dev/null 2>&1 || true
}

die() {
  echo "❌ $*" >&2
  if [ "${CI:-}" != "true" ]; then
    reset_git_state || true
  fi
  exit 1
}

safeguard_fail() {
  echo "❌ $*" >&2
  exit 1
}

success() {
  echo "✅ $*"
  reset_git_state || true
}

usage() {
  cat <<EOF
Usage: $0 [options]

This script ALWAYS runs a repo preflight first to ensure it's safe to proceed.
If the preflight fails, it exits WITHOUT resetting git state.

Options:
  -g, --groups <names>   Comma-separated list of test groups to run.
                         Available: icons,env,i18n,individual,final
  -l, --list             List available groups and exit
  -h, --help             Show this help
EOF
}

LIST_ONLY=false
SELECTED_GROUPS=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    -g|--groups) IFS=',' read -r -a SELECTED_GROUPS <<< "${2:-}"; shift 2 ;;
    -l|--list) LIST_ONLY=true; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown arg: $1" >&2; usage; exit 1 ;;
  esac
done
ALL_GROUPS=(icons env i18n individual final)
$LIST_ONLY && { printf "%s\n" "${ALL_GROUPS[@]}"; exit 0; }
[[ ${#SELECTED_GROUPS[@]} -eq 0 ]] && SELECTED_GROUPS=("${ALL_GROUPS[@]}")
should_run(){ local n="$1"; for g in "${SELECTED_GROUPS[@]}"; do [[ "$g" == "$n" ]] && return 0; done; return 1; }

# =========================
# Setup
# =========================
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
command -v git >/dev/null 2>&1 || safeguard_fail "git is required"
command -v npm >/dev/null 2>&1 || safeguard_fail "npm is required"
command -v npx >/dev/null 2>&1 || safeguard_fail "npx is required"
trap 'echo "❌ Unexpected error"' ERR
read_if_exists() { [[ -f "$1" ]] && cat "$1" || true; }
ensure_dir() { mkdir -p "$1"; }

validate_json() {
  local file="$1" ctx="$2"
  command -v jq >/dev/null 2>&1 || die "jq is required to validate JSON ($ctx)"
  [[ -f "$file" ]] || return 0
  jq -e '.' "$file" >/dev/null || die "Invalid JSON in $file after $ctx"
}

# =========================
# PREFLIGHT (ALWAYS RUNS; NO RESET ON FAIL)
# =========================
run_preflight() {
  group "Preflight checks"
  [[ -z $(git status --porcelain) ]] || safeguard_fail "Repository has changes that would be overwritten"
  npm run sync || safeguard_fail "npm run sync failed"
  [[ -z $(git status --porcelain) ]] || safeguard_fail "Sync caused unexpected file changes"
  npm run sync || safeguard_fail "Second npm run sync failed"
  [[ -z $(git status --porcelain) ]] || safeguard_fail "Sync is not idempotent"
  echo "✅ Repository is synced and safe to proceed"
  endgroup
}

# =========================
# Group: icons
# =========================
run_icons() {
  group "icons-scripts:sync"
  TMP_ICONS_DIR="$(mktemp -d -t test-icons-XXXXXX)"
  trap 'rm -rf "$TMP_ICONS_DIR" || true' RETURN
  ensure_dir "$TMP_ICONS_DIR/assets/icons"
  cat > "$TMP_ICONS_DIR/assets/icons/TestSync.svg" <<'EOF'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10"/>
</svg>
EOF
  ensure_dir "libs/icons/src/svgs"
  cp "$TMP_ICONS_DIR/assets/icons/TestSync.svg" "libs/icons/src/svgs/"
  npx nx run icons-scripts:sync
  [[ -f "libs/icons/src/lib/__generated__/icons/TestSyncIcon.tsx" ]] || die "TestSyncIcon.tsx not generated"
  grep -q "TestSyncIcon" "libs/icons/src/lib/__generated__/icons/TestSyncIcon.tsx" || die "Generated component missing expected name"
  [[ -f "libs/icons/src/lib/__generated__/index.ts" ]] || die "__generated__/index.ts not found"
  grep -q "TestSyncIcon" "libs/icons/src/lib/__generated__/index.ts" || die "TestSyncIcon not exported in __generated__/index.ts"
  success "icons-scripts:sync tests passed"
  endgroup
}

# =========================
# Group: env  (ALWAYS BACK UP & RESTORE, EVEN ON FAILURE)
# =========================
run_env() {
  group "env-scripts:sync"

  (
    set -Eeuo pipefail

    dev_file=".env.dev.local"
    prod_file=".env.production.local"

    had_dev=false; [[ -f "$dev_file"  ]] && had_dev=true
    had_prod=false; [[ -f "$prod_file" ]] && had_prod=true

    dev_backup="$(read_if_exists "$dev_file")"
    prod_backup="$(read_if_exists "$prod_file")"

    # Create a test workflow file to verify sync functionality
    test_workflow=".github/workflows/test-env-sync.yml"
    test_workflow_backup="$(read_if_exists "$test_workflow")"
    had_test_workflow=false; [[ -f "$test_workflow" ]] && had_test_workflow=true

    restore_env() {
      if $had_dev; then printf "%s" "$dev_backup" > "$dev_file"; else rm -f "$dev_file"; fi
      if $had_prod; then printf "%s" "$prod_backup" > "$prod_file"; else rm -f "$prod_file"; fi
      if $had_test_workflow; then printf "%s" "$test_workflow_backup" > "$test_workflow"; else rm -f "$test_workflow"; fi
    }
    trap restore_env EXIT

    rm -f "$dev_file" "$prod_file"

    # Create a test workflow file with inline env setup placeholder
    ensure_dir ".github/workflows"
    cat > "$test_workflow" <<'EOF'
name: test-env-sync

on:
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v5

      # @generated by "nx run env-scripts:sync" — MANUAL CHANGES TO THIS STEP WILL BE OVERWRITTEN
      - id: setup-env
        name: Configure environment variables
        shell: bash
        run: |
          echo "This should be replaced by sync"
          # @generated end

      - name: Test step
        run: echo "Test completed"
EOF

    # Run sync to generate environment setup
    npx nx run env-scripts:sync

    [[ -f "$dev_file"  ]] || die ".env.dev.local not generated from defaults"
    [[ -f "$prod_file" ]] || die ".env.production.local not generated from defaults"

    echo "CUSTOM_TEST_VAR=custom_value" >> "$dev_file"
    expected_content="$(cat "$dev_file")"

    npx nx run env-scripts:sync
    [[ "$(cat "$dev_file")" == "$expected_content" ]] || die "Overwrote existing .env.dev.local contents"

    # Test that inline environment setup steps are generated in the test workflow file
    [[ -f "$test_workflow" ]] || die "Test workflow file $test_workflow not found"
    grep -q "# @generated by \"nx run env-scripts:sync\"" "$test_workflow" || die "Generated marker not found in $test_workflow"
    grep -q "setup-env" "$test_workflow" || die "setup-env step not found in $test_workflow"
    grep -q "Configure environment variables" "$test_workflow" || die "Configure environment variables step not found in $test_workflow"
    grep -q "printf.*COMPOSE_PROFILES.*vars.COMPOSE_PROFILES" "$test_workflow" || die "Environment variable setup not found in $test_workflow"
    grep -q "printf.*POSTGRES_PASSWORD_SECRET.*secrets.POSTGRES_PASSWORD_SECRET" "$test_workflow" || die "Secret variable setup not found in $test_workflow"
    grep -q "# @generated end" "$test_workflow" || die "Generated end marker not found in $test_workflow"
    
    # Verify the placeholder content was actually replaced
    ! grep -q "This should be replaced by sync" "$test_workflow" || die "Placeholder content was not replaced in $test_workflow"
    
    # Verify environment file creation commands are present
    grep -q "cp.*envfile.*\.env\.dev\.local" "$test_workflow" || die "Dev env file creation not found in $test_workflow"
    grep -q "cp.*envfile.*\.env\.production\.local" "$test_workflow" || die "Prod env file creation not found in $test_workflow"
  )

  success "env-scripts:sync tests passed (env files were backed up and restored, inline workflow steps generated)"
  endgroup
}

# =========================
# Group: i18n  (requires jq; tests do not corrupt JSON)
# =========================
run_i18n() {
  group "i18n-scripts (sync-up & sync-down)"
  command -v jq >/dev/null 2>&1 || die "jq is required for i18n test to avoid corrupting JSON"

  comp_dir="libs/storefront-ui/src/ui/TestSyncComponent"
  ensure_dir "$comp_dir"
  cat > "$comp_dir/TestSyncComponent.en.json" <<'EOF'
{
  "testLabel": "Test Sync Label",
  "testMessage": "This is a test sync message"
}
EOF
  cat > "$comp_dir/TestSyncComponent.es.json" <<'EOF'
{
  "testLabel": "Etiqueta de prueba de sincronización",
  "testMessage": "Este es un mensaje de prueba de sincronización"
}
EOF
  cat > "$comp_dir/TestSyncComponent.tsx" <<'EOF'
export const TestSyncComponent = () => {
  return <div>Test Component</div>;
};
EOF

  en_main="libs/i18n/src/data/en.json"
  comp_en="$comp_dir/TestSyncComponent.en.json"

  # 1) SYNC UP
  npx nx run i18n-scripts:sync-up
  validate_json "$en_main" "i18n-scripts:sync-up"

  # Ensure key path exists after sync-up
  jq -e '.["storefront-ui"].TestSyncComponent.testLabel == "Test Sync Label"' "$en_main" \
    >/dev/null || die "Expected key path not found in en.json after sync-up"

  # 2) Modify en.json safely (atomic write)
  tmp_upd="$(mktemp)"
  jq '.["storefront-ui"].TestSyncComponent.testLabel = "Updated Test Sync Label"' "$en_main" > "$tmp_upd" \
    && mv "$tmp_upd" "$en_main"
  validate_json "$en_main" "local label edit"

  # 3) SYNC DOWN
  npx nx run i18n-scripts:sync-down
  validate_json "$comp_en" "i18n-scripts:sync-down (component)"

  # Verify component received the updated label
  jq -e '.testLabel == "Updated Test Sync Label"' "$comp_en" >/dev/null \
    || die "i18n sync-down failed - updated label not found in component en.json"

  success "i18n-scripts tests passed (label update propagated without corrupting JSON)"
  endgroup
}

# =========================
# Group: individual script execution (no skips; fail if double-run breaks JSON)
# =========================
run_individual() {
  group "Individual Nx targets (run again, and validate JSON)"
  local to_test=("env-scripts:sync" "i18n-scripts:sync-up" "i18n-scripts:sync-down" "icons-scripts:sync")

  for target in "${to_test[@]}"; do
    echo "Testing: npx nx run $target"
    npx nx run "$target" || die "Script failed: $target"

    # After each run, if i18n files exist, ensure they are still valid JSON.
    validate_json "libs/i18n/src/data/en.json" "$target"
    validate_json "libs/i18n/src/data/es.json" "$target"
    validate_json "libs/storefront-ui/src/ui/TestSyncComponent/TestSyncComponent.en.json" "$target"
  done

  echo "✅ All individual Nx targets executed successfully (JSON stayed valid)"
  endgroup
}

# =========================
# Group: final check
# =========================
run_final() {
  group "Final: verify clean git state"
  if [[ -n $(git status --porcelain) ]]; then
    echo "Final git state is not clean - indicates test cleanup issues:"
    git status
    die "Dirty git state at end"
  else
    echo "✅ Final git state is clean"
  fi
  endgroup
  echo "🎉 Selected tests completed successfully!"
}

# =========================
# Execute: ALWAYS run preflight, then selected groups
# =========================
run_preflight
should_run icons      && run_icons
should_run env        && run_env
should_run i18n       && run_i18n
should_run individual && run_individual
should_run final      && run_final
