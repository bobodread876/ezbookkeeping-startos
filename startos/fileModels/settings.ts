import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

// A corrupt key must fail closed. It protects existing two-factor secrets.
export const secretKey = FileHelper.string(
  { base: sdk.volumes.settings, subpath: 'secret' },
  z.string().regex(/^[A-Za-z0-9]{64}$/),
)
export const preferredUrl = FileHelper.string(
  { base: sdk.volumes.settings, subpath: 'url' },
  z.string().catch(''),
)
