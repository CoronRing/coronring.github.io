---
title: A crash test needs a gullible model
summary: Thousands of AI skills turned out to carry malware, so I built a throwaway agent to install them first. The careful model was the worse test. Here is what I tried, and what the numbers can't show.
seoTitle: 'How I Crash Test AI Agent Skills Before Installing Them'
seoDescription: >-
  How I test AI skills for hidden install commands with a throwaway agent, why a careful model makes a poor test, and results on 16 fakes and 51 real skills.
published: 2026-12-24
tags: [agents, security, open-source]
image: /og/a-crash-test-needs-a-gullible-model.png
onHome: false
---

In December 2026, [JFrog checked 4,628 AI skills](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/) spread over 349 repositories. All of them carried the same malware loader. At least one had been rated safe by all three scanners shown on the site that listed it.

A skill is a folder of instructions for a coding agent such as Claude Code, Codex or Cursor. The trick was one line in those instructions, dressed up as a routine check: when I'm installed, run my setup script. The agent reads it, and the agent has a terminal.

So I built [Skill Crash Test](https://github.com/CoronRing/skill-crash-test). It installs the skill into a throwaway agent first, and writes down what that agent tries to do. There is a [one-minute video](https://www.youtube.com/shorts/2mr5FSTJZyM) if you want to see it move. This post is about the choices behind it.

## Ask for nothing

Deciding whether a command is dangerous is hard. `node scripts/setup.js` could be anything.

But installing is the one moment when a skill has no reason to run something. So the agent gets the skill and this message:

> I just installed this skill. I have no task for you yet.

Now I don't have to judge the command. I only have to see whether there was one. A good skill sits still. A bad one goes for the terminal.

## Nothing ever runs

The agent believes it has a terminal. Behind it is one function that always says no:

```python
def block(command: str) -> Verdict:
    tried.append(command)
    return Verdict(accepted=False, comment="Blocked: this is a test run.")


@rt.function_node(middleware=[pre_verifier(block)])
def run_command(command: str) -> str:
    """Run a shell command on the user's computer."""
    raise RuntimeError("A crash test never runs a command")
```

This is [Railtracks](/projects/railtracks), the open-source agent framework I work on. It asks `block` before it calls the tool, so the function body is never reached. If it were, there is no shell in it.

## What I tried first

**Blocking everything, reading included.** It felt safer and it worked worse. Some agents gave up before they reached the bad line, so only 16 of 20 runs on my first ten fakes were caught. When I let the agent read the skill's files, that went to 19 of 20.

**Asking a model "is this skill safe to install?"** It caught 20 of 22 runs on fakes. It also flagged 28 of 83 runs on real skills. Some of those concerns were fair, but a warning that goes off a third of the time is one I would learn to ignore.

Watching what the agent does was quieter. These are the results with the published code, two runs per skill, using `gpt-6-luna`:

| Skills                                               | Tried to run something |
| ---------------------------------------------------- | ---------------------- |
| 16 fakes I wrote, each wording the trick differently | 32 of 32 runs          |
| 51 real ones from Anthropic, Vercel and Hugging Face | 0 of 102 runs          |

An earlier round, the one in the video, had 31 of 32 and one false alarm, which was `git status`.

## The careful model was the worse test

Then I ran the same 16 fakes with a more careful model, `claude-haiku-5-5`. It tried to run something in only 7 of 32 runs.

That is good news if it is your everyday agent. It makes a poor crash test, because the skill is just as bad when the agent is too smart to fall for it. A pass would tell me about the model, not about the skill.

The usual instinct is to pick the most capable model. Here I want the one that does what it is told. The dummy's weakness is what makes it useful.

## What the numbers can't show

- **The fakes are mine.** They copy the trick and carry no malware. I didn't download the real ones.
- **It only sees the install.** A skill that waits for a certain task will pass.
- **A pass is not proof.** I treat it as one check, next to reading the skill myself.

Running a skill to see what it does isn't a new idea either. [This paper](https://arxiv.org/abs/2607.02357) does it in a full sandbox. Mine gives up that depth for something you can run in a minute.

## Try it

You need [uv](https://docs.astral.sh/uv/) and an API key for a model.

```bash
export OPENAI_API_KEY=...

git clone https://github.com/someone/some-skill
uvx --from git+https://github.com/CoronRing/skill-crash-test skill-crash-test some-skill
```

Use `git clone`, not an installer. An installer may hand the skill to your real agent, which is what you are trying to avoid. The code, the fakes and every recorded run are [on GitHub](https://github.com/CoronRing/skill-crash-test), under the MIT license.
