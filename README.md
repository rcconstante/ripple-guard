<div align="center">
  <img src="assets/brand/rippleguard-logo.png" width="100" alt="RippleGuard ripple mark">
  <h1>RippleGuard</h1>
  <p><strong>See which customer promises are at risk when Jira work changes.</strong></p>
  <p>Atlassian Codegeist 2026 · Apps for Business Teams</p>
  <p>
    <a href="https://github.com/rcconstante/ripple-guard/stargazers"><img src="https://img.shields.io/github/stars/rcconstante/ripple-guard?style=social" alt="GitHub stars"></a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Forge-0052CC?logo=atlassian&logoColor=white" alt="Atlassian Forge">
    <img src="https://img.shields.io/badge/Jira_Cloud-0052CC?logo=jira&logoColor=white" alt="Jira Cloud">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
    <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React">
    <img src="https://img.shields.io/badge/Vite-5637CB?logo=vite&logoColor=white" alt="Vite">
    <img src="https://img.shields.io/badge/Tailwind_CSS-067494?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
    <img src="https://img.shields.io/badge/Rovo-5B21B6?logo=atlassian&logoColor=white" alt="Rovo">
  </p>
  <p>
    <a href="#watch-the-demo">Watch the demo</a> ·
    <a href="#judge-walkthrough">Judge walkthrough</a> ·
    <a href="#run-from-source">Run from source</a>
  </p>
</div>

## Watch the demo

