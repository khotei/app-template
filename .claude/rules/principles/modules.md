---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "apps/**/*.ts"
  - "application/ui/**/*.ts"
  - "application/core/**/*.ts"
  - "e2e/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Modules: the domain in its module, a port in its words, files by what changes

### domain-lives-in-modules
- **Subject:** a business rule, a status move, a model (the declared fields of one kind of domain
  record), the values a rule reads and its formula, and any shared part beside the modules that
  could take one of them. A module is one business capability, whose mission fits a sentence, in
  one folder or, where the project's instructions set its parts in layers of the whole code (its
  models and rules, its flows, a user interface's share of it), in one of the same name in each;
  every one is reached only through its entries.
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
- **Requirement:** they are the domain's types and errors, not the client's; the client's answer
  is decoded into the domain's values at the edge, and an answer that lacks a field fails there.
- **Applicability:** every such edge, but for what a user interface gets from the project's own api:
  an answer in the shape of its contract, which is built from the domain's models, and a failure any
  call of that api can end in (not reached, a refused request, an answer of another shape). An
  adapter implements a port, or a service, over a client; inside it the client's types are free. A
  type of the library the domain itself is written in, where it names no client, crosses the edge as
  it is: one provider's request type → the prompt type that library declares for every provider. A
  repository is such an edge over its storage. An answer only the edge reads (a carrier's label with
  its price) is declared by no model of the domain: the edge's own schema, built from the domain's
  field schemas, decodes it. Whether the edge has an interface of its own in front of it is not
  decided here.
- **Purpose:** the domain names no client, so another implementation fits the same edge, and a
  changed upstream answer fails at the edge, not deep in a flow.
- **Tier:** strict

### files-sit-with-what-changes-with-them
- **Subject:** any file added to or moved inside a module, and its test.
- **Requirement:** inside the domain's folder, the files of one model sit in a folder named for
  that model (its schema, its rules and its id); a test's path mirrors the path of the file it
  tests, under the test folder the project's instructions name.
- **Applicability:** files inside a module, under the folder names the project's instructions
  give. The folders of a module's flows (its use cases, its actor's units, its services) and of
  its connections out (its data access, adapters, queues, settings) are those the project's
  instructions name. A file that serves several models sits with the most specific model its name
  starts with, else with the model that declares what it takes.
- **Purpose:** a model's files are found by its name, and what changes for one reason changes in
  one folder.
- **Tier:** form
