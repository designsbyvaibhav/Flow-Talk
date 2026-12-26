# Flow Talk: plan

Status: the first version is built and live. The next version is a draft, below.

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

## Next version: a brainstorming partner

Status: draft, not approved yet. Nothing here is built.

Today you have to give exact instructions, such as "start goes to login". Nobody brainstorms like that. In the next version you say or type whatever you're thinking, and Flow Talk draws it and points out what's missing.

### What we decided

- **Any wording works.** Talk or type naturally, with no set phrases.
- **It helps you think.** It suggests improvements and points out edge cases you've missed.
- **It's proactive.** Suggestions appear without you asking.
- **It can change and remove boxes, not only add them.** Say "actually, drop the guest step" and it does. Undo brings anything back.

### An example

You say: "After checkout, guests fill in their details, but signed-in people skip straight to shipping."

1. It draws Checkout, Guest details and Shipping, with the arrows between them.
2. When you pause, it suggests: "What happens if the address is invalid?"
3. You keep the suggestion, and it becomes part of the flow. Or you dismiss it, and it goes away.

### How suggestions could work

These are proposals to confirm.

- What you say is drawn straight away. Suggestions stay separate until you accept them.
- A suggestion is a faint dotted box on the canvas. Tap to keep it, or swipe it away.
- They wait for a pause, a couple of seconds after you stop, so they never interrupt a thought.
- Two or three at a time at most, with the riskiest gap first. A missing "payment failed" comes before a nice-to-have.
- They look for missing failure paths, dead ends, ways back, and steps that flows of that kind usually have.
- You can also ask "What am I missing?" for a full review.
- If you keep dismissing one kind of suggestion, it stops making it.
- Undo works on everything it draws.

### What it needs

- An AI model to understand free wording and find the gaps.
- A small server, because the key for the AI model can't be kept safely in the browser.
- A usage limit. The site is public and every request costs money.
- A clear note to users that their words and flow are sent to an AI service. Today everything stays in the browser.
- The set phrases keep working without AI, so the app is still usable if the service is down.

### Still to decide

- Who can use the AI features: anyone with the link, or only people you invite?
- Which languages should it understand?
- What monthly cost are you comfortable with?

## Development plan

Status: draft, not approved yet.

Six iterations take us to the ultimate goal. The first is live, so five are left. There are no dates: each one starts when the one before it has passed its test with real users.

### 1. Type set phrases (live)

- **What it has:** boxes, coloured arrows, editing, undo, several flows, autosave and PNG download.
- **Test:** ask designers to sketch a flow they're working on now. Watch without helping.
- **Move on when:** most finish a flow without help, and we know which wordings they tried that didn't work.

### 2. Ready for real work

- **Add:** a way to delete a flow, tidier placement when many arrows meet, a better fit on tablets, and fixes for whatever tripped people up in test 1.
- **Test:** ask them to use it for a real project instead of their usual tool.
- **Move on when:** some come back to it without being asked.

### 3. Say it your way

- **Add:** AI that understands any typed wording, and can add, change and remove boxes. This brings the small server, the usage limit and the note about where people's words go.
- **Test:** give everyone the same flow to describe in their own words. Compare what they meant with what was drawn.
- **Move on when:** the drawing is right, or one small fix away, most of the time.

### 4. A thinking partner

- **Add:** proactive suggestions for gaps and edge cases, keep or dismiss, and "What am I missing?".
- **Test:** count how many suggestions are kept and dismissed. Ask whether any was something they'd have missed.
- **Move on when:** people keep a good share of suggestions, and nobody calls them annoying.

### 5. Talk instead of type

- **Add:** a mic button. Tap, say a thought, and it's drawn.
- **Test:** real rooms, different accents and design jargon. See whether people choose the mic over typing.
- **Move on when:** people can finish a whole flow by voice, and fix mistakes by voice too.

### 6. Think out loud (the ultimate goal)

- **Add:** continuous talking. The flow draws itself as you speak, and suggestions wait for a pause.
- **Test:** a real brainstorm, alone and then with two or more people talking.
- **Done when:** designers finish a brainstorm with a flow they'd share, without having touched the keyboard.

### How to test each time

- Five designers is enough to find the big problems. Keep two or three from the last round and add new ones.
- Give them a task, stay quiet, and note where they pause or get stuck.
- Finish with the same three questions: What was confusing? What did you expect that didn't happen? Would you use this on your next project?
- Fix the biggest problems and check them before starting the next iteration.

### Add when testers ask for them

These don't block the goal, so they can join any iteration.

- Share links, and accounts to open flows on any device.
- Connecting your own AI account, once the usage limit gets in people's way.
- Decision diamonds for questions like "Is logged in?".
