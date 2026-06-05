import { Box, Container, Toolbar } from '@mui/material';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import NotificationsPage from './pages/NotificationsPage';
import PriorityPage from './pages/PriorityPage';

const AppShell = ({ children }) => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      <Navbar />
      <Toolbar />
      <Container maxWidth={false} disableGutters sx={{ px: 0 }}>
        {children}
      </Container>
    </Box>
  );
};

const App = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <AppShell>
            <NotificationsPage />
          </AppShell>
        }
      />
      <Route
        path="/priority"
        element={
          <AppShell>
            <PriorityPage />
          </AppShell>
        }
      />
    </Routes>
  );
};

export default App;
