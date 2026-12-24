# FIXTRIX Admin

## Vercel client demo

Import the Admin repository as its own Vercel project with the repository root as the project directory. The included vercel.json runs `npm run build:demo` and publishes only `dist`. Leave environment variables empty. The demo is public, uses a simulated client-side login with no security guarantees, and uses fictional data stored in each browser. Use Reset demo to clear edits. Never enter customer information or real credentials.

For a local demo preview run `npm run build:demo` then `npm start`. This build does not connect to customer bookings, rider GPS or payment providers.

## Connected staff panel

Start the FIXTRIX backend on http://localhost:4100 first. From this repository run `npm run dev` and open http://127.0.0.1:5181. The local server uses Node.js built-ins. No frontend checkout or npm install is needed to serve the panel.

Use the staff email, password and authenticator configured on the backend. Keep credentials out of this repository. The separate local panel uses its own session cookie so a customer can stay signed in during testing.

Run `npm run build` to copy the self-contained panel to `dist/index.html`. Run `npm start` to preview that build locally after stopping the dev server.

For production, serve the panel through the backend at `/admin` or configure an HTTPS admin host with same-origin routes for `/api` and `/rider`, an explicit backend origin policy and a link to the public website. A static upload alone cannot authenticate staff. The included server is for loopback development only.

