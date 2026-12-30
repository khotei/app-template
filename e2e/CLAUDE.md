# e2e

The tests of the app assembled, each folder a workspace that nothing imports.

- `system/` runs the api, the workers, the database and the queues, asked through the api. It starts
  nothing of its own: its suites run the apps' layers in the test's runtime. It aliases its support
  `#testing/*` and is the one workspace that imports the processes' `./testing`.
