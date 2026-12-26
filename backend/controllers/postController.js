const Post = require('../models/Post');
const sharp = require('sharp');

const author = req => ({ userId: req.user.id, username: req.user.username });
const route = handler => (req, res, next) => handler(req, res).catch(next);

exports.createPost = route(async (req, res) => {
  const { text = '' } = req.body || {};
  if (typeof text !== 'string' || text.length > 4000 || (!text.trim() && !req.file)) {
    return res.status(400).json({ message: 'Add text (up to 4000 characters) or an image' });
  }
  const post = new Post({ ...author(req), text });
  if (req.file) {
    try {
      const input = sharp(req.file.buffer, { limitInputPixels: 25000000 });
      const { format } = await input.metadata();
      if (!['jpeg', 'png', 'gif', 'webp'].includes(format)) throw Error();
      post.imageData = await input.rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp().toBuffer();
      post.image = '/api/posts/' + post.id + '/image';
    } catch {
      return res.status(400).json({ message: 'Select a valid JPEG, PNG, GIF or WebP up to 25 megapixels' });
    }
  }
  await post.save();
  res.status(201).json(await Post.findById(post.id));
});

exports.deletePost = route(async (req, res) => {
  // Check ownership in the delete itself, using only the verified JWT identity.
  const result = await Post.deleteOne({ _id: req.params.id, userId: req.user.id });
  if (result.deletedCount) return res.status(204).end();
  if (await Post.exists({ _id: req.params.id })) {
    return res.status(403).json({ message: 'You can only delete your own posts.' });
  }
  res.status(404).json({ message: 'Post not found.' });
});

exports.image = route(async (req, res) => {
  const post = await Post.findById(req.params.id).select('imageData');
  if (!post?.imageData) return res.sendStatus(404);
  res.type('webp').set('Cache-Control', 'private, no-cache').send(post.imageData);
});

exports.getPosts = route(async (req, res) => {
  const { before, limit = '10' } = req.query;
  if (typeof limit !== 'string' || !/^([1-9]|1[0-9]|20)$/.test(limit) ||
      (before !== undefined && (typeof before !== 'string' || !/^[a-f0-9]{24}$/i.test(before)))) {
    return res.status(400).json({ message: 'Invalid cursor or limit (1–20)' });
  }
  // One extra record tells us if another page exists without counting every post.
  const posts = await Post.find(before ? { _id: { $lt: before } } : {}).sort({ _id: -1 }).limit(Number(limit) + 1).lean();
  const hasMore = posts.length > Number(limit);
  if (hasMore) posts.pop();
  res.json({ posts, hasMore });
});

function respond(res, post) {
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json(post);
}

exports.likePost = route(async (req, res) => {
  const { liked } = req.body || {};
  if (typeof liked !== 'boolean') return res.status(400).json({ message: 'Specify liked as true or false' });
  // Match by account ID so concurrent requests cannot insert a second like.
  const filter = { _id: req.params.id };
  if (liked) filter['likes.userId'] = { $ne: req.user.id };
  const update = liked ? { $push: { likes: author(req) } } : { $pull: { likes: { userId: req.user.id } } };
  const post = await Post.findOneAndUpdate(filter, update, { returnDocument: 'after' });
  respond(res, post || await Post.findById(req.params.id));
});

exports.commentPost = route(async (req, res) => {
  const { comment } = req.body || {};
  if (typeof comment !== 'string' || !comment.trim() || comment.length > 1000) {
    return res.status(400).json({ message: 'Write a comment of 1–1000 characters' });
  }
  const update = { $push: { comments: { ...author(req), comment: comment.trim() } } };
  respond(res, await Post.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after' }));
});
