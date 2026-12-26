import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Tooltip, Card, CardHeader, CardContent, CardActions, Avatar, Typography, IconButton, Box, Button, TextField, Collapse, Divider, List, ListItem, ListItemAvatar, ListItemText } from '@mui/material';
import { DeleteOutline, Favorite as FavoriteIcon, FavoriteBorder as FavoriteBorderIcon, ChatBubbleOutline as ChatBubbleOutlineIcon, Send as SendIcon } from '@mui/icons-material';
import { useAuth, api } from '../context/session';
import { getAvatarColor } from './avatar';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || (import.meta.env.PROD ? 'https://social-post-app-938t.onrender.com' : 'http://localhost:5002');

const PostCard = ({ post, showToast, onDeleted }) => {
  const { user, isAuthenticated } = useAuth();
  const [localPost, setLocalPost] = useState(post);
  const [liking, setLiking] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isOwner = isAuthenticated && user.id === post.userId;

  const handleDelete = async () => {
    if (!isOwner || deleting) return;
    setDeleting(true);
    try {
      await api.delete('/posts/' + post._id);
      onDeleted(post._id);
      showToast('Post deleted.');
    } catch (error) {
      if (error.response?.status === 404 && error.response.data?.message === 'Post not found.') {
        onDeleted(post._id);
        showToast('This post was already deleted.', 'info');
      } else {
        showToast(error.response?.data?.message || 'Couldn’t delete the post. Please try again.', 'error');
      }
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const hasLiked = isAuthenticated && localPost.likes?.some(
    (like) => like.userId === user?.id
  );

  const handleLike = async () => {
    if (!isAuthenticated) {
      showToast('You must be logged in to like posts', 'info');
      return;
    }

    setLiking(true);
    // Optimistic UI updates
    const backupPost = { ...localPost };
    let updatedLikes = [...(localPost.likes || [])];
    
    if (hasLiked) {
      updatedLikes = updatedLikes.filter((like) => like.userId !== user.id);
    } else {
      updatedLikes.push({ userId: user.id, username: user.username });
    }

    setLocalPost({ ...localPost, likes: updatedLikes });

    try {
      const response = await api.post(`/posts/${localPost._id}/like`, { liked: !hasLiked });
      // Update with server state
      setLocalPost(response.data);
    } catch (error) {
      console.error('Like error:', error);
      // Revert to backup on failure
      setLocalPost(backupPost);
      showToast(error.response?.data?.message || 'Error updating like status', 'error');
    } finally {
      setLiking(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('You must be logged in to comment', 'info');
      return;
    }
    if (!newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await api.post(`/posts/${localPost._id}/comment`, {
        comment: newComment.trim(),
      });
      setLocalPost(response.data);
      setNewComment('');
      showToast('Comment added!', 'success');
    } catch (error) {
      console.error('Comment error:', error);
      showToast(error.response?.data?.message || 'Failed to add comment', 'error');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const imageUrl = localPost.image ? `${BACKEND_URL}${localPost.image}` : null;
  const postInitials = localPost.username ? localPost.username.substring(0, 2).toUpperCase() : '?';

  return (
    <Card sx={{ mb: 3, border: '1px solid', borderColor: 'divider' }}>
      <CardHeader
        action={isOwner && (
          <Tooltip title="Delete post">
            <IconButton aria-label="Delete post" onClick={() => setConfirmDelete(true)}
              sx={{ '&:hover': { color: 'error.main' } }}>
              <DeleteOutline />
            </IconButton>
          </Tooltip>
        )}
        avatar={
          <Avatar sx={{ bgcolor: getAvatarColor(localPost.username || ''), fontSize: '0.875rem', fontWeight: 700 }}>
            {postInitials}
          </Avatar>
        }
        title={
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {localPost.username}
          </Typography>
        }
        subheader={formatDate(localPost.createdAt)}
      />

      {isOwner && (
        <Dialog open={confirmDelete} onClose={() => !deleting && setConfirmDelete(false)} maxWidth="xs">
          <DialogTitle>Delete this post?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              This will permanently remove the post, its image, likes and comments.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button autoFocus disabled={deleting} onClick={() => setConfirmDelete(false)}>Cancel</Button>
            <Button variant="contained" color="error" disabled={deleting} onClick={handleDelete}>
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      )}

      <CardContent sx={{ pt: 0, pb: 1 }}>
        {localPost.text && (
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', mb: imageUrl ? 2 : 0 }}>
            {localPost.text}
          </Typography>
        )}
      </CardContent>

      {imageUrl && (
        <Box sx={{ width: '100%', bgcolor: 'background.default', maxHeight: 450, overflow: 'hidden', display: 'flex', justifyContent: 'center', borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}>
          <img
            src={imageUrl}
            alt="Post media"
            style={{
              width: '100%',
              maxHeight: '450px',
              objectFit: 'cover',
            }}
            onError={(e) => {
              e.target.style.display = 'none'; // Fallback if image fails to load
            }}
          />
        </Box>
      )}

      {/* Action Footer */}
      <CardActions sx={{ px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider', justifyContent: 'space-between' }}>
        <Box display="flex" alignItems="center" gap={0.5}>
          <IconButton aria-label={hasLiked ? "Unlike" : "Like"} disabled={liking || isSubmittingComment} onClick={handleLike} size="small" color={hasLiked ? 'primary' : 'default'} sx={{ transition: 'scale 0.2s', '&:active': { scale: '0.8' } }}>
            {hasLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          </IconButton>
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', minWidth: 16 }}>
            {localPost.likes?.length || 0}
          </Typography>
        </Box>

        <Button
          onClick={() => setShowComments(!showComments)}
          startIcon={<ChatBubbleOutlineIcon />}
          size="small"
          color="inherit"
          sx={{ color: 'text.secondary', fontWeight: 600 }}
        >
          {localPost.comments?.length || 0} {localPost.comments?.length === 1 ? 'Comment' : 'Comments'}
        </Button>
      </CardActions>

      {/* Expandable comments list */}
      <Collapse in={showComments} timeout="auto" unmountOnExit>
        <Divider />
        <CardContent sx={{ bgcolor: 'action.hover', p: 2 }}>
          {localPost.comments && localPost.comments.length > 0 ? (
            <List sx={{ width: '100%', p: 0, mb: 2 }}>
              {localPost.comments.map((c, index) => {
                const commentInitials = c.username ? c.username.substring(0, 2).toUpperCase() : '?';
                return (
                  <React.Fragment key={c._id || index}>
                    <ListItem alignItems="flex-start" sx={{ px: 0, py: 1.5 }}>
                      <ListItemAvatar sx={{ minWidth: 44 }}>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            bgcolor: getAvatarColor(c.username || ''),
                            fontSize: '0.75rem',
                            fontWeight: 700,
                          }}
                        >
                          {commentInitials}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>
                              {c.username}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {formatDate(c.createdAt)}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography variant="body2" color="text.primary" sx={{ mt: 0.5, wordBreak: 'break-word' }}>
                            {c.comment}
                          </Typography>
                        }
                      />
                    </ListItem>
                    {index < localPost.comments.length - 1 && <Divider component="li" variant="inset" sx={{ ml: 5.5 }} />}
                  </React.Fragment>
                );
              })}
            </List>
          ) : (
            <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', my: 2 }}>
              No comments yet. Be the first to comment!
            </Typography>
          )}

          {isAuthenticated ? (
            <Box component="form" onSubmit={handleCommentSubmit} display="flex" gap={1} mt={1}>
              <TextField
                size="small"
                fullWidth
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                disabled={liking || isSubmittingComment}
                variant="outlined"
                sx={{
                  bgcolor: 'background.paper',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 5,
                  },
                }}
              />
              <IconButton aria-label="Send comment" type="submit" color="primary" disabled={liking || isSubmittingComment || !newComment.trim()} size="small" sx={{ alignSelf: 'center' }}>
                <SendIcon />
              </IconButton>
            </Box>
          ) : (
            <Typography variant="caption" display="block" sx={{ color: 'text.secondary', textAlign: 'center', mt: 1 }}>
              Please login to add a comment.
            </Typography>
          )}
        </CardContent>
      </Collapse>
    </Card>
  );
};

export default PostCard;
