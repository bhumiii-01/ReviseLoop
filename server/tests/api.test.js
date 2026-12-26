const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

process.env.JWT_SECRET = 'test-secret';

let mongo;
let token;

// A temporary in-memory database, so tests never touch real data.
test.before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const res = await request(app)
    .post('/api/auth/signup')
    .send({ name: 'Test', email: 'test@example.com', password: 'password123' })
    .expect(201);
  token = res.body.token;
});

test.after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

// Sends requests as the logged-in test user.
const authed = () => request.agent(app).set('Authorization', `Bearer ${token}`);

test('create, review, update and delete a question', async () => {
  const created = await authed()
    .post('/api/questions')
    .send({ prompt: 'What is a closure?', topic: 'JavaScript', box: 5 })
    .expect(201);
  assert.strictEqual(created.body.box, 1, 'client cannot set the box');
  const url = `/api/questions/${created.body._id}`;

  const due = await authed().get('/api/questions?due=true').expect(200);
  assert.strictEqual(due.body.length, 1);

  const reviewed = await authed().post(`${url}/reviews`).send({ rating: 'good' }).expect(200);
  assert.strictEqual(reviewed.body.box, 2);
  assert.strictEqual(reviewed.body.reviews.length, 1);

  const afterReview = await authed().get('/api/questions?due=true').expect(200);
  assert.strictEqual(afterReview.body.length, 0);

  await authed().patch(url).send({ topic: 'JS' }).expect(200);
  await authed().delete(url).expect(204);
  await authed().get(url).expect(404);
});

test('bad input gets a clear 400 response', async () => {
  const missing = await authed().post('/api/questions').send({}).expect(400);
  assert.match(missing.body.error, /Question is required/);
  await authed().get('/api/questions/not-an-id').expect(400);
  await authed()
    .post(`/api/questions/${new mongoose.Types.ObjectId()}/reviews`)
    .send({ rating: 'great' })
    .expect(400);
});

test('questions are private to their owner', async () => {
  await request(app).get('/api/questions').expect(401);
  const mine = await authed().post('/api/questions').send({ prompt: 'Private?', topic: 'Auth' }).expect(201);
  const other = await request(app)
    .post('/api/auth/signup')
    .send({ name: 'Other', email: 'other@example.com', password: 'password123' })
    .expect(201);
  await request(app)
    .get(`/api/questions/${mine.body._id}`)
    .set('Authorization', `Bearer ${other.body.token}`)
    .expect(404);
});
