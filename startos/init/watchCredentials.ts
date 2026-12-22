import { setPassword } from '../actions/setPassword'
import { secretKey } from '../fileModels/settings'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const watchCredentials = sdk.setupOnInit(async (effects) => {
  if (!(await secretKey.read((key) => Boolean(key)).const(effects))) {
    await sdk.action.createOwnTask(effects, setPassword, 'critical', {
      reason: i18n('Create your private login before starting ezBookkeeping.'),
    })
  }
})
