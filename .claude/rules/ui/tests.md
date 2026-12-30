---
paths:
  - "application/ui/**/__tests__/**"
  - "apps/web/**/__tests__/**"
---

# Effect UI tests: which driver shows a behaviour, how a control is found

### interface-case-at-its-driver
- **Subject:** a unit test's case about an effect/ui component, and the driver that runs it.
- **Requirement:** it takes the first driver that can show its claim:
  1. what a message does to the Model, which Command it runs, which event it emits: a `Story`;
  2. what the user sees and can do in one component's view: a `Scene` (`HtmlScene`);
  3. what a Command does with its services: its body, run through its `Layer`;
  4. what only the parts show together (a child's real view, a Command's result in the view, a
     Subscription on the clock, the Router): a `Play` (`HtmlPlay`), or `TestHost.mount` where the
     case only reads what is drawn.

  A Story or a Scene is opened by `make`, never by `start`. Logic several renderers draw has its
  Stories once, over the logic.
- **Applicability:** effect/ui in Effect 4. A Command's result, a query's answer and a child's event
  that a case hands a Story or a Scene are the inputs of `update`, not doubles of the units that
  would send them. No driver runs a Mount's body: what a Mount does is tested in a DOM. A Play's
  `Layer`s stand over its host by `Layer.provideMerge(TestHost.layer())`, never beside it.
- **Purpose:** a Story that fails points at one handler, a Play at a whole tree; a cursor from
  `make` fails the case that leaves a Command, a query or an event unanswered, and one from `start`
  passes it.
- **Tier:** strict: `make`; form: the driver.

### control-found-as-its-user-finds-it
- **Subject:** how a case over a rendered view finds an element.
- **Requirement:** by its role and name (`HtmlLocator.role('button', { name: 'Save' })`), its label
  or its text, never by a class, a tag's place or an id.
- **Applicability:** the drivers of `effect/ui/html/testing` in Effect 4.
- **Purpose:** the case stays green through a change of markup or style, and turns red when a
  control loses the name a screen reader says.
- **Tier:** form.
