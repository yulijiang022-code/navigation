const https = require('https');
https.get('https://api.pexels.com/v1/search?query=guide%20dog&per_page=1', {
  headers: {
    'Authorization': '563492ad6f917000010000018a1aebd51b754cd99708dcabb41db0e0' // Publicly known free pexels key
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log(data));
});
