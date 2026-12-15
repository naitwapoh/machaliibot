# machaliiBOT

[Open the MT5 workspace](https://srv2211706.hstgr.cloud)

Use a separate workspace per person. Store your workspace key in a password manager. It gives full account control through the portal. There is no recovery service. Signing out clears the session in this tab and leaves existing activations unchanged.

## Connect an account

1. Create a workspace and choose Connect account. Select Broker or Prop firm and enter a nickname.
2. Copy the pairing key within 15 minutes. Install the supplied Machalii.ex5 in desktop MetaTrader 5 under MQL5/Experts. Refresh Navigator.
3. Allow WebRequest to https://srv2211706.hstgr.cloud in Expert Advisors settings. Attach once to a forex chart, enter PairingKey and verify the Portal address. Use one running desktop terminal per simultaneous account. Keep your broker password in MT5.
4. Check the account suffix, broker server, mode, number of recognized currency pairs, lots and position cap. Start in SignalsOnly. DemoOnly restricts orders to demo. IncludeLive can place real orders. Platform and EA trading permissions must also allow orders.
5. Only activate if your provider permits automated trading and you've reviewed the settings. Fixed lots and position counts do not enforce a prop firm's daily or total drawdown rules. No performance claims are made.

MT5 polls every eight seconds. Permission for new orders expires locally after 13 seconds without renewal. Pause takes effect on synchronization and does not close positions. Management of existing EA positions requires the terminal and its trading permissions to remain enabled. Disconnecting a key does not uninstall the EA. Never attach duplicate instances to an account.

## Data and deployment

The portal receives MT5 login number, server, account type, EA permission status, trade size, limit and counts over HTTPS. It stores the last four digits and a binding hash, not the full login. Terminal reports are self-reported, not independent broker verification. Access and pairing keys are stored as hashes. The web service has no broker credentials. Source for the EA is private. The EX5 is distributed as a compiled download.

Run npm start with Node.js 22 or later. The HTTP service listens on loopback port 3647. Set DATA to a private writable directory. Use a single process and back up accounts.json securely. Caddyfile and machalii.service provide the production proxy and service configuration. Use your own hostname in Caddy and the MT5 Portal input for another installation.

Run npm ci and npm test with Chrome installed, setting CHROME to your browser executable if needed. Tests use a temporary database and simulated terminal requests. They never send trades.

