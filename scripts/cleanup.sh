#!/bin/bash

# ensure correct file ownership
sudo chown -R $(id -u):$(id -g) .

# List of top-level excluded ignored directories
EXCLUDE_DIRS=("node_modules" ".husky")

# Step 1: Find all ignored files (untracked + ignored)
ignored_files=$(git ls-files --others -i --exclude-standard)

# Step 2: Filter out files inside excluded directories
filtered_files=()
for file in $ignored_files; do
  skip=false
  for exclude in "${EXCLUDE_DIRS[@]}"; do
    if [[ "$file" == "$exclude"* ]]; then
      skip=true
      break
    fi
  done
  if [ "$skip" = false ]; then
    filtered_files+=("$file")
  fi
done

# Step 3: Delete filtered ignored files
if [ ${#filtered_files[@]} -eq 0 ]; then
  echo "No ignored files to delete (after exclusions)."
else
  echo "Deleting ignored files (excluding node_modules and .husky):"
  printf '%s\n' "${filtered_files[@]}"
  rm -f "${filtered_files[@]}"
fi

# Step 4: Delete any empty directories left behind
echo "Removing empty directories..."
find . -type d -empty -not -path "./.git/*" -not -path "./.git" -delete

echo "Done."
