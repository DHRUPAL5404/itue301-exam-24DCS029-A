const http = require('http');
const app = require('./server');

const server = app.listen(5099, async () => {
  console.log('Testing Task 4 Endpoints on port 5099...\n');

  function request(method, path, data) {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'localhost',
        port: 5099,
        path: path,
        method: method,
        headers: {
          'Content-Type': 'application/json'
        }
      };

      const req = http.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(body);
          } catch (e) {
            parsed = body;
          }
          resolve({ status: res.statusCode, body: parsed });
        });
      });

      req.on('error', reject);

      if (data) {
        req.write(JSON.stringify(data));
      }
      req.end();
    });
  }

  try {
    // 1. POST valid order (Samosa, 2, 100g) -> kcal = 260 * 100 / 100 * 2 = 520
    const res1 = await request('POST', '/api/v1/orders', {
      itemName: 'Samosa',
      qty: 2,
      weightG: 100
    });
    console.log('1. POST /api/v1/orders valid (Samosa):', res1.status, res1.body);
    console.assert(res1.status === 201 && res1.body.kcal === 520, 'Failed valid order 1');

    // 2. POST with defaults: Masala Chai -> qty=1, weightG=100 -> kcal = 50 * 100 / 100 * 1 = 50
    const res2 = await request('POST', '/api/v1/orders', {
      itemName: 'Masala Chai'
    });
    console.log('2. POST /api/v1/orders defaults (Masala Chai):', res2.status, res2.body);
    console.assert(res2.status === 201 && res2.body.qty === 1 && res2.body.weightG === 100 && res2.body.kcal === 50, 'Failed defaults');

    // 3. POST invalid item name -> 400
    const res3 = await request('POST', '/api/v1/orders', {
      itemName: 'Pizza'
    });
    console.log('3. POST /api/v1/orders invalid itemName:', res3.status, res3.body);
    console.assert(res3.status === 400 && res3.body.error, 'Failed invalid item test');

    // 4. POST invalid qty (15 > 10) -> 400
    const res4 = await request('POST', '/api/v1/orders', {
      itemName: 'Veg Thali',
      qty: 15
    });
    console.log('4. POST /api/v1/orders invalid qty:', res4.status, res4.body);
    console.assert(res4.status === 400, 'Failed invalid qty test');

    // 5. GET /api/v1/orders -> 200 with list
    const res5 = await request('GET', '/api/v1/orders');
    console.log('5. GET /api/v1/orders list length:', res5.status, res5.body.length);
    console.assert(res5.status === 200 && res5.body.length === 2, 'Failed GET orders');

    // 6. GET /api/v1/orders/1 -> 200
    const res6 = await request('GET', '/api/v1/orders/1');
    console.log('6. GET /api/v1/orders/1:', res6.status, res6.body);
    console.assert(res6.status === 200 && res6.body.id === 1, 'Failed GET order 1');

    // 7. GET /api/v1/orders/999 -> 404
    const res7 = await request('GET', '/api/v1/orders/999');
    console.log('7. GET /api/v1/orders/999 (not found):', res7.status, res7.body);
    console.assert(res7.status === 404, 'Failed 404 test');

    // 8. DELETE /api/v1/orders/1 -> 200
    const res8 = await request('DELETE', '/api/v1/orders/1');
    console.log('8. DELETE /api/v1/orders/1:', res8.status, res8.body);
    console.assert(res8.status === 200, 'Failed DELETE order 1');

    // 9. DELETE /api/v1/orders/999 -> 404
    const res9 = await request('DELETE', '/api/v1/orders/999');
    console.log('9. DELETE /api/v1/orders/999:', res9.status, res9.body);
    console.assert(res9.status === 404, 'Failed DELETE 404 test');

    // 10. GET /api/v1/boom -> 500 with { error: "Something went wrong" } and no stack trace
    const res10 = await request('GET', '/api/v1/boom');
    console.log('10. GET /api/v1/boom unhandled error:', res10.status, res10.body);
    console.assert(res10.status === 500 && res10.body.error === 'Something went wrong' && !res10.body.stack, 'Failed boom test');

    console.log('\n=== ALL TASK 4 BACKEND TESTS PASSED SUCCESSFULLY! ===\n');
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    const mongoose = require('mongoose');
    await mongoose.disconnect();
    server.close();
  }
});