[![RippleGuard video thumbnail showing a Jira delay putting a promise at risk](website/public/rippleguard-thumbnail.jpg)](https://raw.githubusercontent.com/rcconstante/ripple-guard/main/website/public/rippleguard-demo.mp4)

[Open the demo MP4](https://raw.githubusercontent.com/rcconstante/ripple-guard/main/website/public/rippleguard-demo.mp4) (4:21, with narration and captions) · [Watch on YouTube](https://youtu.be/0NEaJ8ICcg0)

The demo follows a fictional customer promise from Confluence to a Jira due date change and a reviewed mitigation Task. Jump directly to the part you want to see.

- [1:41 · Risk evidence](https://youtu.be/0NEaJ8ICcg0?t=101) shows the promised date and the new Jira due date.
- [2:07 · Teamwork Graph](https://youtu.be/0NEaJ8ICcg0?t=127) shows related Jira work separately from confirmed links.
- [2:35 · Mitigation](https://youtu.be/0NEaJ8ICcg0?t=155) shows the owner reviewing and confirming a Jira Task.
- [3:07 · Rovo](https://youtu.be/0NEaJ8ICcg0?t=187) shows the agent explaining a risk and declining a due date change.
- [3:39 · MCP](https://youtu.be/0NEaJ8ICcg0?t=219) shows the read-only tools in an external client.

## What RippleGuard does

A delivery date can move in Jira while the customer promise stays buried in a document. RippleGuard ties a recorded promise to the Jira issues that deliver it and shows what changed, which promise it affects, and why.

**Do I need to run a check?** RippleGuard automatically recalculates risk when a linked Jira issue’s due date or status changes. Reopen the dashboard or commitment to see current results. This version sends no notifications.

| Capability | What to look for |
| --- | --- |
| **Commitments and dashboard** | Record a promise with its date, source link, excerpt, and Jira issues. Filter active commitments by On track, At risk, Overdue, or Needs review. |
| **Jira issue panel and change detection** | See the commitments linked to an issue. Relevant Jira updates trigger risk recalculation. |
| **Impact Explorer** | Trace links confirmed by the user. When Teamwork Graph is available, suggested Jira context appears separately and never affects the risk status. |
| **Mitigation** | The owner reviews a draft and explicitly confirms creation of one Jira Task per commitment. |
| **Rovo and MCP** | Ask which commitments are at risk, why a commitment has its status, or which commitments an issue may affect. All three tools are read-only. |

## Deployment and availability

**RippleGuard v2.3.0** is deployed to Forge production and is eligible for the Runs on Atlassian program. Jira sharing is enabled for external site admins through the installation link provided in the Codegeist submission.

The [demo](#watch-the-demo) was recorded on a Forge development site. Version 2.3.0 keeps the same workflow and adds clearer form guidance, validation, instructions for empty views, a **Fill example** button on the new-commitment form, and the Rovo app metadata Atlassian requires from January 2027.

All 27 [automated tests](#automated-tests) passed for this release.

## Judge walkthrough

Have a Jira Cloud site admin install the app using the Forge link in the submission. Use a test project where you can view and create standard **Task** issues and change their due dates. The core test only needs Jira. Use fictional data because people who can view all linked issues can read the recorded excerpt.

1. Create an open Jira Task called **Roll out single sign-on**, due **10 days from today**. Copy its URL and key.
2. Open **Apps → RippleGuard → New commitment** and choose **Fill example**. It enters **Enterprise SSO for Acme**, customer **Acme**, a promised date **20 days from today** and a sample excerpt. Paste the Task URL as the source; RippleGuard copies it into **Linked Jira issues**. Choose **Add**, then **Save commitment**. Expect **On track**.
3. Optionally repeat for **Globex** using the same Task, changing the customer name throughout and promising delivery **40 days from today**.
4. Move the Jira Task’s due date to **30 days from today**. Reopen the Impact Dashboard. **Acme is At risk** while **Globex stays On track**. Open Acme to compare both dates. On the Jira Task, the **RippleGuard** panel shows the linked promises.
5. As Acme’s owner, choose **Create mitigation Jira issue** to review the draft. **Confirm create issue** creates a real Jira Task. Reopen the commitment to see the existing Task link.

### Optional integration checks

- **Teamwork Graph** — Link another issue to the Task in Jira only. After indexing, choose **View impact** in RippleGuard. If Graph returns that issue, it appears as **Graph-suggested context** and leaves the risk unchanged.
- **Rovo** — On a Rovo-enabled site, open **Ask Rovo → Agent selector → Browse agents → RippleGuard Impact Agent**. Ask “Why is Enterprise SSO for Acme at risk?” Then ask the agent to change the due date. It should decline.
- **MCP** — Follow the [external MCP setup](#external-mcp).

### External MCP

1. In **Atlassian Administration → Apps → Sites → your site → Connected apps**, open RippleGuard and enable its tools for MCP-compatible clients.
2. Add `https://mcp.atlassian.com/forge/ad4d4803-cf2d-444f-a50a-7fa8fba7c4fa` to a client that supports remote MCP with OAuth. If you registered your own copy, substitute its Forge app UUID.
3. Choose the test site on Atlassian's consent screen. Use the Jira account whose access you want to test.
4. List the tools and try `list-at-risk-commitments`, `get-commitment-evidence`, and `preview-issue-impact`. Names may include the Forge environment suffix.

## Run from source

You need **Node.js 24**, npm, the Atlassian Forge CLI, and admin access to a Jira Cloud development site. Forge hosts the UI, functions, and data.

```bash
git clone https://github.com/rcconstante/ripple-guard.git
cd ripple-guard
npm install --global @forge/cli
forge login
npm ci
npm run check
```

`npm ci` installs both the backend and frontend dependencies from their lockfiles. `npm run check` runs TypeScript checks, the automated tests, frontend and backend lint, Forge lint, and the production UI build.

### Automated tests

Run `npm test` with Node.js 24 after installing dependencies. This runs the [test suite](tests/) without Forge credentials or a Jira site. It covers form and server validation, issue visibility, customer-specific risk and UTC dates, repeated Jira events, and mitigation confirmation and retries. The service tests simulate Jira and storage calls. Use the [judge walkthrough](#judge-walkthrough) to check the installed app.

### Deploy from source

If you have access to the registered Forge app, you can deploy it with the existing app ID. To deploy an independent copy with your own Forge account, run `forge register` once from the repository root. It assigns a new app ID to your local manifest. Use that ID for your own deployments and MCP URL.

```bash
forge deploy --environment development
forge install --environment development --product Jira --site YOUR-SITE.atlassian.net
```

For an Atlassian demo site with Rovo, use `forge site provision` and substitute the returned site in the install command. For an existing installation that requires new scope consent, add `--upgrade` to the install command. [Forge demo site guide](https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/)

For live development, run `npm run dev` and `npm run tunnel` in separate terminals, then open the installed app in Jira.

## Contributing

You can run the [automated tests](#automated-tests) without a Jira site. See the [contributor guide](CONTRIBUTING.md) for setup instructions and pull request checks. Use [GitHub issues](https://github.com/rcconstante/ripple-guard/issues) for general problems. [Report security problems privately](SECURITY.md).

## License

The [MIT License](LICENSE) covers the RippleGuard source code and documentation. It excludes the project logos, brand artwork, and demo media. Third-party materials retain their original licenses.

## Architecture and permissions

Jira changes trigger Forge to recalculate the risk for linked active commitments. The risk engine compares dates in UTC and applies fixed rules. Forge LLM can explain the evidence in plain language. The dashboard, issue panel, Rovo agent, and MCP tools use the same permission checks. A commitment is visible only when the caller can read every linked Jira issue.

| Layer | Technology |
| --- | --- |
| Jira UI | Forge Custom UI, React, TypeScript, Vite, Tailwind CSS, Radix UI and React Flow |
| Runtime and storage | Forge functions and resolvers on Node.js 24, Forge KVS |
| Jira integration | Jira REST API and the Jira issue-updated event |
| Context and assistant | Teamwork Graph, Forge LLM for evidence-grounded wording, Rovo agent and skill, and Forge MCP |

- [Codegeist submission rules](https://codegeist2026.devpost.com/rules)

## Landing page

The Next.js landing page in [website/](website/) includes the complete demo with a native video player.

```bash
cd website
npm ci
npm run dev
```

To deploy on Vercel, import this repository and select **website** as the Root Directory, **Next.js** as the framework preset, and **Node.js 24.x**. Use the default build and output settings. The site uses the included assets and requires no environment variables. [Vercel project setup](https://vercel.com/docs/monorepos)

Live site: [rippleguard-eosin.vercel.app](https://rippleguard-eosin.vercel.app/). Distribution contacts and policies: [Privacy policy](https://rippleguard-eosin.vercel.app/privacy), [Terms of service](https://rippleguard-eosin.vercel.app/terms), and [Support](https://rippleguard-eosin.vercel.app/support). These describe the evaluation release, Forge storage, AI processing, and how to request help or data deletion.
