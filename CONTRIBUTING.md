# Contributing

The most useful contribution is a **correction with a source**. If a place, a date or a building is wrong, open an issue with the
place, what the card says, what it should say, and the publication and page. Medievalists especially welcome.

## The rule that shapes everything

Every place has a card with its sources and two levels of certainty, on the position and on the shape; **What is certain**
(C) colours the model by them. What was not checked says **[da verificare]**, and what the sources dispute says so. A
change that makes the city prettier and less honest is not merged.

## Run and test

```bash
npm ci
npm run dev          # then open http://localhost:5216
npm run build
npm run verifica     # every place reachable, every scene walkable
```

CI runs the last two. Code comments and commit messages are in Italian; issues and pull requests can be in English or
Italian.

## Where the source lives

This repository is the published copy of a folder in the project's private repository, which also holds the game and
its script. A pull request merged here is carried back there; a weekly check reports anything left behind.
`public/gioco/index.html` is built from the game's own source: report a problem with the game instead of editing it.
