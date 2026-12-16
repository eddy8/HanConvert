// Footer-only entry point. Generators share the same rendering path via withSiteDirectory.
import { syncSiteLinks } from "./sync-site-tool-directory.mjs";

await syncSiteLinks({ footerOnly: true });
