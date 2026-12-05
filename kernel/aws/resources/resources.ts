import type { Resources } from '@app-template/packages/aws'

export const resources = {
  buckets: {
    attachments: {
      name: 'attachments',
      lifecycle: { abortIncompleteUploadDays: 1 },
    },
  },
} as const satisfies Resources
