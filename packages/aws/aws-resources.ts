export interface BucketResource {
  readonly name: string
  readonly lifecycle: { readonly abortIncompleteUploadDays: number }
}

export interface Resources {
  readonly buckets: Record<string, BucketResource>
}
