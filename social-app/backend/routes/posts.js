const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');
const { upload, cloudinary } = require('../middleware/cloudinary');

// @route   GET /api/posts
// @desc    Get all posts (feed) - newest first
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Post.countDocuments();

    // Add isLiked flag for current user
    const postsWithMeta = posts.map((post) => ({
      ...post,
      isLiked: post.likes.some(
        (id) => id.toString() === req.user._id.toString()
      ),
      likesCount: post.likes.length,
      commentsCount: post.comments.length
    }));

    res.json({
      posts: postsWithMeta,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/posts
// @desc    Create a new post
// @access  Private
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { content } = req.body;
    const imageUrl = req.file ? req.file.path : '';
    const imagePublicId = req.file ? req.file.filename : '';

    if (!content && !imageUrl) {
      return res.status(400).json({
        message: 'Post must have either text content or an image'
      });
    }

    const post = await Post.create({
      user: req.user._id,
      username: req.user.username,
      content: content || '',
      image: imageUrl,
      imagePublicId
    });

    res.status(201).json({
      ...post.toObject(),
      isLiked: false,
      likesCount: 0,
      commentsCount: 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/posts/:id/like
// @desc    Toggle like on a post
// @access  Private
router.put('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user._id;
    const username = req.user.username;
    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userId.toString()
    );

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId.toString()
      );
      post.likedBy = post.likedBy.filter((u) => u !== username);
    } else {
      post.likes.push(userId);
      post.likedBy.push(username);
    }

    await post.save();

    res.json({
      likes: post.likes,
      likedBy: post.likedBy,
      likesCount: post.likes.length,
      isLiked: !alreadyLiked
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/posts/:id/comment
// @desc    Add a comment to a post
// @access  Private
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = {
      user: req.user._id,
      username: req.user.username,
      text: text.trim()
    };

    post.comments.push(comment);
    await post.save();

    const newComment = post.comments[post.comments.length - 1];

    res.status(201).json({
      comment: newComment,
      commentsCount: post.comments.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/posts/:id/comments
// @desc    Get all comments for a post
// @access  Private
router.get('/:id/comments', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).select('comments');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post.comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post
// @access  Private (owner only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    // Delete image from Cloudinary if it exists
    if (post.imagePublicId) {
      await cloudinary.uploader.destroy(post.imagePublicId);
    }

    await post.deleteOne();

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
