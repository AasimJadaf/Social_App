import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  CircularProgress,
  Button,
  Snackbar,
  Alert
} from '@mui/material';
import { Refresh } from '@mui/icons-material';
import Navbar from '../components/Navbar';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import api from '../api';

export default function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/posts?limit=20');
      setPosts(data.posts);
    } catch (err) {
      setError('Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setSnack({ open: true, msg: 'Post shared!', severity: 'success' });
  };

  const handleLike = async (postId) => {
    try {
      const { data } = await api.put(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, likes: data.likes, likesCount: data.likesCount, isLiked: data.isLiked, likedBy: data.likedBy }
            : p
        )
      );
    } catch (err) {
      setSnack({ open: true, msg: 'Failed to update like.', severity: 'error' });
    }
  };

  const handleComment = async (postId, text) => {
    try {
      const { data } = await api.post(`/posts/${postId}/comment`, { text });
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? {
                ...p,
                comments: [data.comment, ...p.comments],
                commentsCount: data.commentsCount
              }
            : p
        )
      );
      return true;
    } catch (err) {
      setSnack({ open: true, msg: 'Failed to post comment.', severity: 'error' });
      return false;
    }
  };

  const handleDelete = async (postId) => {
    try {
      await api.delete(`/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      setSnack({ open: true, msg: 'Post deleted.', severity: 'info' });
    } catch (err) {
      setSnack({ open: true, msg: 'Failed to delete post.', severity: 'error' });
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />

      <Container maxWidth="sm" sx={{ pt: { xs: 9, sm: 10 }, pb: 4 }}>
        <CreatePost onPostCreated={handlePostCreated} />

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
            <CircularProgress sx={{ color: 'primary.main' }} />
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: 'center', mt: 6 }}>
            <Typography color="error" mb={2}>
              {error}
            </Typography>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchPosts}
            >
              Retry
            </Button>
          </Box>
        ) : posts.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              mt: 8,
              p: 4,
              borderRadius: 4,
              border: '1px dashed rgba(108,99,255,0.3)'
            }}
          >
            <Typography variant="h6" color="text.secondary" mb={1}>
              No posts yet!
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Be the first to share something ✨
            </Typography>
          </Box>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onLike={handleLike}
              onComment={handleComment}
              onDelete={handleDelete}
            />
          ))
        )}
      </Container>

      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnack({ ...snack, open: false })}
          severity={snack.severity}
          sx={{ borderRadius: 3 }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
