const http = require('http');
const ngrok = require(process.env.APPDATA + '\\npm\\node_modules\\@expo\\ngrok');
const server = http.createServer((req,res)=>{res.end('ok');});
server.listen(8099, async () => {
  console.log('server-listening');
  try {
    const url = await ngrok.connect({
      addr: 8099,
      authtoken_from_env: false,
      configPath: process.env.USERPROFILE + '\\.expo\\ngrok.yml',
      onLogEvent: (msg) => console.log('NGROK_LOG', msg),
      onStatusChange: (status) => console.log('NGROK_STATUS', status),
    });
    console.log('NGROK_URL', url);
  } catch (e) {
    console.error('NGROK_ERROR', e && e.body ? JSON.stringify(e.body) : (e && e.stack) || String(e));
  } finally {
    setTimeout(async () => {
      try { await ngrok.kill(); } catch {}
      server.close(() => process.exit(0));
    }, 5000);
  }
});
