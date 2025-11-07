import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: { main: '#b71c1c', contrastText: '#fff' },
    secondary: { main: '#ff8a80' },
    error: { main: '#d32f2f' }
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(90deg,#b71c1c 0%, #d32f2f 100%)'
        }
      }
    },
    MuiButton: {
      defaultProps: { disableElevation: true }
    }
  }
});

export default theme;