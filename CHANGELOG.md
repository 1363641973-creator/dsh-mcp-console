# Changelog

## 1.2.0

- **Add and edit open in a modal dialog**: a titled sheet over a dimmed backdrop with a
  scrollable body, the inline error on the left of the footer, and the actions on the right.
  Escape and backdrop clicks warn once before discarding a changed draft; Tab stays inside
  the dialog; focus returns to the opener when it closes.
- **Fill a missing credential from the console**: an entry whose `${credential:NAME}` has no
  stored value shows a warning with a **Fill in credential** action, which writes the value
  through the credentials Remote (never into the plugin configuration) and restarts just the
  servers parked on that reference. The value is masked, never read back.

## 1.1.0

- **Sidebar entry**: the console is also a first-level page under the sidebar's panel list,
  with its own page frame, and the Plugins tab shares the same implementation.
- The primary action is the black button of the theme rather than the brand color.

## 1.0.0

- First release: an MCP tab on the Plugins page that lists the managed servers with live
  status, and adds, edits, enables, disables, restarts, probes, and removes them.
- A server directory (filesystem, knowledge-graph memory, web fetch, sequential thinking,
  GitHub) that fills the form before you save.