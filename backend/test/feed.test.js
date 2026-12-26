const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const sharp = require('sharp');
const { randomUUID } = require('node:crypto');

test('two accounts, public posts, images and concurrent reactions', async t => {
  const dbName = 'social_test_' + randomUUID().replaceAll('-', '');
  process.env.JWT_SECRET = randomUUID();
  const app = require('../server');
  await mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017', { dbName });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const base = 'http://127.0.0.1:' + server.address().port + '/api/';
  async function call(path, body, token, status = 200) {
    const headers = token ? { Authorization: 'Bearer ' + token } : {};
    if (body && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const response = await fetch(base + path, { method: body ? 'POST' : 'GET', headers, body });
    const data = await response.json();
    assert.equal(response.status, status, path + ' ' + data.message);
    return data;
  }
  const alice = { username: 'Alice', email: 'a@example.org', password: 'test-password' };
  const a = await call('auth/signup', alice, null, 201);
  assert.notEqual((await mongoose.connection.collection('users').findOne()).password, alice.password);
  await call('auth/signup', alice, null, 409);
  await call('auth/login', { ...alice, password: 'invalid' }, null, 401);
  await call('auth/login', alice);
  const b = await call('auth/signup', { ...alice, username: 'Bob', email: 'b@example.org' }, null, 201);
  await call('posts', {}, null, 401);
  await call('posts', { text: '  ' }, a.token, 400);
  await call('posts?limit=-1', null, null, 400);
  const post = await call('posts', { text: 'hello' }, a.token, 201);
  const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: 'red' } }).png().toBuffer();
  for (const text of ['', 'caption', 'invalid']) {
    const form = new FormData();
    form.set('image', new Blob([text === 'invalid' ? 'fake' : png]), 'test.png');
    if (text) form.set('text', text);
    const item = await call('posts', form, a.token, text === 'invalid' ? 400 : 201);
    if (item.image) {
      assert.equal(item.imageData, undefined);
      assert.equal((await fetch(new URL(item.image, base))).headers.get('content-type'), 'image/webp');
    }
  }
  const path = 'posts/' + post._id;
  await Promise.all([1, 2, 3].map(() => call(path + '/like', { liked: true }, b.token)));
  await call(path + '/comment', { comment: ' ' }, b.token, 400);
  await call(path + '/comment', { comment: 'nice' }, b.token);
  const first = await call('posts?limit=2', null, b.token);
  const last = await call('posts?before=' + first.posts[1]._id);
  assert.equal(last.posts.length, 1);
  assert.deepEqual(last.posts[0].likes.map(l => l.username), ['Bob']);
  assert.equal(last.posts[0].comments[0].username, 'Bob');
  assert.equal(last.posts[0].comments[0].comment, 'nice');
  assert.equal((await call(path + '/like', { liked: false }, b.token)).likes.length, 0);
  async function remove(id, token, status) {
    const headers = token ? { Authorization: 'Bearer ' + token } : {};
    const result = await fetch(base + 'posts/' + id, { method: 'DELETE', headers });
    assert.equal(result.status, status);
  }
  await remove(post._id, null, 401);
  await remove('invalid', a.token, 400);
  await remove(post._id, b.token, 403);
  await remove(post._id, a.token, 204);
  await remove(post._id, a.token, 404);
  const photo = first.posts[0];
  await remove(photo._id, a.token, 204);
  assert.equal((await fetch(new URL(photo.image, base))).status, 404);
  assert.deepEqual((await call('posts')).posts.map(p => p._id), [first.posts[1]._id]);
  assert.deepEqual((await mongoose.connection.db.listCollections().toArray()).map(c => c.name).sort(), ['posts', 'users']);
});
