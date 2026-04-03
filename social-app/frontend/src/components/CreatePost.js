import React, { useState, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Avatar,
  IconButton,
  Typography,
  CircularProgress,
  Collapse
} from '@mui/material';
import { Image, Close, Send } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function CreatePost({ onPostCreated }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const fileRef = useRef();

  const initials = user?.username?.slice(0, 2).toUpperCase() || '?';

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be under 5MB');
      return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview('');
    fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!content.trim() && !image) return;
    setLoading(true);
    try {
      const formData = new FormData();
      if (content.trim()) formData.append('content', content.trim());
      if (image) formData.append('image', image);

      const { data } = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onPostCreated(data);
      setContent('');
      removeImage();
      setFocused(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      sx={{
        mb: 2.5,
        bgcolor: 'background.paper',
        border: '1px solid rgba(108,99,255,0.15)',
        transition: 'border-color 0.2s',
        '&:hover': { borderColor: 'rgba(108,99,255,0.35)' }
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
              fontSize: '0.8rem',
              fontWeight: 700,
              flexShrink: 0
            }}
          >
            {initials}
          </Avatar>

          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth
              multiline
              minRows={focused ? 3 : 1}
              maxRows={8}
              placeholder={`What's on your mind, ${user?.username}?`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setFocused(true)}
              variant="standard"
              InputProps={{ disableUnderline: true }}
              sx={{
                '& .MuiInputBase-input': {
                  fontSize: '0.95rem',
                  color: 'text.primary',
                  '&::placeholder': { color: 'text.disabled' }
                }
              }}
            />

            {/* Image Preview */}
            <Collapse in={!!imagePreview}>
              <Box sx={{ position: 'relative', mt: 1.5, display: 'inline-block' }}>
                <Box
                  component="img"
                  src={imagePreview}
                  alt="preview"
                  sx={{
                    maxWidth: '100%',
                    maxHeight: 280,
                    borderRadius: 2,
                    objectFit: 'cover',
                    display: 'block'
                  }}
                />
                <IconButton
                  size="small"
                  onClick={removeImage}
                  sx={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    bgcolor: 'rgba(0,0,0,0.6)',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' }
                  }}
                >
                  <Close fontSize="small" sx={{ color: 'white' }} />
                </IconButton>
              </Box>
            </Collapse>

            {/* Actions Row */}
            <Collapse in={focused || !!content || !!imagePreview}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mt: 1.5,
                  pt: 1.5,
                  borderTop: '1px solid rgba(255,255,255,0.06)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageChange}
                  />
                  <IconButton
                    size="small"
                    onClick={() => fileRef.current.click()}
                    sx={{
                      color: 'text.secondary',
                      '&:hover': { color: 'primary.main' }
                    }}
                  >
                    <Image fontSize="small" />
                  </IconButton>
                  <Typography variant="caption" color="text.disabled">
                    {image ? image.name : 'Add photo'}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  size="small"
                  endIcon={loading ? null : <Send sx={{ fontSize: '0.9rem !important' }} />}
                  onClick={handleSubmit}
                  disabled={loading || (!content.trim() && !image)}
                  sx={{
                    px: 2,
                    py: 0.75,
                    background: 'linear-gradient(135deg, #6C63FF, #9C94FF)',
                    minWidth: 90,
                    '&:hover': { background: 'linear-gradient(135deg, #5A52E0, #8A82EE)' },
                    '&:disabled': { opacity: 0.4 }
                  }}
                >
                  {loading ? <CircularProgress size={16} color="inherit" /> : 'Post'}
                </Button>
              </Box>
            </Collapse>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
