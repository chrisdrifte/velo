#!/usr/bin/env bash

set -Eeuo pipefail

# --- Helpers ---
group()   { echo "::group::$1"; }
endgroup(){ echo "::endgroup::"; }

# Reset git state to clean working directory
reset_git_state() {
  git checkout -- . 2>/dev/null || true
  git clean -fd 2>/dev/null || true
}

# Exit with error message
error_exit() {
  echo "❌ $1"
  reset_git_state
  exit 1
}

# --- Paths ---
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

group "Test 1: File Change Detection - Verify sync is idempotent"
echo "Running sync and checking for unexpected file changes..."
npm run sync
if [[ -n $(git status --porcelain) ]]; then
  echo "❌ Sync caused unexpected file changes when repository should already be synced"
  git status
  git diff
  exit 1
fi
echo "✅ Sync is idempotent - no file changes detected"
endgroup

group "Test 2a: Functional Testing - Icons (Add test SVG → verify React component)"
echo "Testing icons-scripts functionality..."

# Create a test SVG file
mkdir -p /tmp/test-icons/assets/icons
cat > /tmp/test-icons/assets/icons/TestSync.svg << 'EOF'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10"/>
</svg>
EOF

# Copy test SVG to svgs directory where icons-scripts expects them
cp /tmp/test-icons/assets/icons/TestSync.svg libs/icons/src/svgs/

# Run icons sync
npx nx run icons-scripts:sync

# Verify React component was generated
if [[ ! -f "libs/icons/src/lib/__generated__/icons/TestSyncIcon.tsx" ]]; then
  echo "❌ Icons sync failed - TestSyncIcon.tsx not generated"
  exit 1
fi

# Verify component contains expected content
if ! grep -q "TestSyncIcon" "libs/icons/src/lib/__generated__/icons/TestSyncIcon.tsx"; then
  echo "❌ Generated component doesn't contain expected TestSyncIcon name"
  exit 1
fi

# Verify component is exported
if ! grep -q "TestSyncIcon" "libs/icons/src/lib/__generated__/index.ts"; then
  echo "❌ TestSyncIcon not exported in index.ts"
  reset_git_state
  exit 1
fi

echo "✅ Icons sync works correctly - React component generated and exported"

# Reset state after test
reset_git_state
endgroup

group "Test 2b: Functional Testing - Environment (Generate .env files from zod defaults)"
echo "Testing env-scripts functionality..."

# Backup existing .env files if they exist
if [[ -f ".env.dev.local" ]]; then
  cp .env.dev.local .env.dev.local.backup
fi
if [[ -f ".env.production.local" ]]; then
  cp .env.production.local .env.production.local.backup
fi

# Remove .env files to test generation from defaults
rm -f .env.dev.local .env.production.local

# Run env sync - should generate files from zod defaults
npx nx run env-scripts:sync

# Verify .env.dev.local was generated
if [[ ! -f ".env.dev.local" ]]; then
  echo "❌ Env sync failed - .env.dev.local not generated from defaults"
  reset_git_state
  exit 1
fi

# Verify .env.production.local was generated  
if [[ ! -f ".env.production.local" ]]; then
  echo "❌ Env sync failed - .env.production.local not generated from defaults"
  reset_git_state
  exit 1
fi

# Verify files contain expected default values from schema
if ! grep -q "COMPOSE_PROJECT_NAME=velo" .env.dev.local; then
  echo "❌ Env sync failed - default COMPOSE_PROJECT_NAME not found in .env.dev.local"
  reset_git_state
  exit 1
fi

if ! grep -q "POSTGRES_USER=velo" .env.production.local; then
  echo "❌ Env sync failed - default POSTGRES_USER not found in .env.production.local"
  reset_git_state
  exit 1
fi

# Test that existing files are NOT overwritten
echo "CUSTOM_TEST_VAR=should_not_be_overwritten" >> .env.dev.local
original_content=$(cat .env.dev.local)

# Run env sync again
npx nx run env-scripts:sync

# Verify file was not overwritten
if [[ "$(cat .env.dev.local)" != "$original_content" ]]; then
  error_exit "Env sync incorrectly overwrote existing .env.dev.local file"
fi

# Verify setup-env.yml was generated and contains expected variables
if [[ ! -f ".github/workflows/_setup-env.yml" ]]; then
  error_exit "Env sync failed - _setup-env.yml not generated"
fi

# Verify expected schema variables are in the workflow (not custom test vars)
if ! grep -q "COMPOSE_PROJECT_NAME=" ".github/workflows/_setup-env.yml"; then
  error_exit "Env sync failed - COMPOSE_PROJECT_NAME not found in _setup-env.yml"
fi

if ! grep -q "POSTGRES_USER=" ".github/workflows/_setup-env.yml"; then
  error_exit "Env sync failed - POSTGRES_USER not found in _setup-env.yml"
fi

echo "✅ Env sync works correctly - files generated from defaults and existing files preserved"

# Restore original .env files if they existed
if [[ -f ".env.dev.local.backup" ]]; then
  mv .env.dev.local.backup .env.dev.local
else
  rm -f .env.dev.local
fi
if [[ -f ".env.production.local.backup" ]]; then
  mv .env.production.local.backup .env.production.local
else
  rm -f .env.production.local
