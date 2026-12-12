# Contribute to RippleGuard

You can fix a problem, add a test, or improve the instructions. You can run the automated tests without a Jira site or a Forge account.

## Report a problem

Search the [existing issues](https://github.com/rcconstante/ripple-guard/issues) first. If you find the same problem, add any new information to that issue. Otherwise, open a [bug report](https://github.com/rcconstante/ripple-guard/issues/new?template=bug_report.md).

Use fictional data. For example, give two customers different delivery dates for the same Jira task. Move the task due date between the two delivery dates. Only the earlier commitment should be at risk.

For a possible security problem, follow the [private reporting procedure](SECURITY.md).

## Test a change

1. Fork the repository and clone your fork.
2. Create a branch from `main`.
3. Install Node.js 24 and npm.
4. Run these commands from the repository root.

```sh
npm ci
npm run typecheck
npm test
npm exec -- oxlint src tests
npm --prefix static/rippleguard-ui run lint
npm run build
```

The first command also installs the Jira UI dependencies. The tests use fictional records and simulate Jira and storage requests. See the [test cases](tests/) for examples.

For changes to the website, use these commands from the repository root.

```sh
npm --prefix website ci
npm --prefix website run build
npm --prefix website run typecheck
```

For a live test, follow the [Forge setup instructions](README.md#run-from-source). Use your own development site and app registration. Keep your local app ID out of the pull request. Run `npm run check` to include Forge lint.

## Submit a pull request

- Discuss new features or changes to permissions in an issue before you start. See the [current feature list](SCOPE_LOCK.json).
- Keep each pull request to one change. Add a regression test for a bug fix when possible.
- Describe the problem and the result. List the checks you ran and any checks that still need a Jira site.
- Remove credentials, site addresses, and customer data from examples, logs, and screenshots.
- Send the pull request to `main`. Give specific feedback and treat other contributors with respect.
