import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.2.0:1',
  releaseNotes: {
    en_US:
      'Security update for the web app. Reload open tabs after updating. Your ledger and sign-in settings stay the same.',
    es_ES:
      'Actualización de seguridad de la aplicación web. Vuelve a cargar las pestañas abiertas después de actualizar. Se conservan tus registros y la configuración de inicio de sesión.',
    de_DE:
      'Sicherheitsupdate für die Web-App. Lade nach dem Update offene Tabs neu. Deine Buchungen und Anmeldeeinstellungen bleiben erhalten.',
    pl_PL:
      'Aktualizacja zabezpieczeń aplikacji internetowej. Po aktualizacji odśwież otwarte karty. Twoje zapisy księgowe i ustawienia logowania pozostają bez zmian.',
    fr_FR:
      'Mise à jour de sécurité de l’application web. Rechargez les onglets ouverts après la mise à jour. Vos écritures et vos paramètres de connexion restent inchangés.',
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
