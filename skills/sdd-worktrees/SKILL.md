---
name: sdd-worktrees
description: Use when sdd-implement sets up the isolated workspace to implement an approved plan — detects an existing worktree or creates one, runs the project's environment setup and checks a clean baseline. Invoked from there; not the entry of a change (that is sdd-propose).
---

<!-- kit: 0312 · sustituye: «Using Git Worktrees» -->
# sdd-worktrees

## Overview

Ensure work happens in an isolated workspace. Prefer your platform's native worktree tools. Fall back to manual git worktrees only when no native tool is available.

<!-- kit: 0312 -->
<!-- kit: incluye user-language -->
Forked from `using-git-worktrees` of superpowers (MIT, see `NOTICE`); the text is the source's, changed only where the kit works differently.

**Core principle:** Detect existing isolation first. Then use native tools. Then fall back to git. Never fight the harness.

<!-- kit: 0312 · sustituye: «start:**…using-git-worktrees» -->
**Announce at start**, in the user's language: "I'm using the sdd-worktrees skill to set up an isolated workspace."

## Step 0: Detect Existing Isolation

**Before creating anything, check if you are already in an isolated workspace.**

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
BRANCH=$(git branch --show-current)
START_HEAD=$(git rev-parse --verify HEAD 2>/dev/null || echo unborn)
printf 'GIT_DIR=%s\nGIT_COMMON=%s\nBRANCH=%s\nSTART_HEAD=%s\n' "$GIT_DIR" "$GIT_COMMON" "$BRANCH" "$START_HEAD"
```

Keep the printed `START_HEAD` (`<START_HEAD>`) visible in case a native tool creates a new worktree in Step 1a.

**Submodule guard:** Before concluding "already in a worktree," verify you are not in a submodule:

```bash
# If this returns a path, you're in a submodule, not a worktree — treat as normal repo
git rev-parse --show-superproject-working-tree 2>/dev/null
```

**If `GIT_DIR != GIT_COMMON` (and not a submodule):** You are already in a linked worktree. Skip to Step 2 (Project Setup). Do NOT create another worktree.

Report with branch state:
- On a branch: "Already in isolated workspace at `<path>` on branch `<name>`."
- Detached HEAD: "Already in isolated workspace at `<path>` (detached HEAD, externally managed). Branch creation needed at finish time."

**If `GIT_DIR == GIT_COMMON` (or in a submodule):** You are in a normal repo checkout.

<!-- kit: 0312 -->
Never implement on `main` without the user's explicit consent.

Has the user already indicated their worktree preference in your instructions? If not, ask for consent before creating a worktree:

> "Would you like me to set up an isolated worktree? It protects your current branch from changes."

Honor any existing declared preference without asking. If the user declines consent, work in place and skip to Step 2.

## Step 1: Create Isolated Workspace

**You have two mechanisms. Try them in this order.**

### 1a. Native Worktree Tools (preferred)

The user has asked for an isolated workspace (Step 0 consent). Do you already have a way to create a worktree? It might be a tool with a name like `EnterWorktree` or `create_worktree`, a `/worktree` command, or a `--worktree` flag. If you do, use it (passing `<START_HEAD>` if the tool accepts a base ref or revision), then verify the base commit before Step 2.

Native tools handle directory placement, branch creation, and cleanup automatically. Using `git worktree add` when you have a native tool creates phantom state your harness can't see or manage.

**Work in the new worktree.** Some tools move your session into it (`EnterWorktree` does); others (`create_worktree`) leave you in your current checkout and return the new path. Run the base check below, Step 2, Step 3, and all of the work in that new worktree path, not in the checkout you started from.

**Verify the base commit before Step 2.** Skip this check if `<START_HEAD>` is `unborn`. A native tool may start the new worktree from the remote default branch instead of `<START_HEAD>`, leaving behind unpushed local commits such as a just-written plan. Run this in the new worktree:

```bash
if [ "$(git rev-parse HEAD)" != "<START_HEAD>" ]; then
    if git merge-base --is-ancestor HEAD "<START_HEAD>"; then
        git merge --ff-only "<START_HEAD>"
    elif ! git merge-base --is-ancestor "<START_HEAD>" HEAD; then
        echo "DIVERGED: worktree=$(git rev-parse --short HEAD) start=<START_HEAD>"
    fi
fi
```

If it prints `DIVERGED:` (or `git merge --ff-only` fails), stop and ask your human partner which commit to build on before resetting anything. Otherwise continue to Step 2.

Only proceed to Step 1b if you have no native worktree tool available.

### 1b. Git Worktree Fallback

**Only use this if Step 1a does not apply** — you have no native worktree tool available. Create a worktree manually using git.

#### Directory Selection

Follow this priority order. Explicit user preference always beats observed filesystem state.

1. **Check your instructions for a declared worktree directory preference.** If the user has already specified one, use it without asking.

2. **Check for an existing project-local worktree directory:**
   ```bash
   ls -d .worktrees 2>/dev/null     # Preferred (hidden)
   ls -d worktrees 2>/dev/null      # Alternative
   ```
   If found, use it. If both exist, `.worktrees` wins.

3. **If there is no other guidance available**, default to `.worktrees/` at the project root.

#### Safety Verification (project-local directories only)

Skip this check if the selected directory is outside the repository (for example, an external path declared in your instructions — `git check-ignore` exits 128 outside the repository).

**MUST verify a project-local directory is ignored before creating the worktree** (substitute the project-local directory selected above, e.g. `.worktrees`):

```bash
git check-ignore -q "<project-local-worktree-dir>/"
```

**If NOT ignored (exit 1):** Add to `.gitignore`, commit the change, then proceed.

**Why critical:** Prevents accidentally committing worktree contents to repository.

#### Create the Worktree

```bash
# Determine path based on chosen location
worktree_path="$LOCATION/$BRANCH_NAME"

