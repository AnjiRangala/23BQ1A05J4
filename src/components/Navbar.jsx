import { useEffect, useMemo, useState } from 'react';
import { AppBar, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Drawer, IconButton, List, ListItemButton, ListItemText, TextField, Toolbar, Typography, useMediaQuery } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Link, useLocation } from 'react-router-dom';
import { getStoredAuthToken, saveAuthToken } from '../api/notificationsApi';

const navigationItems = [
  { label: 'All Notifications', path: '/' },
  { label: 'Priority', path: '/priority' },
];

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tokenDialogOpen, setTokenDialogOpen] = useState(false);
  const [tokenValue, setTokenValue] = useState('');
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width:899px)');

  const activePath = useMemo(() => location.pathname, [location.pathname]);

  useEffect(() => {
    setTokenValue(getStoredAuthToken());
  }, []);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const handleTokenSave = () => {
    saveAuthToken(tokenValue.trim());
    setTokenDialogOpen(false);
    // reload so request headers update immediately in dev
    window.location.reload();
  };

  const navContent = (
    <List sx={{ width: 280, pt: 1 }}>
      {navigationItems.map((item) => (
        <ListItemButton
          key={item.path}
          component={Link}
          to={item.path}
          selected={activePath === item.path}
          onClick={toggleDrawer(false)}
          sx={{ mx: 1, borderRadius: 2 }}
        >
          <ListItemText primary={item.label} />
        </ListItemButton>
      ))}
    </List>
  );

  return (
    <AppBar position="sticky" elevation={2} sx={{ bgcolor: 'primary.dark' }}>
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography variant="h6" component="div" fontWeight={700}>
            Afford Medical Notifications
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button color="inherit" variant="outlined" onClick={() => setTokenDialogOpen(true)} sx={{ borderRadius: 999, borderColor: 'rgba(255,255,255,0.5)' }}>
            Token
          </Button>
          {isMobile ? (
            <>
              <IconButton color="inherit" edge="end" onClick={toggleDrawer(true)} aria-label="open navigation">
                <MenuIcon />
              </IconButton>
              <Drawer anchor="right" open={drawerOpen} onClose={toggleDrawer(false)}>
                {navContent}
              </Drawer>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              {navigationItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  color="inherit"
                  variant={activePath === item.path ? 'contained' : 'text'}
                  sx={{ borderRadius: 999 }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}
        </Box>
      </Toolbar>

      <Dialog open={tokenDialogOpen} onClose={() => setTokenDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Bearer token</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              autoFocus
              fullWidth
              label="Authorization token"
              value={tokenValue}
              onChange={(event) => setTokenValue(event.target.value)}
              placeholder="Paste the assessment token here"
              helperText="This token is stored in localStorage and used for API requests."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTokenDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleTokenSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </AppBar>
  );
};

export default Navbar;
