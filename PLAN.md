# Flow Talk: plan

Status: approved. The first version is built.

## Ultimate goal

Voice first: designers talk continuously and the diagram draws itself as they speak.

## Who it's for

Designers sketching user flows.

## First version

- Built with React and React Flow.
- A list of flows on the left, a canvas in the middle and a text box at the bottom.
- Typing only. "start goes to login" adds two boxes joined by an arrow.
- If a box already exists, it is reused.
- Labels on arrows: "login goes to home if success" puts "success" on the arrow.
- Fixing mistakes: an undo button, plus editing on the canvas. Double-tap a box to rename it, drag boxes to move them, and select a box or arrow to delete it.
- Autosave: all flows are still there when the app is reopened in the same browser.
- Export: download the open flow as a PNG.
- Several flows: a list on the left shows every flow, like a list of chats. "New flow" starts an empty one.
- No server and no login.

## Look and feel

- Clean and modern, with plenty of white space.
- Layout inspired by the Claude Code desktop app: flows on the left, canvas in the middle, text box at the bottom.
- Cleanliness inspired by Linear, without copying it.
- White boxes with one sharp corner, like a speech bubble.
- Colour only on arrows and their labels. Boxes stay white.
- Nothing extra on the canvas: no zoom buttons, colour key or library credit.
- Arrows run from the middle of one box to the middle of the next, as in design 7.

### Arrow colours

The app picks the colour from the words in the label. Select an arrow to change its colour.

| Meaning | Look | Example words |
| --- | --- | --- |
| Success | Solid green, tick | success, valid, approved, verified, signed in |
| Failed | Dashed red, cross | failed, error, invalid, declined, denied, timed out |
| Waiting | Dotted amber, clock | waiting, pending, processing, in review |
| Different route | Long-dashed blue, fork | guest, skip, optional, instead |
| Anything else | Solid grey | no label, or words the app doesn't know |

## Later

1. A mic button: say a sentence, check it in the text box, then add it.
2. Decision diamonds for questions like "Is logged in?".
3. Typed commands such as "rename login to sign in" and "delete home", which voice will need.
4. Accounts and share links.
5. Voice first (the ultimate goal above).
