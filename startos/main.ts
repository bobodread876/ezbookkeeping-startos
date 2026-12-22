import { chmod, chown } from 'node:fs/promises'
import { primaryUrl } from './actions/primaryUrl'
import { secretKey } from './fileModels/settings'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { binary, dataMount, prepareData, uiPort } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  if (!(await secretKey.read((key) => Boolean(key)).const(effects))) {
    throw new Error(
      'Missing ezBookkeeping secret. Complete Set Password first.',
    )
  }
  const url = await primaryUrl.bestUsable(effects).const()
  if (!url || new URL(url).protocol !== 'https:') {
    throw new Error('No HTTPS address on the ezBookkeeping interface.')
  }

  await prepareData()
  await chown(sdk.volumes.settings.path, 0, 1000)
  await chmod(sdk.volumes.settings.path, 0o750)
  await chown(secretKey.path, 0, 1000)
  await chmod(secretKey.path, 0o440)

  return sdk.Daemons.of(effects).addDaemon('ezbookkeeping', {
    subcontainer: sdk.SubContainer.of(
      effects,
      { imageId: 'ezbookkeeping' },
      dataMount().mountVolume({
        volume: sdk.volumes.settings,
        subpath: null,
        mountpoint: '/settings',
        readonly: true,
      }),
      'ezbookkeeping',
    ),
    exec: {
      command: [binary, '--no-boot-log', 'server', 'run'],
      cwd: '/app',
      user: '1000:1000',
      env: {
        EBKCFP_SECURITY_SECRET_KEY: '/settings/secret',
        EBK_SERVER_ROOT_URL: url,
      },
    },
    ready: {
      display: i18n('Web Interface'),
      fn: (signal) =>
        sdk.healthCheck.checkWebUrl(
          effects,
          `http://127.0.0.1:${uiPort}/healthz.json`,
          {
            signal,
            accept: (response) => response.status === 200,
            successMessage: i18n('ezBookkeeping is ready.'),
            errorMessage: i18n('ezBookkeeping is not responding.'),
          },
        ),
    },
    requires: [],
  })
})
