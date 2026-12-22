import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.2.0:0',
  releaseNotes: {
    en_US:
      'First StartOS release. Set a private password before first use. Registration and email verification routes are removed, including the resend endpoint affected by GHSA-5xrj-56w9-6wv6.',
    es_ES:
      'Primera versión para StartOS. Crea una contraseña privada antes de comenzar. Se han eliminado las rutas de registro y verificación de correo, incluido el reenvío afectado por GHSA-5xrj-56w9-6wv6.',
    de_DE:
      'Erste Version für StartOS. Lege vor dem ersten Start ein privates Passwort fest. Registrierung und E-Mail-Bestätigung wurden entfernt, einschließlich der von GHSA-5xrj-56w9-6wv6 betroffenen Route zum erneuten Senden.',
    pl_PL:
      'Pierwsze wydanie na StartOS. Ustaw prywatne hasło przed pierwszym użyciem. Usunięto ścieżki rejestracji i weryfikacji adresu e-mail, w tym ponowną wysyłkę objętą GHSA-5xrj-56w9-6wv6.',
    fr_FR:
      'Première version pour StartOS. Définissez un mot de passe privé avant la première utilisation. Les routes d’inscription et de vérification par courriel ont été supprimées, y compris le renvoi concerné par GHSA-5xrj-56w9-6wv6.',
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
