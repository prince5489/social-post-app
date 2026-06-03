import React, { useContext } from 'react';
import { AppBar, Toolbar, Typography, Button, Avatar, Box, Container, Tooltip, IconButton } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SpaceDashboard as SpaceDashboardIcon, Logout as LogoutIcon, Login as LoginIcon, PersonAdd as PersonAddIcon, LightMode as LightModeIcon, DarkMode as DarkModeIcon } from '@mui/icons-material';
import { ColorModeContext } from '../App';

// Dynamic color generator for avatar matching modern style
const getAvatarColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  let color = '#';
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    color += `00${value.toString(16)}`.slice(-2);
  }
  return color;
};

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { mode, toggleColorMode } = useContext(ColorModeContext);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const username = user?.username || '';
  const initials = username ? username.substring(0, 2).toUpperCase() : '?';

  return (
    <AppBar position="sticky" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', color: 'text.primary' }}>
      <Container maxWidth="md">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between', minHeight: { xs: 56, sm: 64 } }}>
          {/* Logo Section */}
          <Box display="flex" alignItems="center" component={Link} to={isAuthenticated ? '/' : '/login'} sx={{ textDecoration: 'none', color: 'primary.main', gap: 1 }}>
            <SpaceDashboardIcon sx={{ fontSize: 28 }} />
            <Typography variant="h6" component="div" sx={{ color: 'text.primary', fontWeight: 800 }}>
              MiniSocial
            </Typography>
          </Box>

          {/* Controls Section */}
          <Box display="flex" alignItems="center" gap={1.5}>
            <Tooltip title={mode === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}>
              <IconButton 
                onClick={toggleColorMode} 
                color="inherit" 
                size="small"
                sx={{ 
                  transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)', 
                  '&:hover': { transform: 'rotate(25deg)' } 
                }}
              >
                {mode === 'dark' ? <LightModeIcon sx={{ color: '#fbbf24' }} /> : <DarkModeIcon />}
              </IconButton>
            </Tooltip>

            {isAuthenticated ? (
              <>
                <Tooltip title={`Logged in as ${username}`}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        bgcolor: getAvatarColor(username),
                        fontSize: '0.875rem',
                        fontWeight: 700,
                        border: '2px solid #fff',
                        boxShadow: '0 0 0 2px rgba(79, 70, 229, 0.2)',
                      }}
                    >
                      {initials}
                    </Avatar>
                    <Typography variant="body2" sx={{ fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
                      {username}
                    </Typography>
                  </Box>
                </Tooltip>

                <Button
                  onClick={handleLogout}
                  variant="outlined"
                  size="small"
                  color="inherit"
                  startIcon={<LogoutIcon />}
                  sx={{ borderColor: 'divider', ml: 1 }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  component={Link}
                  to="/login"
                  variant="text"
                  startIcon={<LoginIcon />}
                  sx={{ color: 'text.secondary' }}
                >
                  Login
                </Button>
                <Button
                  component={Link}
                  to="/signup"
                  variant="contained"
                  color="primary"
                  startIcon={<PersonAddIcon />}
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
export { getAvatarColor };
