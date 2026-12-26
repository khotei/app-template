import { Share } from '#ui-learning/api/share.model'

/** Fixture: a share the api takes, its address free when the page starts. */
export const share = Share.make({ address: 'layer-notes', title: 'Notes on Layers' })