fi

# Reset any other changes
reset_git_state
endgroup

group "Test 2c: Functional Testing - i18n (Add translation → verify JSON file changes)"
echo "Testing i18n-scripts functionality..."

# Create a test translation file in a UI component
mkdir -p libs/storefront-ui/src/ui/TestSyncComponent
cat > libs/storefront-ui/src/ui/TestSyncComponent/TestSyncComponent.en.json << 'EOF'
{
  "testLabel": "Test Sync Label",
  "testMessage": "This is a test sync message"
}
EOF

# Create corresponding Spanish translation file (required by the sync system)
cat > libs/storefront-ui/src/ui/TestSyncComponent/TestSyncComponent.es.json << 'EOF'
{
  "testLabel": "Etiqueta de prueba de sincronización",
  "testMessage": "Este es un mensaje de prueba de sincronización"
}
EOF

# Create corresponding component file
cat > libs/storefront-ui/src/ui/TestSyncComponent/TestSyncComponent.tsx << 'EOF'
export const TestSyncComponent = () => {
  return <div>Test Component</div>;
};
EOF

# Run i18n sync up
npx nx run i18n-scripts:sync-up

# Verify translation was synced to main i18n file
if [[ -f "libs/i18n/src/data/en.json" ]]; then
  if ! grep -q "testLabel" "libs/i18n/src/data/en.json"; then
    echo "❌ i18n sync-up failed - testLabel not found in en.json"
    reset_git_state
    exit 1
  fi
  
  if ! grep -q "Test Sync Label" "libs/i18n/src/data/en.json"; then
    echo "❌ i18n sync-up failed - test label value not found in en.json"
    reset_git_state
    exit 1
  fi
else
  echo "❌ i18n sync-up failed - en.json not generated"
  reset_git_state
  exit 1
fi

echo "✅ i18n sync-up works correctly - translations aggregated to main file"

# Test sync-down: modify main i18n file and verify it syncs down to component
echo "Testing i18n sync-down functionality..."

# Backup the current en.json file
cp "libs/i18n/src/data/en.json" "libs/i18n/src/data/en.json.backup"

# Add a test translation to the main file using jq if available, otherwise sed
if command -v jq >/dev/null 2>&1; then
  echo '{"syncDownTest": "This should sync down"}' | jq -s '.[0] + .[1]' "libs/i18n/src/data/en.json" - > /tmp/merged.json
  mv /tmp/merged.json "libs/i18n/src/data/en.json"
else
  # Fallback: add to end of JSON (assumes valid JSON structure)
  sed -i 's/}$/,"syncDownTest":"This should sync down"}/' "libs/i18n/src/data/en.json"
fi

# Run i18n sync down
npx nx run i18n-scripts:sync-down

# Verify translation synced down to component files
found_sync_down=false
if find libs/storefront-ui/src -name "*.en.json" -exec grep -l "syncDownTest" {} \; | head -1; then
  found_sync_down=true
fi

if [[ "$found_sync_down" == "true" ]]; then
  echo "✅ i18n sync-down works correctly - translations distributed to component files"
else
  echo "❌ i18n sync-down failed - syncDownTest not found in component files"
  reset_git_state
  exit 1
fi

# Reset state after test
reset_git_state
endgroup

group "Test 3: Snapshot Testing - Verify generated file structure"
echo "Testing generated file structure consistency..."

# Check that expected generated files exist and have reasonable content
expected_files=(
  "libs/i18n/src/index.ts"
  "libs/icons/src/index.ts"
)

for file in "${expected_files[@]}"; do
  if [[ ! -f "$file" ]]; then
    echo "❌ Expected generated file missing: $file"
    exit 1
  fi
  
  if [[ ! -s "$file" ]]; then
    echo "❌ Expected generated file is empty: $file"
    exit 1
  fi
done

echo "✅ Generated file structure is consistent"
endgroup

group "Test 4: Idempotency Testing - Verify double sync produces no changes"
echo "Testing sync idempotency..."

# Run sync first time
npm run sync

# Verify no changes
if [[ -n $(git status --porcelain) ]]; then
  echo "❌ First sync run caused unexpected changes"
  git status
  exit 1
fi

# Run sync second time
npm run sync

# Verify still no changes
if [[ -n $(git status --porcelain) ]]; then
  echo "❌ Second sync run caused changes - sync is not idempotent"
  git status
  git diff
  exit 1
fi

echo "✅ Sync is idempotent - double execution produces no changes"
endgroup

group "Test 5: Individual Script Execution"
echo "Testing individual script execution..."

# Test each script can run independently without errors
scripts=("env-scripts:sync" "i18n-scripts:sync-up" "i18n-scripts:sync-down" "icons-scripts:sync")

for script in "${scripts[@]}"; do
  echo "Testing: npx nx run $script"
  if ! npx nx run "$script"; then
    echo "❌ Script failed: $script"
    exit 1
  fi
done

echo "✅ All individual scripts execute successfully"
endgroup

group "Final: Verify clean final state"
if [[ -n $(git status --porcelain) ]]; then
  echo "Final git state is not clean - this indicates test cleanup issues:"
  git status
  exit 1
else
  echo "✅ Final git state is clean"
fi
endgroup

echo "🎉 All sync script tests passed successfully!"