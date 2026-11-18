// Serves the web export in dist/ for the browser tests. No caching, single-page fallback to index.html.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','dist');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.ico':'image/x-icon','.map':'application/json'};
exports.serve=(port=8184)=>new Promise((resolve,reject)=>{
  if(!fs.existsSync(path.join(root,'index.html')))return reject(new Error('dist/ is missing. Run npm run build:web first.'));
  const server=http.createServer((req,res)=>{
    let file=path.join(root,decodeURIComponent(new URL(req.url,'http://x').pathname));
    if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory())file=path.join(root,'index.html');
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    fs.createReadStream(file).pipe(res);
  });
  server.on('error',reject).listen(port,'127.0.0.1',()=>resolve(server));
});
if(require.main===module)exports.serve(Number(process.env.PORT)||8184).then(()=>console.log('Serving dist/ at http://127.0.0.1:'+(process.env.PORT||8184)));
