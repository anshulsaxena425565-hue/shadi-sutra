# ShaadiSutra production

The frontend uses Social Post's Singapore Appwrite project for email/password authentication. Its registered production origin is https://shadi-sutra.bucketproducts.com. Use /admin to sign in. Access requires an Appwrite JWT resolving to the exact account ID configured as SS_ADMIN_ID in Vercel production. No shared account passwords are reset by ShaadiSutra.

The Vercel endpoint api/studio.js uses SS_SERVICE, a sensitive JSON email/password pair for a dedicated non-admin account. In publishing, ss_records grants it read/create/update and ss_audit grants read/create only. Both tables use required kind (string 32) and payload (mediumtext) columns with row security disabled. Keep these tables private. Do not expose SS_SERVICE to Vite. The service caches its Appwrite session in memory per running instance. Monitor session creation limits on cold starts. No Social Post media bucket or publishing tables are used.

Use Websites and PDF & image cards to edit visibility and pricing. Save changes publishes both collections. Workshop designs start hidden. Review uploaded code before publishing. Backups include design source and settings, not customer data. Customer access controls are scoped to ShaadiSutra. Suspending a wedding stops public reads and owner updates. Publishing manually grants complimentary public access. Cancelling a pending order is local and does not issue a refund.

The current website checkout adapter is sandbox only. CASHFREE_CLIENT_ID and CASHFREE_CLIENT_SECRET must be sandbox credentials on the server. No credentials means paid sites can save drafts only. Card exports remain free previews. Do not accept production payments without implementing live verification, reconciliation and paid export enforcement. The old functions/cashfree-payments directory is historical and is not the production API.

Run node --test for the catalogue, card suites and mocked API integration checks. Test an authenticated admin session and a separate customer account before launch.
