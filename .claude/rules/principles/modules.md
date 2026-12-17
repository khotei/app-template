---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Modules: the domain in its module, a port in its words, files by what changes

### domain-lives-in-modules
- **Subject:** a business rule, a status move, a model (the declared fields of one kind of domain
  record), the values a rule reads and its formula, and any shared part beside the modules that
  could take one of them. A module is one business capability's folder, whose mission fits a
  sentence, reached only through its entries.
- **Requirement:** it lives in the module whose domain it is, even when every module needs it.
  A shared part keeps only what holds no business rule and no model: tools such as what storage
  enforces, its own technical errors, settings, codecs and the builders of ids (a module's own id,
  even one every module reads, stays in its module), a generic base or interface a module extends
  or implements with no client in it, and clients.
- **Applicability:** code several modules share.
  - A module is one capability with its own models and words, never one per table or aggregate.
  - The values a rule reads (a price, a limit, a rate) and the formula over them are the rule's,
    even when a shared unit computes with them.
  - Where a rule sits inside its module is not decided here.
- **Purpose:** the shared parts are tools and data while the vocabulary is the domain's, so a module
  changes its rules without touching the others; a rule or a model in a shared part ties every
  module that imports the part to its changes.
- **Tier:** strict

### port-speaks-the-domain
- **Subject:** an edge to a system outside the process: a port's values and errors, those of a
  service over a client that has no port, and every caller that could see past it.
- **Requirement:** they are the domain's types and errors, never the client's; the client's answer
  is decoded into the domain's schema at the edge, and an answer that lacks a field fails there.
- **Applicability:** every such edge. An adapter implements a port, or a service, over a client;
  inside it the client's types are free. A repository, which answers in its storage's own shape
  for the record owner above it to decode, is no such edge; the record owner's methods are.
  Whether the edge has an interface of its own in front of it is not decided here.
- **Purpose:** the domain names no client, so another implementation fits the same edge, and a
  changed upstream answer fails at the edge, not deep in a flow.
- **Tier:** strict

### files-sit-with-what-changes-with-them
- **Subject:** any file added to or moved inside a module, and its test.
- **Requirement:** inside the domain's folder and inside the services' folder, the files of one
  model sit in a folder named for that model (its schema, its rules and its id in the domain's;
  the services over its records that the module keeps inside, in the services'); the services the
  module publishes sit apart from them, together in one folder of their own; a service and its
  setting sit together; a test's path mirrors the path of the file it tests, under the test folder
  the project's instructions name.
- **Applicability:** files inside a module, under the folder names the project's instructions
  give. The folders of a module's connections out (its data access, its adapters, its queues) are
  not covered here. A file that serves several models sits with the most specific model its name
  starts with, else with the model that declares what it takes. A setting several services read
  sits beside the lowest of them, the one the others are built over.
- **Purpose:** the services the module publishes are found in one place, a model's files are found
  by its name, and what changes for one reason changes in one folder.
- **Tier:** form
