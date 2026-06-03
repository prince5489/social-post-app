import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Container, Typography, Box, Alert, Snackbar, Button, Paper } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import SkeletonLoader from '../components/SkeletonLoader';
import { Chat as ChatIcon, ArrowUpward as ArrowUpwardIcon } from '@mui/icons-material';

const Feed = () => {
  const { isAuthenticated } = useAuth();
  
  // Feed posts state
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  // Toast notification state
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success', // 'success' | 'error' | 'warning' | 'info'
  });

  const showToast = (message, severity = 'success') => {
    setToast({
      open: true,
      message,
      severity,
    });
  };

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast({ ...toast, open: false });
  };

  // Fetch posts from API
  const fetchPosts = async (pageNum, replace = false) => {
    setLoading(true);
    try {
      const response = await api.get(`/posts?page=${pageNum}&limit=5`);
      const { posts: newPosts, hasMore: moreAvailable } = response.data;
      
      setPosts((prevPosts) => {
        if (replace) return newPosts;
        // Merge without duplicates
        const postMap = new Map();
        prevPosts.forEach(p => postMap.set(p._id, p));
        newPosts.forEach(p => postMap.set(p._id, p));
        return Array.from(postMap.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      });
      
      setHasMore(moreAvailable);
    } catch (error) {
      console.error('Fetch posts error:', error);
      showToast('Error loading posts feed. Please try again.', 'error');
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  // Fetch initial posts on mount or page trigger
  useEffect(() => {
    fetchPosts(page, page === 1);
  }, [page]);

  // Infinite scroll intersection observer setup
  const observer = useRef();
  const lastPostElementRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      
      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );

  // Callback when a new post is successfully created
  const handlePostCreated = (newPost) => {
    // Prepends new post to the top of the feed list
    setPosts((prevPosts) => [newPost, ...prevPosts]);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Create Post Section at Top */}
      {isAuthenticated ? (
        <CreatePost onPostCreated={handlePostCreated} showToast={showToast} />
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 4,
            textAlign: 'center',
            bgcolor: 'primary.light',
            color: 'primary.contrastText',
            borderRadius: 3,
            boxShadow: '0 8px 16px -4px rgba(79, 70, 229, 0.15)',
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Join the conversation!
          </Typography>
          <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
            Log in or sign up to write updates, share photos, and interact with the feed.
          </Typography>
          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              component={Link}
              to="/login"
              variant="contained"
              color="secondary"
              sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: '#f8fafc' } }}
            >
              Log In
            </Button>
            <Button
              component={Link}
              to="/signup"
              variant="outlined"
              color="inherit"
              sx={{ borderColor: 'white', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}
            >
              Sign Up
            </Button>
          </Box>
        </Paper>
      )}

      {/* Public Feed Section */}
      <Box sx={{ mt: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 800, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
          <ChatIcon color="primary" /> Public Feed
        </Typography>

        {initialLoad ? (
          <SkeletonLoader count={3} />
        ) : posts.length > 0 ? (
          <Box>
            {posts.map((post, index) => {
              if (posts.length === index + 1) {
                return (
                  <div ref={lastPostElementRef} key={post._id}>
                    <PostCard post={post} showToast={showToast} />
                  </div>
                );
              } else {
                return <PostCard key={post._id} post={post} showToast={showToast} />;
              }
            })}

            {loading && (
              <Box sx={{ my: 3 }}>
                <SkeletonLoader count={1} />
              </Box>
            )}
            
            {!hasMore && (
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  textAlign: 'center',
                  my: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.5,
                }}
              >
                <ArrowUpwardIcon fontSize="small" /> You're all caught up!
              </Typography>
            )}
          </Box>
        ) : (
          <Paper
            elevation={0}
            sx={{
              p: 6,
              textAlign: 'center',
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: 4,
              bgcolor: 'background.paper',
            }}
          >
            <Typography variant="h6" sx={{ color: 'text.secondary', mb: 1, fontWeight: 700 }}>
              No posts in the feed yet
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
              Be the very first one to publish an update!
            </Typography>
            {isAuthenticated ? (
              <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600 }}>
                Write something above to get started.
              </Typography>
            ) : (
              <Button component={Link} to="/login" variant="contained" color="primary">
                Login to post
              </Button>
            )}
          </Paper>
        )}
      </Box>

      {/* Global Snackbars for notifications */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ width: '100%', borderRadius: 2 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Feed;
