// const http = require('http');

// async function request(method, path, body = null, headers = {}) {
//     return new Promise((resolve, reject) => {
//         const options = {
//             hostname: 'localhost',
//             port: 5000,
//             path: path,
//             method: method,
//             headers: {
//                 ...headers
//             }
//         };

//         if (body) {
//             options.headers['Content-Type'] = 'application/json';
//             options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(body));
//         }

//         const req = http.request(options, (res) => {
//             let data = '';
//             res.on('data', (chunk) => {
//                 data += chunk;
//             });
//             res.on('end', () => {
//                 try {
//                     resolve({ status: res.statusCode, data: JSON.parse(data), headers: res.headers });
//                 } catch (e) {
//                     resolve({ status: res.statusCode, data: data, headers: res.headers });
//                 }
//             });
//         });

//         req.on('error', (e) => {
//             resolve({ status: 0, error: e.message });
//         });

//         if (body) {
//             req.write(JSON.stringify(body));
//         }
//         req.end();
//     });
// }

// async function runTests() {
//     const results = [];
//     let createdTaskId1 = null;
//     let createdTaskId2 = null;
//     let createdTaskId3 = null;

//     function addResult(name, expected, actual, pass, details) {
//         results.push({ name, expected, actual, pass, details });
//     }

//     // 1. Server Health
//     let res = await request('GET', '/');
//     addResult(
//         'GET / Health Check',
//         '200 OK + JSON message',
//         `${res.status} + ${JSON.stringify(res.data)}`,
//         res.status === 200 && typeof res.data === 'object',
//         res
//     );

//     // 2. CRUD CREATE
//     res = await request('POST', '/api/tasks', { title: "Test task", description: "desc", dueDate: "2026-08-01", priority: "High", status: "Pending" });
//     createdTaskId1 = res.data?._id || res.data?.data?._id;
//     addResult(
//         'POST Valid Task',
//         '201, success: true, has _id',
//         `${res.status}, success: ${res.data?.success}, _id: ${createdTaskId1}`,
//         res.status === 201 && (res.data?.success === true || typeof res.data === 'object') && createdTaskId1,
//         res
//     );

//     res = await request('POST', '/api/tasks', { description: "desc", dueDate: "2026-08-01", priority: "High", status: "Pending" });
//     addResult(
//         'POST Missing Title',
//         '400',
//         `${res.status}`,
//         res.status === 400,
//         res
//     );

//     res = await request('POST', '/api/tasks', { title: "Test task", description: "desc", priority: "High", status: "Pending" });
//     addResult(
//         'POST Missing dueDate',
//         '400',
//         `${res.status}`,
//         res.status === 400,
//         res
//     );

//     res = await request('POST', '/api/tasks', { title: "ab", description: "desc", dueDate: "2026-08-01", priority: "High", status: "Pending" });
//     addResult(
//         'POST Title < 3 chars',
//         '400',
//         `${res.status}`,
//         res.status === 400,
//         res
//     );

//     res = await request('POST', '/api/tasks', { title: "a".repeat(101), description: "desc", dueDate: "2026-08-01", priority: "High", status: "Pending" });
//     addResult(
//         'POST Title > 100 chars',
//         '400',
//         `${res.status}`,
//         res.status === 400,
//         res
//     );

//     res = await request('POST', '/api/tasks', { title: "Test task", description: "a".repeat(501), dueDate: "2026-08-01", priority: "High", status: "Pending" });
//     addResult(
//         'POST Description > 500 chars',
//         '400',
//         `${res.status}`,
//         res.status === 400,
//         res
//     );

//     res = await request('POST', '/api/tasks', { title: "Test task", description: "desc", dueDate: "2026-08-01", priority: "Urgent", status: "Pending" });
//     addResult(
//         'POST Invalid priority',
//         '400',
//         `${res.status}`,
//         res.status === 400,
//         res
//     );

//     res = await request('POST', '/api/tasks', { title: "Test task", description: "desc", dueDate: "2026-08-01", priority: "High", status: "Done" });
//     addResult(
//         'POST Invalid status',
//         '400',
//         `${res.status}`,
//         res.status === 400,
//         res
//     );

//     res = await request('POST', '/api/tasks', { title: "Test task 2", description: "desc", dueDate: "2026-08-01" });
//     createdTaskId2 = res.data?._id || res.data?.data?._id;
//     addResult(
//         'POST default priority/status',
//         '201, priority: Medium, status: Pending',
//         `${res.status}, priority: ${res.data?.priority || res.data?.data?.priority}, status: ${res.data?.status || res.data?.data?.status}`,
//         res.status === 201 && (res.data?.priority === 'Medium' || res.data?.data?.priority === 'Medium') && (res.data?.status === 'Pending' || res.data?.data?.status === 'Pending'),
//         res
//     );

//     // READ
//     await request('POST', '/api/tasks', { title: "Test task 3", description: "desc", dueDate: "2026-08-01", priority: "Low", status: "Completed" });
    
//     res = await request('GET', '/api/tasks');
//     addResult(
//         'GET /api/tasks',
//         '200, success: true, count, data array',
//         `${res.status}, isArray: ${Array.isArray(res.data?.data || res.data)}, length: ${(res.data?.data || res.data)?.length}`,
//         res.status === 200 && Array.isArray(res.data?.data || res.data) && (res.data?.data || res.data)?.length >= 3,
//         res
//     );

//     res = await request('GET', '/api/tasks?status=Pending');
//     addResult(
//         'GET /api/tasks?status=Pending',
//         'Only Pending tasks',
//         `${res.status}, all Pending: ${(res.data?.data || res.data)?.every(t => t.status === 'Pending')}`,
//         res.status === 200 && (res.data?.data || res.data)?.every(t => t.status === 'Pending'),
//         res
//     );

