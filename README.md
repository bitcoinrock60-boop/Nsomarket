# EJRail NSO Hub

A cloud-ready platform styled like an EJRail NSO intelligence portal with login/signup and advanced surveillance products.

## Run locally

1. Install dependencies
   ```bash
   npm install
   ```
2. Start the app
   ```bash
   npm start
   ```
3. Open `http://localhost:4000`

## Deploy to Render

1. Push this repository to GitHub.
2. Create a free Render account.
3. Create a new web service and link this repository.
4. Use `npm install` as the build command and `node src/backend/server.js` as the start command.

## Notes

- The app serves a static frontend from `public/`.
- Login/signup is implemented in-browser with temporary session cookies.
- Product catalog includes Pegasus-style surveillance and analysis tools priced between $700 and $8,300.
