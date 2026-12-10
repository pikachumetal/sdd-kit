export interface BriefInput {
  id: string;
  spec: string;
  plan: string | null;
  ledger: string;
  tasks: string;
}

export function reviewSessionBrief({ id, spec, plan, ledger, tasks }: BriefInput): string {
  const planLine = plan === null ? '' : ` Plan: ${plan}.`;
  return [
    `You are the review session of feature ${id}: a fresh Claude Code session that the main thread opened with \`sdd review session\`. Spec: ${spec}.${planLine} Tasks: ${tasks} (your lines go there, creating it if missing). Ledger: ${ledger}.`,
    'Invoke `sdd-kit:sdd-validate` with `Skill` and run its steps 1 to 3 here: the closing gate, the script walked by you, and the final review with its single closing (fix pass and re-review). `sdd review session` answers 3 in this session: you are that session.',
    'Dispatch the axes and the re-review in the foreground, in one message: in `claude -p` a background dispatch ends the session without a result.',
    "After the review's closing, write, uncommitted, `walkthrough.md` without the verification or the time, and the delta merged into `capabilities/` with the `sdd capability merge` of step 3 of `sdd-archive`.",
    'Do not record the validation, do not invoke `sdd-archive`, do not merge or push: the main thread closes. A question for the dev-lead, a scope brake or a deviation (a fix that changes the spec) goes in your report, the deviation\'s fix uncommitted, and you end there.',
    'End with your report: the `Gate:` line, the script walked, the `Revisión final:`, `Pasada de fix:` and `Re-revisión:` lines, the rulings, the deferred minors, what is «no verificado», what is `sin revisar`, and what you hand back.',
  ].join(' ');
}
