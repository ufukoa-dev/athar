<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- UI is Arabic RTL (`dir="rtl"` on html); numbers use the `num` utility (mono, LTR-isolated). Why: mixed Arabic text with financial figures.
- Design tokens only (src/styles.css): monochrome paper/charcoal plus `gain` and `gold` accents; display font Amiri via `font-display`. Why: Zen minimal identity.
- Subscriber data lives in `workspace_records` (kind + validated JSON, schemas in src/lib/saas/domain.ts), readable only by its owner with an active subscription. Why: strict per-account isolation, Master never sees workspace data.
- Master role is granted by a database trigger to the confirmed owner email only; roles live in `user_roles`, never profiles. Why: prevent privilege escalation.
- Accounts are created only by the Master via server functions using the admin client; public sign-up is disabled. Why: invitation-only SaaS.
- Protected pages live under src/routes/_authenticated (client-only guard); subscribers use /app, Master uses /admin, inactive subscribers see /subscription. Why: owner creates accounts, users never self-sign-up.
