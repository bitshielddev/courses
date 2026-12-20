// Lean's ordinary diagnostics do not include successful proof steps. For "Show goals" only,
// ask Lean to report the goals it recorded when elaborating the first tactic on each line.
// This runs on a separate copy. Its diagnostics never determine whether the draft passed.
window.CLeanGoals = (() => {
  'use strict';

  const imports = 'import Lean.Elab.Command\nimport Lean.Elab.InfoTree.Util\n';
  const report = `open Lean Elab in
run_cmd do
  Command.addLinter { name := \`lab.goals, run := fun _ => do
    for tree in ← getInfoTrees do
      discard <| tree.foldInfoM (init := ([] : List Nat)) fun ctx info seen => do
        if let .ofTermInfo term := info then
          if term.stx.isOfKind \`\`Lean.Parser.Term.sorry && (term.stx.getPos? true).isSome then
            let ty ← term.runMetaM ctx do Meta.ppExpr (← Meta.inferType term.expr)
            logInfoAt term.stx (.tagged \`lab.expected m!"{ty}")
        let .ofTacticInfo t := info | return seen
        let some p := t.stx.getPos? true | return seen
        let line := (ctx.fileMap.toPosition p).line
        if seen.contains line then return seen
        let goals ← ({ ctx with mctx := t.mctxBefore }).ppGoals t.goalsBefore
        logInfoAt t.stx (.tagged \`lab.goals m!"{goals}")
        return line :: seen }
`;

  async function read(source) {
    // Keep the lab's imports first, including algebra's required Mathlib header. Mathlib
    // already imports the Lean modules we need, so its header snapshot remains usable.
    // Mask comments for the scan, retaining offsets into the original source.
    const masked = source.replace(/\/-[\s\S]*?-\/|--[^\n]*/g, text => text.replace(/[^\n]/g, ' '));
    const prefix = masked.match(/^(?:\s*(?:module|prelude|(?:public\s+)?import)\b[^\n]*\n)*/)[0];
    const header = source.slice(0, prefix.length);
    const extra = (window.CLean.profile === 'lean-intro-algebra' ? '' : imports) + report;
    const shift = extra.split('\n').length - 1;
    const annotated = header + extra + source.slice(header.length);
    if (new TextEncoder().encode(annotated).length > 128 * 1024) throw new Error('This file is too large to inspect goals.');
    const answer = await window.CLean.check(annotated);
    const goals = [];
    for (const message of answer.messages) {
      if (!['lab.goals', 'lab.expected'].includes(message.kind) || message.severity !== 'information') continue;
      const line = message.line - shift;
      if (line > 0) goals.push({ line, column: message.column, kind: message.kind, text: message.text.trim() });
    }
    if (answer.status === 'timeout') throw new Error('Lean ran out of time while looking up goals.');
    if (!goals.length) throw new Error('Lean found no proof steps or holes to inspect.');
    return { goals, truncated: answer.truncated };
  }

  return { read };
})();
