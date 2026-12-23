---
title: A finished reply isn't a finished task
summary: I opened 64 AI coding sessions in one week and couldn't tell which were done for good. So I put the answer in the title. Here is how Session Tags works, and the options I turned down.
seoTitle: 'Session Tags: Track Claude Code, Codex & Antigravity Sessions'
seoDescription: >-
  How I keep track of dozens of AI coding sessions in Claude Code, Codex and Antigravity: a project tag and a status label in every session title.
published: 2026-12-23
tags: [developer-tools, open-source, agents]
image: /og/a-finished-reply-is-not-a-finished-task.png
onHome: false
---

In one week in November I opened 64 AI coding sessions: 29 in Antigravity, 20 in Claude Code and 15 in Codex. The next day I couldn't tell which ones I needed to get back to.

Each tool sorts them by date and shows when the agent stops responding. But a finished reply isn't a finished task. The list didn't tell me which sessions were done for good, which were waiting on a review, and which I still needed to discuss with my peers.

So I built [Session Tags](/projects/session-tags), a free plugin that writes the answer where I was already looking:

```
🟣 my-app · [Wait] Fix login redirect
🟢 docs · [Done] Rewrite install guide
🔵 infra · [Todo] Bump Terraform providers
```

There is a [short video](https://www.youtube.com/shorts/CE1tvmJ5F_k) if you want to see it move. This post is about the choices behind it.

## Two kinds of done

A coding agent has a **run state**: busy, waiting for input, idle. Tools show this well, because they can see it for themselves.

A session also has a state as a whole. Is the thing I asked for finished, or did the agent only stop typing? No tool can work that out from the outside. Only the agent and I know. That is the state worth writing down, and three labels cover it:

| Label    | Meaning                                                      |
| -------- | ------------------------------------------------------------ |
| `[Done]` | Everything I asked for is finished. No need to open it again |
| `[Wait]` | Blocked on someone or something else, such as a review       |
| `[Todo]` | Work is left over, and nobody is doing it right now          |

No label means it is still in progress. The labels are plain text, so each tool's own search finds them, and searching `[Wait]` gives me a follow-up list.

![The Claude Code desktop sidebar, with sessions tagged by project](/media/projects/session-tags/01.webp)

## The signal is one echo

The agent knows when the work is done, so the agent should set the label. It needs a way to say so that works in three different tools. I looked at four:

| Option                           | Why I kept or dropped it                                                       |
| -------------------------------- | ------------------------------------------------------------------------------ |
| A small CLI writing a state file | Needs an install, and Codex's sandbox blocks writes outside the project        |
| An MCP server                    | One more server to set up in each tool, and one more process for every session |
| Reading the agent's last message | The agent could mention a status in passing and set it by accident             |
| **A shell command**              | Nothing to install, works in every shell, and I can see it in the transcript   |

So the agent runs this:

```bash
echo "session-status: wait"
```

The command does nothing. A hook sees it go by and changes the title. Only real shell commands count, so a file that happens to contain the same text changes nothing.

It isn't clever, but it is easy to check. When a label looks wrong, I can scroll up and see exactly when the agent set it.

## Five routes to one title

The three tools have no shared way to rename a session. Covering every place they run took five routes:

| Where                             | How the title gets changed                             |
| --------------------------------- | ------------------------------------------------------ |
| Claude Code, terminal and VS Code | A field in the hook's output                           |
| Claude Code, desktop app          | The app's own session tool, called from a hooks module |
| Codex, everywhere                 | A JSON-RPC call to its app server                      |
| Antigravity, app and IDE          | A request to its local server                          |
| Antigravity, `agy` CLI            | An edit to the conversation's annotations file         |

Everything that decides what a title should say is shared and knows nothing about the tools. Each adapter only delivers it. That split matters because some of these routes are internal, and an update can break them. The Antigravity ones are the most exposed. I keep [notes on every route](https://github.com/CoronRing/session-tags/blob/main/docs/tools.md), with what it depends on and how I checked it, so a break is quick to trace.

## The title is the only record

There is no database and no state file. The current status is whatever the title says.

That removes a whole kind of bug: a stored status can't disagree with the one on screen, because there is no stored status. It also means a label I type by hand counts exactly as much as one the agent sets. The plugin reads the title, takes off its own tag, and builds it again. Running it twice gives the same result as running it once.

## What it doesn't do

- **It trusts the agent.** If the agent thinks it is finished and it isn't, the label is wrong. I would rather have no label than a wrong `[Done]`, so the instructions tell it to set one only when the session as a whole gets there.
- **It doesn't track what the agent is doing right now.** The tools already do that.
- **It can break when a tool updates.** That is the price of using routes nobody promised to keep.

## Try it

```bash
# Claude Code
claude plugin marketplace add CoronRing/session-tags
claude plugin install session-tags@session-tags

# Codex
codex plugin marketplace add CoronRing/session-tags
codex plugin add session-tags@session-tags
```

Codex asks you to approve the hooks before they run. For Antigravity, the steps are in the [README](https://github.com/CoronRing/session-tags#readme). It is MIT licensed, has no runtime dependencies, and everything stays on your machine.
