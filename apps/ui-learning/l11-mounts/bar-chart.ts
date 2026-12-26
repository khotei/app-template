import { Array as Arr } from 'effect'

/** One bar with the gap after it, in pixels. */
export const barWidth = 24

/**
 * Stands in for a chart library from npm, so the lesson adds no package. It is a class that owns
 * the inside of a node: it is told what to draw, and told when to go. It knows nothing of
 * `effect/ui`, and `token-chart.ts` changes nothing in it.
 */
export class BarChart {
  readonly #node: HTMLElement

  constructor(node: HTMLElement) {
    this.#node = node
  }

  draw(values: ReadonlyArray<number>) {
    this.#node.innerHTML = Arr.join(
      Arr.map(values, (value) => `<i style="height:${value / 5}px;width:${barWidth}px"></i>`),
      '',
    )
  }

  /** A real library also drops its listeners, timers and canvas here. */
  destroy() {
    this.#node.innerHTML = ''
  }
}
