---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Services: only what the context gives, closed over their dependencies, settings

### service-only-for-what-the-context-gives
- **Subject:** any unit a module or shared part declares, and whether it is a service or a plain
  function or constant. A service is a unit its holders receive by key from the context, which
  builds it, rather than by an import.
- **Requirement:** it is a service only when the context gives its holders something an import
  cannot: an implementation a test or another host stands in for; one build every holder shares
  (a client); a unit that reads other services when it is built; a value provided to the units
  beneath it (a per-stage setting, or a per-call value with a default: a value the context hands
  the calls beneath it, with a default where none is provided). Anything else is a plain function
  or constant.
- **Applicability:** every unit a module or shared part declares.
- **Purpose:** each kind is something only the context gives; anything else in the context adds a
  provide and a name for nothing. A shared client built as a plain function opens a connection or
  a pool at each call, and a seam reached by an import leaves a test nothing to stand in for.
- **Tier:** strict: a shared client and a seam a test replaces are services; form: everything else
  a plain function or constant

### unit-closes-over-its-own-dependencies
- **Subject:** where a unit's dependencies are provided: its constructions, and the code that
  assembles a process. A construction is how a unit is built with its dependencies; a closed one
  provides what the unit is built over, an open one leaves it for a test's doubles. A process is a
  running program the system deploys; its host is what runs it (a server, a serverless function);
  its composition root is the code that assembles its units and starts it (its assembly for every
  host, and each host's main or the file a serverless function starts from).
- **Requirement:** a unit takes its dependencies when it is built, so its operations require
  nothing of their callers; its closed construction provides the units it is composed over, each by
  that unit's own closed construction; its open twin leaves them open; the composition root
  provides only what no unit builds for itself.
- **Applicability:**
  - What no unit builds for itself (an implementation the process picks, a platform service, a
    client, a per-stage setting) stays open in every construction over it; the composition root
    provides it.
  - A unit every host must take wrapped has the wrap as its only closed construction: no closed
    construction of the unwrapped unit stays.
  - An operation handed a computation passes that computation's requirements through and adds
    none. A per-call value with a default is no requirement.
  - A static that is handed a repository to read or write through takes a dependency from its
    caller, so it becomes a service built over that repository: `OrderNotice.send(orders, id)` →
    `notifier.notify(id)`.
  - A unit a framework builds from a declared contract (a handler group) has no construction of
    its own: the process's assembly provides it the closed construction of each service it calls,
    kept apart from it so its test gives it doubles.
- **Purpose:** the wiring sits with the unit, so no composition root repeats the graph, no caller
  inherits a unit's dependencies, no host reaches the unit past its wrap, and a test of one unit
  reaches nothing past its doubles.
- **Tier:** strict: a unit every host takes wrapped has no closed construction of the unwrapped
  unit; form: which construction provides what

### setting-read-by-who-knows-it
- **Subject:** a setting, and every unit that reads one. A setting is a value a unit reads that is
  not its argument and that someone other than the unit's own code decides (the codebase's owner
  per stage, the deployment stack or the host, the operator), or that the code picks for a unit it
  reuses with other values (a client's model name). A fixed value of the unit's own rule (a
  limit a business rule holds, the address of the one page a client parses) is code, placed as
  any fixed value is. A stage is one deployment of the whole system; a secret is a setting only
  the operator may know.
- **Requirement:** it is supplied by the first who knows it:
  - the code, for a unit reused with other values: an argument, or a per-call value with its
    default;
  - the codebase's owner, per stage: a setting of its own, whose own construction reads it from
    configuration;
  - the deployment stack or the host (an address, a queue's URL): passed in by the composition root
    that receives it, itself or through a setting it provides; never read by a variable name inside
    the unit that uses it;
  - only the operator (a secret, a log level): configuration read by the construction that uses
    it, which also offers a variant that takes the value, for tests.
- **Applicability:** every unit, a reusable client included. Which construction provides a
  per-stage setting, and where a setting's file sits, are not decided here; nor is how the
  composition root receives a stack's value on a host whose deploy tool runs the root before the
  stack exists.
  - A library's read of the environment on the unit's behalf (a client's default chain) is the
    unit's read. The credentials and the region the host grants the process it runs (a cloud
    function's role) are the host's grant to the process, not a value the stack hands it: a
    library may read them so.
- **Purpose:** a configuration read of a value the stack knows reads it where the code runs, which
  may not be where the stack set it; a client that names no variable of the stack's stays reusable
  and testable; a stage's values change without a change of code.
- **Tier:** strict
