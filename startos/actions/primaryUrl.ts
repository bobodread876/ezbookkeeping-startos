import { preferredUrl } from '../fileModels/settings'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const primaryUrl = sdk.setupPrimaryUrl({
  id: 'set-primary-url',
  hostId: 'ui',
  interfaceId: 'ui',
  ssl: true,
  metadata: {
    name: i18n('Set Primary URL'),
    description: i18n(
      'Choose the HTTPS address for Open UI and the mobile QR code. Changing it restarts ezBookkeeping.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  },
  field: { name: i18n('HTTPS address'), description: null },
  get: preferredUrl.read(),
  set: (effects, url) => preferredUrl.write(effects, url),
})
