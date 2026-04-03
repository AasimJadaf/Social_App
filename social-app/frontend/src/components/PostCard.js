import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Avatar,
  Typography,
  IconButton,
  TextField,
  Button,
  Collapse,
  Divider,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  Tooltip
} from '@mui/material';
import {
  FavoriteBorder,
  Favorite,
  ChatBubbleOutline,
  MoreVert,
  Delete,
  Send,
  KeyboardArrowDown,
  KeyboardArrowUp
} from '@mui/icons-material';
import TimeAgo from 'react-timeago';
import { useAuth } from '../context/AuthContext';

function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    '#6C63FF', '#FF6584', '#43E97B', '#FA8231',
    '#A29BFE', '#FD79A8', '#00CEC9', '#FDCB6E'
  ];
  return colors[Math.abs(hash) % colors.length];
}

export default function PostCard({ post, onLike, onComment, onDelete }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [liking, setLiking] = useState(false);

  const isOwner = user?._id === post.user?.toString() || user?.username === post.username;
  const avatarColor = stringToColor(post.username || 'U');
  const initials = post.username?.slice(0, 2).toUpperCase() || '?';

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    await onLike(post._id);
    setLiking(false);
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || submitting) return;
    setSubmitting(true);
    const ok = await onComment(post._id, commentText);
    if (ok) setCommentText('');
    setSubmitting(false);
  };

  return (
    <Card
      sx={{
        mb: 2,
        bgcolor: 'background.paper',
        border: '1px solid rgba(255,255,255,0.06)',
        transition: 'transform 0.15s, border-color 0.2s',
        '&:hover': {
          borderColor: 'rgba(108,99,255,0.2)',
          transform: 'translateY(-1px)'
        }
      }}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>

        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ width: 42, height: 42, bgcolor: avatarColor, fontSize: '0.85rem', fontWeight: 700 }}>
              {initials}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                @{post.username}
              </Typography>
              <Typography variant="caption" color="text.disabled">
                <TimeAgo date={post.createdAt} />
              </Typography>
            </Box>
          </Box>

          {isOwner && (
            <>
              <IconButton
                size="small"
                onClick={(e) => setAnchorEl(e.currentTarget)}
                sx={{ color: 'text.disabled', mt: -0.5, mr: -0.5 }}
              >
                <MoreVert fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                PaperProps={{
                  sx: {
                    bgcolor: 'background.paper',
                    border: '1px solid rgba(108,99,255,0.2)',
                    borderRadius: 2
                  }
                }}
              >
                <MenuItem
                  onClick={() => {
                    setAnchorEl(null);
                    onDelete(post._id);
                  }}
                  sx={{ color: 'error.main', fontSize: '0.9rem' }}
                >
                  <ListItemIcon>
                    <Delete fontSize="small" sx={{ color: 'error.main' }} />
                  </ListItemIcon>
                  Delete Post
                </MenuItem>
              </Menu>
            </>
          )}
        </Box>

        {/* Content */}
        {post.content && (
          <Typography
            variant="body2"
            sx={{
              mb: post.image ? 1.5 : 0,
              fontSize: '0.95rem',
              lineHeight: 1.6,
              color: 'text.primary',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}
          >
            {post.content}
          </Typography>
        )}

        {/* Image */}
        {post.image && (
          <Box
            component="img"
            src={post.image}
            alt="post"
            sx={{
              width: '100%',
              maxHeight: 400,
              objectFit: 'cover',
              borderRadius: 2,
              display: 'block',
              mt: post.content ? 0 : 0
            }}
          />
        )}

        {/* Stats row */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mt: 1.5,
            pt: 1.5,
            borderTop: '1px solid rgba(255,255,255,0.05)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {/* Like Button */}
            <Tooltip
              title={
                post.likedBy?.length
                  ? post.likedBy.slice(0, 5).join(', ') +
                    (post.likedBy.length > 5 ? ` +${post.likedBy.length - 5} more` : '')
                  : ''
              }
            >
              <span>
                <IconButton
                  size="small"
                  onClick={handleLike}
                  disabled={liking}
                  sx={{
                    color: post.isLiked ? '#FF6584' : 'text.secondary',
                    transition: 'transform 0.15s, color 0.15s',
                    '&:hover': { transform: 'scale(1.2)', color: '#FF6584' }
                  }}
                >
                  {post.isLiked ? (
                    <Favorite sx={{ fontSize: 20 }} />
                  ) : (
                    <FavoriteBorder sx={{ fontSize: 20 }} />
                  )}
                </IconButton>
              </span>
            </Tooltip>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 16 }}>
              {post.likesCount || 0}
            </Typography>

            {/* Comment toggle */}
            <IconButton
              size="small"
              onClick={() => setShowComments((v) => !v)}
              sx={{
                ml: 1,
                color: showComments ? 'primary.main' : 'text.secondary',
                '&:hover': { color: 'primary.main' }
              }}
            >
              <ChatBubbleOutline sx={{ fontSize: 19 }} />
            </IconButton>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 16 }}>
              {post.commentsCount || 0}
            </Typography>
          </Box>

          {(post.commentsCount > 0 || post.comments?.length > 0) && (
            <Button
              size="small"
              endIcon={showComments ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
              onClick={() => setShowComments((v) => !v)}
              sx={{
                color: 'text.disabled',
                fontSize: '0.75rem',
                textTransform: 'none',
                '&:hover': { color: 'primary.light' }
              }}
            >
              {showComments ? 'Hide' : 'View'} comments
            </Button>
          )}
        </Box>

        {/* Comments Section */}
        <Collapse in={showComments}>
          <Divider sx={{ mb: 1.5, borderColor: 'rgba(255,255,255,0.05)' }} />

          {/* Add comment input */}
          <Box
            component="form"
            onSubmit={handleComment}
            sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'center' }}
          >
            <Avatar
              sx={{
                width: 30,
                height: 30,
                bgcolor: stringToColor(user?.username || 'U'),
                fontSize: '0.65rem',
                fontWeight: 700,
                flexShrink: 0
              }}
            >
              {user?.username?.slice(0, 2).toUpperCase()}
            </Avatar>
            <TextField
              fullWidth
              size="small"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 8,
                  fontSize: '0.85rem',
                  bgcolor: 'rgba(255,255,255,0.04)',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                  '&:hover fieldset': { borderColor: 'rgba(108,99,255,0.4)' },
                  '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleComment(e);
                }
              }}
            />
            <IconButton
              type="submit"
              size="small"
              disabled={!commentText.trim() || submitting}
              sx={{
                color: commentText.trim() ? 'primary.main' : 'text.disabled',
                flexShrink: 0
              }}
            >
              <Send fontSize="small" />
            </IconButton>
          </Box>

          {/* Comments List */}
          {post.comments && post.comments.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
              {post.comments.map((c) => (
                <Box key={c._id} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                  <Avatar
                    sx={{
                      width: 28,
                      height: 28,
                      bgcolor: stringToColor(c.username || 'U'),
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      flexShrink: 0,
                      mt: 0.2
                    }}
                  >
                    {c.username?.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Box
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.04)',
                      borderRadius: '0 12px 12px 12px',
                      px: 1.5,
                      py: 0.8,
                      flex: 1
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                      <Typography variant="caption" fontWeight={700} color="text.primary">
                        @{c.username}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">
                        <TimeAgo date={c.createdAt} />
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontSize: '0.85rem', lineHeight: 1.5, wordBreak: 'break-word' }}>
                      {c.text}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          ) : (
            <Typography variant="caption" color="text.disabled" sx={{ pl: 1 }}>
              No comments yet. Be the first!
            </Typography>
          )}
        </Collapse>
      </CardContent>
    </Card>
  );
}
