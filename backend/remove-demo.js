const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;
const assert = require('node:assert/strict');

module.exports = async function removeDemo() {
  const db = mongoose.connection.db;
  assert.equal(db.databaseName, 'social-post-db');
  const author = new ObjectId('6b2fa8d86f841bbd261a79c6');
  const reader = new ObjectId('6b2fa8e06f841bbd261a79ca');
  const users = { $or: [
    { _id: author, username: 'DemoAuthor525657', email: 'demoauthor525657@example.invalid' },
    { _id: reader, username: 'DemoReader525657', email: 'demoreader525657@example.invalid' }
  ] };
  const posts = {
    username: 'DemoAuthor525657', userId: author, likes: { $size: 0 },
    $or: [
      { _id: new ObjectId('6b2fa8d96f841bbd261a79c7'), text: 'Hello from MiniSocial 525657', comments: { $size: 0 } },
      { _id: new ObjectId('6b2fa8da6f841bbd261a79c8'), text: '', comments: { $size: 0 } },
      { _id: new ObjectId('6b2fa8db6f841bbd261a79c9'), text: 'Photo check 525657', comments: { $size: 1 },
        'comments.0.userId': reader, 'comments.0.username': 'DemoReader525657', 'comments.0.comment': 'Reply 525657' }
    ]
  };
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const p = db.collection('posts'), u = db.collection('users');
      const remaining = () => Promise.all([
        u.countDocuments({_id: {$in: [author, reader]}}, { session }),
        p.countDocuments({$or: ['userId','comments.userId','likes.userId'].map(k => ({[k]: {$in: [author,reader]}}))}, { session })
      ]);
      const counts = await remaining();
      if (!counts.some(Boolean)) return;
      assert.deepEqual(counts, [2,3]);
      assert.equal((await p.deleteMany(posts, {session})).deletedCount,3);
      assert.equal((await u.deleteMany(users, {session})).deletedCount,2);
      assert.deepEqual(await remaining(), [0,0]);
    });
    console.log('Demo cleanup verified: zero demo accounts, posts or interactions');
  } finally { await session.endSession(); }
};
