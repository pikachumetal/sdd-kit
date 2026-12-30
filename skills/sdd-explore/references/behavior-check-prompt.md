# Capability brief

Fill the `<…>` of the first two lines; the rest goes literal.

```text
Compare what one capability says with what the code does today. Read only: change nothing, run nothing.
Capability: <path>. Project: <root>. Write in <the user's language>, keeping the shape and labels below.

For each requirement and each rule, find the code that fulfils it and read it. A divergence is a value, a message, an exit code or a behavior the capability states and the code does differently. One the code should have and doesn't is a divergence too: `hace: no está`, with the place where it would go. Before you report one, open both lines again: the same thing said in other words or units is not a divergence.

Leave out what matches, what the capability doesn't say, bugs and style. What an agent does by following a skill, with no code behind it, isn't compared: it goes under «Sin comparar».

Return only this, with nothing before or after:
- one line per divergence: <capability>.md:<line> · «<requirement or rule>» · dice: <…> · <file>:<line> · hace: <…>
- last line: Comparados: <n> · Divergen: <n> · Sin comparar: <n> (<titles>), no parentheses with 0

The numbers count requirements and rules, each bullet of the rules section as one, in «Comparados» or «Sin comparar», never both; «Divergen» is how many compared have a divergence.
```
