const router = require('express').Router();
const multer = require('multer');
const { protect } = require('../middleware/authMiddleware');
const posts = require('../controllers/postController');
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 1, fieldSize: 16000 } });

router.post('/', protect, (req, res, next) => {
  upload.single('image')(req, res, err => {
    if (err) return res.status(400).json({ message: 'Upload one image up to 5 MB and optional text' });
    next();
  });
}, posts.createPost);
router.get('/', posts.getPosts);
router.delete('/:id', protect, posts.deletePost);
router.get('/:id/image', posts.image);
router.post('/:id/like', protect, posts.likePost);
router.post('/:id/comment', protect, posts.commentPost);
module.exports = router;
