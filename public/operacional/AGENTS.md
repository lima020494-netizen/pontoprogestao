- Compose document modules through `reports.nucleo` with injected shell dependencies and global delegates; this preserves one calculation engine and existing handlers.
- Matrix chips map to canonical schedule types and retain configured hours; this avoids inventing shift durations or changing payroll calculations.
- Reuse the existing schedule record when a period overlaps; this prevents duplicate per-day entries from shadowing edits.
- Derive executive presence, sector rates and trends from loaded daily schedules/punches, paginate the team at 15/20 rows and open monthly fiscal reports only on demand; this avoids duplicate monthly work and new polling.
- Authorized compensation is derived once from schedule JSON with captured nominal minutes, never a second occurrence/punch; legacy rest stays neutral.
- Pending schedule/audit snapshots use an account-scoped IndexedDB outbox with local fallback, flushed before reads to preserve offline edits on failure.
- Analytical PDF models reuse filtered report data and shared document generators; this prevents screen/export divergence.
- Manual input resolves civil dates in canonical slot order against existing punches before using the original audited queue; this preserves overnight association without rewriting fiscal punches.
- Employee autocomplete mounts through one shared observer while retaining legacy field IDs; this keeps existing sheet/bank/report handlers compatible.- The manager overview/avatar menu module (gestor.visaoMovel) is read-only and navigates via delegated data-mv clicks; it never writes punches, bank or audit and keeps the inline handler count stable.

- Employee meal-break duration lives in `intervalo_duracao_min` (null = company default) via `gestor.intervaloRefeicao`; it only feeds analytical reports/1-on-1 and never touches tiposDo, preAssinalado, jornada or bank.
- The employee portal/monthly link module (`portal.colaborador`) composes through `reports.nucleo` and keeps legacy delegates; it reuses shared sheet/PDF results and never reimplements tokens, calculations, offline punches or synchronization.

- Employee/period changes reuse read-only legacy render handlers through gestor.colaboradores delegation; async views guard request generation and element identity to prevent stale selections. Explicit saves and exports remain user actions.
