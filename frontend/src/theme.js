import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) => {
  return createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'dark' ? '#6366f1' : '#4f46e5', // Indigo
        light: mode === 'dark' ? '#818cf8' : '#6366f1',
        dark: mode === 'dark' ? '#4f46e5' : '#3730a3',
        contrastText: '#ffffff',
      },
      secondary: {
        main: '#ec4899', // Bright Pink
        light: '#f472b6',
        dark: '#be185d',
        contrastText: '#ffffff',
      },
      background: {
        default: mode === 'dark' ? '#090d16' : '#f8fafc', // Slick deep slate-black vs soft light gray-blue
        paper: mode === 'dark' ? '#111827' : '#ffffff',   // Darker card vs white card
      },
      text: {
        primary: mode === 'dark' ? '#f3f4f6' : '#0f172a', // Gray 100 vs Slate 900
        secondary: mode === 'dark' ? '#9ca3af' : '#475569', // Gray 400 vs Slate 600
      },
      divider: mode === 'dark' ? '#1f2937' : '#e2e8f0', // Gray 800 vs Slate 200
      action: {
        hover: mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)',
      },
    },
    typography: {
      fontFamily: [
        'Inter',
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'sans-serif',
      ].join(','),
      h6: {
        fontWeight: 800,
        letterSpacing: '-0.025em',
      },
      subtitle1: {
        fontWeight: 600,
      },
      subtitle2: {
        fontWeight: 700,
      },
      body1: {
        fontSize: '0.975rem',
        lineHeight: 1.6,
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            transition: 'background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none', // Remove default MUI dark mode gradient overlay
            boxShadow: 'none',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none', // Remove default MUI dark mode gradient overlay
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '8px 16px',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: mode === 'dark' 
              ? '0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -2px rgba(0, 0, 0, 0.2)'
              : '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
            border: mode === 'dark' ? '1px solid #1f2937' : '1px solid #e2e8f0',
            borderRadius: 16,
            backgroundImage: 'none',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
            },
          },
        },
      },
    },
  });
};
