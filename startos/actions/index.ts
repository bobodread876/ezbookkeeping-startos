import { sdk } from '../sdk'
import { primaryUrl } from './primaryUrl'
import { setPassword } from './setPassword'

export const actions = sdk.Actions.of()
  .addAction(setPassword)
  .addAction(primaryUrl.action)