git worktree add "$worktree_path" -b "$BRANCH_NAME"
cd "$worktree_path"
```

**Sandbox fallback:** If `git worktree add` fails with a permission error (sandbox denial), tell the user the sandbox blocked worktree creation and you're working in the current directory instead. Then run setup and baseline tests in place.

## Step 2: Project Setup

Auto-detect and run appropriate setup:

```bash
<!-- kit: 0312 · sustituye: «Node.js» -->
# Node.js: the lockfile names the package manager
if [ -f pnpm-lock.yaml ]; then pnpm install --frozen-lockfile
elif [ -f yarn.lock ]; then yarn install --frozen-lockfile
elif [ -f package-lock.json ]; then npm ci
elif [ -f package.json ]; then npm install; fi
<!-- kit: fin -->

# Rust
if [ -f Cargo.toml ]; then cargo build; fi

# Python
if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
if [ -f poetry.lock ] || grep -q '\[tool\.poetry\]' pyproject.toml 2>/dev/null; then poetry install; fi

# Go
if [ -f go.mod ]; then go mod download; fi
```

<!-- kit: 0312 -->
**The worktree's environment** *(if `§Entornos` of `operations.md` exists)*: after the dependencies, run its `env:setup` with the runner it declares; it leaves the `.sdd-env.json` marker in `active`. Every implementer brief says where that marker is (`tests/entorno-worktree-red.md`, F1). Without `§Entornos`, the dependencies are the whole setup.

## Step 3: Verify Clean Baseline

<!-- kit: 0312 · sustituye: «clean: ```bash # Use project-appropriate…npm test /…/ pytest /…test ./... ```…Report failures,» -->
Run tests to ensure workspace starts clean, with the project's closing gate: `Gate de cierre` of `.docs/sdd/steering/operations.md` §Testing; without it, the constitution's. With none declared, say so and ask which command to run: never make one up. It runs as «Running a gate» of `sdd-verify` says, in `git worktree add --detach ../baseline-<id> HEAD`, never in your tree, where your RED tests land (the sandbox fallback aside): Step 2 there, removed when done, red or green (`env:clean` first if `env:setup` ran).

<!-- kit: 0312 -->
**A gate that filters by a base** (`--affected --base <ref>`) runs nothing on a fresh branch and exits 0. Run, without the filter, only its tasks whose inputs —per the tool, `moon task <t>`— include files the spec's Scope or the plan names; the rest go in the report, the `Gate:` line of `sdd-verify`, as `<tarea>: saltada (fuera del Scope de la spec)`. Never report ready from a filter that ran no task; if no task reads the Scope's files (a change only to `.docs/`), name them all skipped, say so, and report ready (`tests/affected-gate-red.md`, w2).

<!-- kit: 0312 -->
**If tests fail:** run it again in a worktree detached at the integration branch, removed likewise. If it fails there too, the red isn't this branch's.
<!-- kit: incluye base-red-debt -->
Then report the failures with that verdict and ask whether to proceed or investigate.

**If tests pass:** Report ready.

### Report

```
Worktree ready at <full-path>
<!-- kit: 0312 · sustituye: «Tests passing (<N> tests, 0 failures)» -->
Gate: `<comando>` → <tarea>: corrió <N>/<M> · <tarea>: saltada (<porqué>)
<!-- kit: fin -->
Ready to implement <feature-name>
```

## Quick Reference

| Situation | Action |
|-----------|--------|
| Already in linked worktree | Skip creation (Step 0) |
| In a submodule | Treat as normal repo (Step 0 guard) |
| Native worktree tool available | Use it (Step 1a) |
| No native tool | Git worktree fallback (Step 1b) |
| `.worktrees/` exists | Use it (verify ignored) |
| `worktrees/` exists | Use it (verify ignored) |
| Both exist | Use `.worktrees/` |
| Neither exists | Check instruction file, then default `.worktrees/` |
| Directory not ignored | Add to .gitignore + commit |
| Permission error on create | Sandbox fallback, work in place |
<!-- kit: 0312 -->
| `§Entornos` of `operations.md` exists | `env:setup` after dependencies (Step 2) |
| Tests fail during baseline | Report failures + ask |
<!-- kit: fin -->
| No package.json/Cargo.toml | Skip dependency install |
| Plan touches multiple repos | Create a matching worktree in each repo, same branch name |

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "I'm obviously not in a worktree — no need to check" | Run Step 0. Harness-created isolation and submodules both fool eyeballing; the detection commands settle it. |
| "`git worktree add` is quicker than hunting for a native tool" | A native tool (e.g. `EnterWorktree`) owns placement, branching, and cleanup. Bypassing it is the #1 mistake — it creates phantom state your harness can't see or manage. |
| "The worktree directory is surely ignored already" | Run `git check-ignore`. An unignored worktree directory commits the whole tree into the repo. |
| "Any directory name works" | Explicit instructions beat an existing project-local directory, which beats the `.worktrees/` default. |
<!-- kit: 0312 · sustituye: «your human partner's» -->
| "The workspace is fresh — baseline tests can wait" | A dirty baseline makes every later failure ambiguous. Run the tests now; proceeding past failures is the user's call. |
<!-- kit: fin -->
