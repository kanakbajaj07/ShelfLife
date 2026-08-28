const http = require('http');

const data = JSON.stringify({
  store_id: "c20cf67a-dc47-49f3-a65c-619f72b64010", // valid uuid format just in case
  sale_number: "SALE-" + Date.now(),
  payment_method: "UPI",
  notes: "Test Sale",
  items: [
    {
      product_id: "7820a45e-49b8-4c12-87f5-a7c3fb3c6395", // valid uuid format
      quantity: 1
    }
  ]
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/sales',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => console.log('Response:', res.statusCode, body));
});

req.on('error', (e) => console.error(e));
req.write(data);
req.end();
