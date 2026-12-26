import { useState, useRef, useEffect } from 'react';
import { Card, Button, TextField, Box, Avatar, IconButton, CircularProgress } from '@mui/material';
import { PhotoCamera as PhotoCameraIcon, Close as CloseIcon, Send as SendIcon } from '@mui/icons-material';
import { useAuth, api } from '../context/session';
import { getAvatarColor } from './avatar';

const CreatePost = ({ onPostCreated, showToast }) => {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => () => { if (imagePreview) URL.revokeObjectURL(imagePreview); }, [imagePreview]);
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Only images (JPEG, PNG, GIF, WEBP) are allowed', 'error');
      return;
    }

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size cannot exceed 5MB', 'error');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!text.trim() && !imageFile) {
      showToast('Please add text or an image to share', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      if (text.trim()) {
        formData.append('text', text.trim());
      }
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const response = await api.post('/posts', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Reset state on success
      setText('');
      handleRemoveImage();
      showToast('Post created successfully!', 'success');

      if (onPostCreated) {
        onPostCreated(response.data);
      }
    } catch (error) {
      console.error('Submit post error:', error);
      showToast(error.response?.data?.message || 'Failed to create post', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const username = user?.username || 'User';
  const initials = username.substring(0, 2).toUpperCase();

  return (
    <Card sx={{ p: { xs: 1.5, sm: 2.5 }, mb: 3, border: '1px solid', borderColor: 'divider' }}>
      <Box display="flex" gap={2} alignItems="flex-start">
        <Avatar
          sx={{
            bgcolor: getAvatarColor(username),
            fontWeight: 700,
            fontSize: '0.875rem',
            width: 40,
            height: 40,
          }}
        >
          {initials}
        </Avatar>

        <Box component="form" onSubmit={handleSubmit} flexGrow={1} minWidth={0}>
          <TextField
            inputProps={{ maxLength: 4000 }}
            multiline
            rows={2}
            fullWidth
            placeholder={`What's on your mind, ${username}?`}
            variant="standard"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isSubmitting}
            InputProps={{
              disableUnderline: true,
              style: { fontSize: '1rem' },
            }}
          />

          {imagePreview && (
            <Box position="relative" mt={2} borderRadius={2} overflow="hidden" bgcolor="background.default" maxHeight={300} display="flex" justifyContent="center">
              <img
                src={imagePreview}
                alt="Upload preview"
                style={{
                  maxHeight: '300px',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
              <IconButton
                onClick={handleRemoveImage}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  bgcolor: 'rgba(0, 0, 0, 0.6)',
                  color: 'white',
                  '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.8)' },
                }}
                size="small"
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          <Box display="flex" justifyContent="space-between" alignItems="center" mt={2} pt={1.5} sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
            <Box>
              <input
                type="file"
                accept="image/*"
                id="post-image-file"
                style={{ display: 'none' }}
                ref={fileInputRef}
                onChange={handleImageChange}
                disabled={isSubmitting}
              />
              <label htmlFor="post-image-file">
                <Button
                  component="span"
                  variant="text"
                  color="primary"
                  size="small"
                  startIcon={<PhotoCameraIcon />}
                  disabled={isSubmitting}
                  sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                >
                  Photo
                </Button>
              </label>
            </Box>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              endIcon={isSubmitting ? null : <SendIcon />}
              disabled={isSubmitting || (!text.trim() && !imageFile)}
              sx={{ px: 2.5 }}
            >
              {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Post'}
            </Button>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default CreatePost;
