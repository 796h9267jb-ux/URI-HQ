import { createHashRouter } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';

export const router = createHashRouter([{
  path: '/',
  element: <AppShell />,
  HydrateFallback: () => <div className="page"><section className="panel"><p>Loading URI HQ…</p></section></div>,
  children: [
    { index: true, lazy: async () => ({ Component: (await import('../features/dashboard/DashboardPage')).DashboardPage }) },
    { path: 'courses', lazy: async () => ({ Component: (await import('../features/courses/CoursesPage')).CoursesPage }) },
    { path: 'courses/com-100', lazy: async () => ({ Component: (await import('../features/com100/Com100Page')).Com100Page }) },
    { path: 'assignments', lazy: async () => ({ Component: (await import('../features/assignments/AssignmentsPage')).AssignmentsPage }) },
    { path: 'calendar', lazy: async () => ({ Component: (await import('../features/calendar/CalendarPage')).CalendarPage }) },
    { path: 'search', lazy: async () => ({ Component: (await import('../features/search/SearchPage')).SearchPage }) },
    { path: 'files', lazy: async () => ({ Component: (await import('../features/files/FilesPage')).FilesPage }) },
    { path: 'settings', lazy: async () => ({ Component: (await import('../features/settings/SettingsPage')).SettingsPage }) },
    { path: 'more', lazy: async () => ({ Component: (await import('../features/settings/SettingsPage')).SettingsPage }) },
    { path: '*', element: <div className="page"><section className="panel"><h1>Page not found</h1><p>This route does not exist.</p></section></div> },
  ],
}]);
