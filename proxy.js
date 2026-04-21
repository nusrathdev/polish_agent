const express = require('express');
const cors = require('cors');
const http = require('http');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/generate', (req, res) => {
  const ollamaReq = http.request({
    hostname: 'localhost',
    port: 11434,
    path: '/api/generate',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(JSON.stringify(req.body)),
    },
  }, ollamaRes => {
    res.status(ollamaRes.statusCode);
    console.log('Response status:', ollamaRes.statusCode);
    ollamaRes.pipe(res);
  });

  ollamaReq.on('error', err => {
    console.error('Proxy error:', err);
    res.status(500).send('Proxy error');
  });

  ollamaReq.write(JSON.stringify(req.body));
  ollamaReq.end();
});

app.listen(3000, () => console.log('Raw proxy running on http://localhost:3000'));
