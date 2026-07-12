import { createHashRouter } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { FoundationPage } from '../features/foundation/FoundationPage';

export const router = createHashRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <FoundationPage title="Dashboard" description="Your private URI academic workspace." showImport /> },
      { path: 'courses', element: <FoundationPage title="Courses" description="Current, planned, and archived course records." /> },
      { path: 'assignments', element: <FoundationPage title="Assignments" description="Academic work and submission-state tracking." /> },
      { path: 'calendar', element: <FoundationPage title="Calendar" description="Deadline and event views." /> },
      { path: 'search', element: <FoundationPage title="Search" description="Search across locally stored URI HQ records." /> },
      { path: 'files', element: <FoundationPage title="Files" description="Private local course-file organization." /> },
      { path: 'settings', element: <FoundationPage title="Settings" description="Privacy, appearance, data, and backup controls." /> },
      { path: 'more', element: <FoundationPage title="More" description="Search, files, and settings on mobile." /> },
      { path: '*', element: <FoundationPage title="Page not found" description="This route does not exist." /> },
    ],
  },
]);
