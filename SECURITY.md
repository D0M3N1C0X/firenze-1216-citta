# Security

**Florence, 1216** is a static site. It has no server and no accounts.

## Reporting a problem

Please do not describe it in a public issue. Use **Report a vulnerability** in the
[Security tab](https://github.com/D0M3N1C0X/firenze-1216-citta/security); if the button is not there, open an issue that says only
that you found a security problem, and you will get a private channel. Say what you did and what happened. It is
maintained by one person: expect an answer within a week. Only the published version is supported.

## What it is built to withstand

- **The published site is built and checked by the workflow**, from locked dependencies. CodeQL scans the code
  and the workflows; Dependabot keeps the actions current.
- **Links between the game and the city** carry only a scene code, looked up in a fixed list.
