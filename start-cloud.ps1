cd "C:\Users\dell\Desktop\tor data\DevToolsMarketCloud"
if (-not (Test-Path node_modules)) {
  npm install
}
npm start