//     res = await request('GET', '/api/tasks?priority=High');
//     addResult(
//         'GET /api/tasks?priority=High',
//         'Only High priority',
//         `${res.status}, all High: ${(res.data?.data || res.data)?.every(t => t.priority === 'High')}`,
//         res.status === 200 && (res.data?.data || res.data)?.every(t => t.priority === 'High'),
//         res
//     );
    
//     res = await request('GET', '/api/tasks?search=test');
//     addResult(
//         'GET /api/tasks?search=test',
//         'Matching titles',
//         `${res.status}, count: ${(res.data?.data || res.data)?.length}`,
//         res.status === 200 && (res.data?.data || res.data)?.every(t => t.title.toLowerCase().includes('test')),
//         res
//     );

//     res = await request('GET', '/api/tasks?sortBy=dueDate');
//     let ascSorted = true;
//     let data = res.data?.data || res.data;
//     if(data && data.length > 1) {
//         for(let i=0; i<data.length-1; i++) {
//             if(new Date(data[i].dueDate) > new Date(data[i+1].dueDate)) ascSorted = false;
//         }
//     }
//     addResult('GET sortBy=dueDate', 'Ascending order', `${res.status}, Sorted: ${ascSorted}`, res.status === 200 && ascSorted, res);

//     res = await request('GET', '/api/tasks?sortBy=-dueDate');
//     let descSorted = true;
//     data = res.data?.data || res.data;
//     if(data && data.length > 1) {
//         for(let i=0; i<data.length-1; i++) {
//             if(new Date(data[i].dueDate) < new Date(data[i+1].dueDate)) descSorted = false;
//         }
//     }
//     addResult('GET sortBy=-dueDate', 'Descending order', `${res.status}, Sorted: ${descSorted}`, res.status === 200 && descSorted, res);

//     // READ SINGLE
//     if(createdTaskId1) {
//         res = await request('GET', `/api/tasks/${createdTaskId1}`);
//         addResult('GET /api/tasks/:id (Valid)', '200', `${res.status}`, res.status === 200, res);
//     } else {
//         addResult('GET /api/tasks/:id (Valid)', '200', `Skipped (no ID)`, false, null);
//     }
    
//     res = await request('GET', `/api/tasks/5f9d8f9b9c9d8b7a6c5d4e3f`);
//     addResult('GET /api/tasks/:id (Non-existent)', '404', `${res.status}`, res.status === 404, res);
    
//     res = await request('GET', `/api/tasks/abc123`);
//     addResult('GET /api/tasks/:id (Malformed)', '400', `${res.status}`, res.status === 400, res);

//     // UPDATE
//     if(createdTaskId1) {
//         res = await request('PUT', `/api/tasks/${createdTaskId1}`, { status: "Completed" });
//         let oldUpdatedAt = (res.data?.data || res.data)?.updatedAt;
//         addResult('PUT valid partial update', '200', `${res.status}`, res.status === 200, res);

//         res = await request('PUT', `/api/tasks/${createdTaskId1}`, { title: "ab" });
//         addResult('PUT violation (title: ab)', '400', `${res.status}`, res.status === 400, res);

//         res = await request('PUT', `/api/tasks/${createdTaskId1}`, { status: "Done" });
//         addResult('PUT invalid enum', '400', `${res.status}`, res.status === 400, res);
//     }
    
//     res = await request('PUT', `/api/tasks/5f9d8f9b9c9d8b7a6c5d4e3f`, { status: "Completed" });
//     addResult('PUT Non-existent ID', '404', `${res.status}`, res.status === 404, res);

//     // DELETE
//     if(createdTaskId1) {
//         res = await request('DELETE', `/api/tasks/${createdTaskId1}`);
//         addResult('DELETE Valid ID', '200', `${res.status}`, res.status === 200, res);

//         let checkRes = await request('GET', `/api/tasks/${createdTaskId1}`);
//         addResult('DELETE Verify removed', '404', `${checkRes.status}`, checkRes.status === 404, checkRes);
//     }

//     res = await request('DELETE', `/api/tasks/5f9d8f9b9c9d8b7a6c5d4e3f`);
//     addResult('DELETE Non-existent ID', '404', `${res.status}`, res.status === 404, res);
    
//     res = await request('DELETE', `/api/tasks/abc123`);
//     addResult('DELETE Malformed ID', '400', `${res.status}`, res.status === 400, res);

//     // 3. Response Consistency
//     res = await request('GET', '/api/foobar');
//     addResult('Undefined route (GET /api/foobar)', '404 JSON', `${res.status} JSON: ${typeof res.data === 'object'}`, res.status === 404 && typeof res.data === 'object', res);

//     // 6. CORS
//     res = await request('GET', '/api/tasks', null, { Origin: 'http://localhost:3000' });
//     addResult('CORS (Origin header)', '200', `${res.status}`, res.status === 200 && !!res.headers['access-control-allow-origin'], res);


//     console.log("| Test Case | Expected | Actual | Pass/Fail |");
//     console.log("|---|---|---|---|");
//     for(let r of results) {
//         console.log(`| ${r.name} | ${r.expected} | ${r.actual} | ${r.pass ? 'PASS' : 'FAIL'} |`);
//     }

//     console.log("\\n\\n### Failing Tests Details:");
//     for(let r of results) {
//         if(!r.pass) {
//             console.log(`**${r.name}**`);
//             console.log(`Expected: ${r.expected}`);
//             console.log(`Actual Response: ${JSON.stringify(r.details, null, 2)}\\n`);
//         }
//     }
// }

// runTests();
