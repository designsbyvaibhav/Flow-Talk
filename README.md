# Flow Talk

Type a sentence, get a user flow. `start goes to login` adds two boxes joined by an arrow.

- **Reuse:** a box that already exists is reused, ignoring upper and lower case.
- **Labels:** `login goes to home if success` puts "success" on the arrow.
- **Chains:** `start goes to login goes to home`. `leads to` and `->` work too.
- **Colours:** arrows are coloured from the words in their label. Select an arrow to change its colour.
- **Editing:** double-click a box to rename it, drag to move it, and press Delete to remove it. Undo is Ctrl+Z or Cmd+Z.
- **Saving:** flows are kept in your browser. Download PNG saves the open flow as a picture.

See [PLAN.md](PLAN.md) for the decisions behind it and what comes next.

## Run it

```sh
npm install
npm run dev
```

`npm test` runs the tests and `npm run build` makes a production build in `dist/`.
