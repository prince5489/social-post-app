const Post = require('../models/Post');

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { text } = req.body;
    let imageUrl = '';

    // Check if an image file was uploaded
    if (req.file) {
      // Store relative path. The frontend will combine this with backend URL.
      imageUrl = `/uploads/${req.file.filename}`;
    }

    if (!text && !imageUrl) {
      return res.status(400).json({ message: 'Post must contain at least text or an image' });
    }

    const newPost = await Post.create({
      userId: req.user.id,
      username: req.user.username,
      text: text || '',
      image: imageUrl,
      likes: [],
      comments: [],
    });

    res.status(201).json(newPost);
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: 'Server error while creating post', error: error.message });
  }
};

// @desc    Get all posts with pagination
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalPosts = await Post.countDocuments();
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
      hasMore: page * limit < totalPosts,
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Server error while fetching posts', error: error.message });
  }
};

// @desc    Like / unlike a post (toggle behavior)
// @route   POST /api/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user already liked the post
    const alreadyLikedIndex = post.likes.findIndex(
      (like) => like.userId.toString() === req.user.id
    );

    if (alreadyLikedIndex > -1) {
      // User has already liked the post, so unlike it
      post.likes.splice(alreadyLikedIndex, 1);
    } else {
      // User has not liked, so add like
      post.likes.push({
        userId: req.user.id,
        username: req.user.username,
      });
    }

    await post.save();
    res.json(post);
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ message: 'Server error while toggling like', error: error.message });
  }
};

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comment
// @access  Private
const commentPost = async (req, res) => {
  try {
    const { comment } = req.body;

    if (!comment || comment.trim() === '') {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const newComment = {
      userId: req.user.id,
      username: req.user.username,
      comment: comment.trim(),
      createdAt: new Date(),
    };

    post.comments.push(newComment);
    await post.save();

    res.json(post);
  } catch (error) {
    console.error('Comment post error:', error);
    res.status(500).json({ message: 'Server error while adding comment', error: error.message });
  }
};

module.exports = {
  createPost,
  getPosts,
  likePost,
  commentPost,
};
