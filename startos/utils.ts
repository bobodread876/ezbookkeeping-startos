import { chmod, chown } from 'node:fs/promises'
import { sdk } from './sdk'

export const uiPort = 8080
export const binary = '/app/ezbookkeeping'

export const dataMount = () =>
  sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.data,
    subpath: null,
    mountpoint: '/data',
    readonly: false,
  })

// Only the mounted directory itself changes ownership. The app runs unprivileged
// both in the temporary account action and during normal operation.
export async function prepareData() {
  await chown(sdk.volumes.data.path, 1000, 1000)
  await chmod(sdk.volumes.data.path, 0o700)
}
