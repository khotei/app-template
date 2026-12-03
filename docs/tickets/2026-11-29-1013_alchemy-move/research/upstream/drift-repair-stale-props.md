<!-- Draft, not filed: upstream issues are collected until the lab's focus on them (lab.md › Knowledge). -->

Title: drift --repair recreates a lost resource from stale props, so dependants of a lost VPC fail

🤖 **Claude:**

## What happens

In `2.0.0-beta.88` (not checked on `main`), `alchemy drift --repair` recreates a missing resource
with `news: old.props` (`packages/alchemy/src/Drift.ts:318`) and reconciles a drifted one with
`news` and `olds` both `old.props` (`:350`). The stored props hold the resolved values of their
inputs, such as another resource's id, taken when that other resource last deployed.

So when the cloud loses a whole graph, the repair recreates the root under a new id and each
dependant asks for the old one. On floci, after the shared container was recreated on a new image
(every stage emptied), a stage of one VPC with subnets, route tables, an internet gateway and a
security group repaired as:

```
Plan: 26 to create
[network/Vpc] VPC created: vpc-0d62f82c
[network/InternetGateway] fail — InvalidVpcID.NotFound: The vpc ID 'vpc-584600fd' does not exist
```

The subnets stayed "creating" for 8 minutes until the run was stopped.

## What would help

Resolve a recreated resource's inputs from the resources recreated before it, in `downstream`
order, as a deploy does, instead of from the stored props; or refuse the repair with a message
naming the stale input, so the user knows to destroy and deploy the stage.

## Workaround

`alchemy destroy` on the stage, then a fresh deploy.
