import * as AWS from '@alchemy.run/aws'

import { resources } from '@app-template/kernel/aws'

const { name, lifecycle } = resources.buckets.attachments

/** The bucket of the files' bytes, which drops an upload left incomplete. */
export const AttachmentsBucket = AWS.S3.Bucket(name, {
  // A destroy of a local stage empties the bucket first, which a stage on AWS must not do.
  forceDestroy: true,
  lifecycleRules: [
    {
      ID: 'abort-incomplete-uploads',
      Status: 'Enabled',
      Filter: { Prefix: '' },
      AbortIncompleteMultipartUpload: { DaysAfterInitiation: lifecycle.abortIncompleteUploadDays },
    },
  ],
})
