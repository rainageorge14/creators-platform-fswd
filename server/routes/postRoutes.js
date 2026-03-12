import express from 'express';
import protect from '../middleware/auth.js';
import Post from '../models/Post.js';
import {
  getPosts,
  getPostById,
  updatePost,
  deletePost
} from '../controllers/postController.js';

const postRoutes = (io) => {
  const router = express.Router();

  // Create post and notify connected clients
  router.post('/', protect, async (req, res, next) => {
    try {
      const { title, content, category, status } = req.body;

      if (!title?.trim()) {
        return res.status(400).json({ message: 'Title is required' });
      }

      if (!content?.trim()) {
        return res.status(400).json({ message: 'Content is required' });
      }

      const post = await Post.create({
        title: title.trim(),
        content: content.trim(),
        category,
        status,
        author: req.user._id
      });

      const payload = {
        message: `New post created by ${req.user.name}`,
        post: {
          _id: post._id,
          title: post.title,
          createdBy: req.user.name
        }
      };

      io.emit('newPost', payload);
      console.log('📣 Emitted newPost event:', payload);

      res.status(201).json({
        success: true,
        data: post
      });
    } catch (error) {
      next(error);
    }
  });

  // Keep existing CRUD routes
  router.route('/')
    .get(protect, getPosts);

  router.route('/:id')
    .get(protect, getPostById)
    .put(protect, updatePost)
    .delete(protect, deletePost);

  return router;
};

export default postRoutes;