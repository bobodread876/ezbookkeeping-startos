# ezBookkeeping

## Documentation

- [ezBookkeeping feature guide](https://ezbookkeeping.mayswind.net/features/) ([source](https://github.com/mayswind/ezbookkeeping/blob/main/README.md)) — supported accounts, reports and transaction types

## Getting set up

1. Complete **Set Password** in StartOS. Save the username `owner` and the generated password in a password manager before closing the result.
2. Start ezBookkeeping and open the HTTPS address of **Web Interface**. Sign in with the saved credentials.
3. In **Settings**, open **User Profile** and check **Default Currency**. It starts as USD. The address `owner@example.invalid` is a placeholder for the local profile. You can leave it in place.
4. Use **Add Account** to create a cash account with its opening balance. Under **Transaction Categories**, choose **Expense Categories** and **Add Default Categories**, or create your own category and subcategory.
5. Choose **Add Transaction**, record an expense and attach a receipt photo if you like. Save it and check the new account balance.

## Using your ledger

Use the same login on your phone and computer. If the mobile QR code opens an address your phone cannot reach, use **Set Primary URL** to select an HTTPS address that works on both devices. Save any edits first because changing the address can restart the service.

To work in more than one currency, enter exchange rates manually. Keep receipt images and import files within 10 MiB each. Use standard import formats and built-in reports. Custom JavaScript imports, scripted charts, maps and AI features are unavailable.

## Keeping access private

- Use trusted devices. The browser can keep account data and images after a session ends. Clear the site's data before handing a device to someone else.
- If you enable two-factor authentication, store the recovery codes separately. Changing the password preserves that second factor.
- If you lose the password, stop ezBookkeeping and run **Set Password** again. Save the new password and sign back in on each device. Registration and email recovery are unavailable.
- Keep encrypted backups. A restore returns credentials and sessions to their state at backup time. If a device has since been lost or access has changed, use **Set Password** after restoring.
