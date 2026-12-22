# My Task Board

An offline task and notes board for daily office work, with a 3D robot and neural network that move as tasks get finished. It runs as a Windows app or as a single HTML file.

![Summary shown when Windows starts](docs/morning-summary.png)

## What it does

- **To do, In progress, Final approval.** Each task in progress shows where it is pending, with whom, why, and for how many days.
- **Notes.** Record who gave an instruction, what it was, and for which project.
- **History.** A calendar shows the tasks approved and notes written on each date.
- **Repeating tasks.** A task can add itself again on chosen weekdays.
- **Reminders (Windows app).** Opens when Windows starts, shows a summary, and sends notifications during the day.
- **Private.** No account and no internet. The Windows app refuses all network requests. Data stays on the computer, with backup, restore and CSV export.

## Use it

- **Browser:** download `My-Task-Board.html` and open it in Edge or Chrome.
- **Windows app:** build the installer as described below.

## Build it

```bash
# single HTML file
cd web && npm install && npm run build

# try the desktop app
cd ../desktop && npm install && npm start

# Windows installer (needs NSIS on the PATH)
npm run package
```

To add your own project suggestions, create `web/private.json` with a list such as `["Project A", "Project B"]`. Git ignores this file.

## Built with

JavaScript, [three.js](https://threejs.org), [Electron](https://www.electronjs.org), esbuild and NSIS. Fonts: Baloo 2 and Nunito (SIL Open Font License, see `web/fonts`).

Made by Bilal Zubair, developed with Claude.
