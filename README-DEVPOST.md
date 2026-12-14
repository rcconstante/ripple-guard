![RippleGuard logo](https://raw.githubusercontent.com/rcconstante/ripple-guard/main/website/public/rippleguard-mark.png)

**Jira dates move. Customer promises don’t move with them.**

Acme was promised single sign-on by **November 26**. Engineering just moved the rollout to **December 5**. How does the customer success manager find out before the next call with Acme?

[See RippleGuard flag the nine-day gap in Jira at 1:41](https://youtu.be/0NEaJ8ICcg0?t=101)

## Inspiration

The promise was written in Confluence. The work was scheduled in Jira. Both records could be accurate, yet the team could still miss the commitment.

I built RippleGuard for customer success and delivery managers who need to know **which promises to revisit when a Jira date moves**.

## What it does

In the [demo](https://youtu.be/0NEaJ8ICcg0), I record Acme’s promise in Jira, paste the sentence from Confluence, and link the two issues that deliver single sign-on. Both are initially due before November 26.

When the rollout issue **MP-41** moves to December 5, RippleGuard flags Acme’s commitment as **At risk**. The account owner can see the promised date, the new Jira due date, and the original wording together. An engineer opening MP-41 can see which customer is counting on that work.

[Impact Explorer at 2:07](https://youtu.be/0NEaJ8ICcg0?t=127) adds another clue. Teamwork Graph surfaces **ENGS-43**, a certificate rotation scheduled for December 2. That gives the owner a specific question for Engineering Support. Can the team rotate the certificates in time for Acme’s rollout?

The owner can [review a mitigation draft at 2:35](https://youtu.be/0NEaJ8ICcg0?t=155), edit it, and confirm creation of a Jira Task. In the demo, that creates **MP-42**. Reopening the commitment shows the existing Task.

## Why track the promise separately?

Imagine a second customer, Globex, was promised the same rollout by December 10. The new date falls **nine days after Acme’s deadline and five days before Globex’s**. The account manager can focus on Acme while keeping Globex’s plan in place.

Delivery also needs a human check. If all the linked work is Done and the dates still fit, RippleGuard shows **Needs review** until the owner confirms fulfillment. That gives the owner a chance to verify that Acme can actually sign in.

## How RippleGuard decides

For each active commitment, the first matching rule wins.

1. **Overdue** — The promised date has passed in UTC.
2. **At risk** — A linked issue is due after the promise or has the status *Blocked*.
3. **Needs review** — A due date is missing, or all linked issues are Done and the owner hasn’t confirmed delivery.
4. **On track** — The linked dates fit the promise and none of the earlier rules apply.

Only issues the owner explicitly links affect the result. Teamwork Graph suggestions appear separately so a possible connection can prompt a question without changing the commitment’s status.

## Where Rovo and MCP fit

**Rules decide. AI explains. People confirm.**

In [Rovo Chat at 3:07](https://youtu.be/0NEaJ8ICcg0?t=187), I ask the RippleGuard Impact Agent why Acme is at risk. It cites MP-41 and both dates. When I ask it to change the due date, it declines.

The [MCP demo at 3:39](https://youtu.be/0NEaJ8ICcg0?t=219) shows how an authorized external client can use the same three read-only tools to list at-risk commitments, retrieve evidence for a promise, or check which promises depend on a Jira issue.

## How I built it

RippleGuard runs on Atlassian Forge. I built the Jira global page and issue panel with React and TypeScript in Forge Custom UI. Forge KVS stores commitments, and a Jira issue update triggers a fresh check of the linked work.

The risk engine compares dates in UTC. Forge LLM can explain the result in plain language. If it’s unavailable, the app uses the same facts to produce a rule-based explanation.

![RippleGuard architecture showing the risk engine, Jira access checks and owner-confirmed mitigation](https://raw.githubusercontent.com/rcconstante/ripple-guard/main/website/public/rippleguard-flow.png)

## Challenges I faced

**What if Jira delivers an old update twice?** I fetch current issue data before evaluating risk, so an old event can’t simply overwrite a newer due date.

**What if Jira creates a Task but the request times out?** RippleGuard asks the owner to check Jira before retrying. A missing response leaves the outcome uncertain.

**What if someone can see only one of Acme’s two issues?** The interface, Rovo, and MCP all check access to every linked issue. If the check fails, RippleGuard withholds the commitment, including its title and recorded excerpt.

## What I’m proud of

I built RippleGuard solo for my first Codegeist. My favorite moment in the demo is seeing the same MP-41 date conflict from the account owner’s dashboard, in Rovo Chat, and through MCP. Each answer points back to evidence a person can check.

## What I learned

I started with a scheduling problem and learned how much the word “delivered” depends on who’s asking. An engineer can finish a rollout while a customer is still waiting for access. That’s why the commitment owner makes the final call.

## What’s next

I’d like to notify owners when a commitment changes status, help them review several at-risk promises together, and make it easier to reconcile a Task after an interrupted request.
