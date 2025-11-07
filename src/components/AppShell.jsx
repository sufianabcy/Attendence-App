import React from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import InputBase from '@mui/material/InputBase';
import Box from '@mui/material/Box';
import { styled, alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.12),
  '&:hover': { backgroundColor: alpha(theme.palette.common.white, 0.16) },
  marginLeft: 0,
  width: '100%',
  maxWidth: 420
}));

const SearchInput = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  paddingLeft: theme.spacing(2),
  width: '100%'
}));

export default function AppShell({ children }) {
  const [open, setOpen] = React.useState(false);
  const location = useLocation();
  const role = localStorage.getItem('roleToken') || 'Guest';

  const items = [
    { text: 'Dashboard', to: '/dashboard' },
    { text: 'Courses', to: '/coordinator/courses' },
    { text: 'Sessions', to: '/faculty/submit' },
    { text: 'My Attendance', to: '/student/my-attendance' },
    { text: 'Reports', to: '/reports' }
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" role="banner">
        <Toolbar>
          <IconButton color="inherit" aria-label="open drawer" onClick={() => setOpen(true)} edge="start" sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" component="div">Attendance Portal</Typography>
          </Box>
          <Search>
            <SearchInput placeholder="Search courses, students..." inputProps={{ 'aria-label': 'search' }} />
          </Search>
          <Box sx={{ ml: 2 }}>
            <Badge badgeContent={role} color="secondary">
              <Avatar alt={role} sx={{ bgcolor: 'primary.main' }}>{role[0]}</Avatar>
            </Badge>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer open={open} onClose={() => setOpen(false)} aria-label="left navigation">
        <Box sx={{ width: 260 }} role="presentation" onKeyDown={() => setOpen(false)}>
          <List>
            {items.map((it) => (
              <ListItem button key={it.text} component={RouterLink} to={it.to} selected={location.pathname === it.to}>
                <ListItemText primary={it.text} />
              </ListItem>
            ))}
            <ListItem button onClick={() => { localStorage.removeItem('roleToken'); localStorage.removeItem('currentStudentId'); window.location.href = '/login'; }}>
              <ListItemText primary="Sign out" />
            </ListItem>
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        {children}
      </Box>
    </Box>
  );
}