export const DEFAULT_LANG = 'en_US'

const dict = {
  'Web Interface': 0,
  'Open your ledger over HTTPS on a phone or computer.': 1,
  'ezBookkeeping is ready.': 2,
  'ezBookkeeping is not responding.': 3,
  'Set Password': 4,
  'Generate a password for the private owner account.': 5,
  'This replaces the password and signs out all devices. Two-factor authentication stays in place.': 6,
  'Could not finish setting the password. Check free space and try again before starting the service.': 7,
  'Your login': 8,
  'Save the password now. Start ezBookkeeping and open its HTTPS address to sign in.': 9,
  Username: 10,
  Password: 11,
  'Create your private login before starting ezBookkeeping.': 12,
  'Set Primary URL': 13,
  'Choose the HTTPS address for Open UI and the mobile QR code. Changing it restarts ezBookkeeping.': 14,
  'HTTPS address': 15,
} as const

export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
