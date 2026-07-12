import { createHashRouter } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { CoursesPage } from '../features/courses/CoursesPage';
import { AssignmentsPage } from '../features/assignments/AssignmentsPage';
import { CalendarPage } from '../features/calendar/CalendarPage';
import { SearchPage } from '../features/search/SearchPage';
import { FilesPage } from '../features/files/FilesPage';
import { SettingsPage } from '../features/settings/SettingsPage';

export const router = createHashRouter([{
  path: '/', element: <AppShell />, children: [
    { index: true, element: <DashboardPage /> },
    { path: 'courses', element: <CoursesPage /> },
    { path: 'assignments', element: <AssignmentsPage /> },
    { path: 'calendar', element: <CalendarPage /> },
    { path: 'search', element: <SearchPage /> },
    { path: 'files', element: <FilesPage /> },
    { path: 'settings', element: <SettingsPage /> },
    { path: 'more', element: <SettingsPage /> },
    { path: '*', element: <div className="page"><section className="panel"><h1>Page not found</h1><p>This route does not exist.</p></section></div> },
  ],
}]);
