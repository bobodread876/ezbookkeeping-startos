import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'ezbookkeeping',
  title: 'ezBookkeeping',
  license: 'MIT',
  packageRepo: 'https://github.com/bobodread876/ezbookkeeping-startos',
  upstreamRepo: 'https://github.com/mayswind/ezbookkeeping',
  marketingUrl: 'https://github.com/mayswind/ezbookkeeping',
  donationUrl: null,
  description: { short, long },
  volumes: ['data', 'settings'],
  images: {
    ezbookkeeping: {
      source: { dockerBuild: {} },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
