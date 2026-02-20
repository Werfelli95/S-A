const http = require('http');

function makeRequest(path, method, data) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/auth' + path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data ? Buffer.byteLength(data) : 0
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', (e) => reject(e));
        if (data) req.write(data);
        req.end();
    });
}

async function testAuth() {
    const testUser = JSON.stringify({
        name: 'Test User',
        email: `test${Date.now()}@example.com`,
        password: 'password123',
        role: 'student'
    });

    console.log('Testing Registration...');
    try {
        const regRes = await makeRequest('/register', 'POST', testUser);
        console.log('Registration Status:', regRes.status);
        console.log('Registration Response:', regRes.data);

        if (regRes.status === 201) {
            console.log('Testing Login...');
            const loginData = JSON.stringify({
                email: JSON.parse(testUser).email,
                password: 'password123'
            });
            const loginRes = await makeRequest('/login', 'POST', loginData);
            console.log('Login Status:', loginRes.status);
            console.log('Login Response:', loginRes.data);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

testAuth();
