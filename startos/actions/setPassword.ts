import { utils } from '@start9labs/start-sdk'
import { secretKey } from '../fileModels/settings'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { binary, dataMount, prepareData } from '../utils'

export const setPassword = sdk.Action.withoutInput(
  'set-password',
  async ({ effects }) => ({
    name: i18n('Set Password'),
    description: i18n('Generate a password for the private owner account.'),
    warning: (await secretKey.read((key) => Boolean(key)).const(effects))
      ? i18n(
          'This replaces the password and signs out all devices. Two-factor authentication stays in place.',
        )
      : null,
    allowedStatuses: 'only-stopped',
    access: 'user',
    group: null,
    visibility: 'enabled',
  }),
  async ({ effects }) => {
    const password = utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })
    try {
      await prepareData()
      const current = await secretKey.read().once()
      await sdk.SubContainer.withTemp(
        effects,
        { imageId: 'ezbookkeeping' },
        dataMount(),
        'owner-setup',
        async (sub) => {
          await sub.execFail(
            [binary, '--no-boot-log', 'server', 'set-password'],
            {
              input: password,
              cwd: '/app',
              user: '1000:1000',
              timeout: 120_000,
            },
          )
        },
      )
      // Only unlock startup after the native account was written successfully.
      // Preserve the install key across rotations so existing 2FA still works.
      if (!current) {
        await secretKey.write(
          effects,
          utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 64 }),
        )
      }
    } catch {
      throw new Error(
        i18n(
          'Could not finish setting the password. Check free space and try again before starting the service.',
        ),
      )
    }

    return {
      version: '1',
      title: i18n('Your login'),
      message: i18n(
        'Save the password now. Start ezBookkeeping and open its HTTPS address to sign in.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: 'owner',
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
