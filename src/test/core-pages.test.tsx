import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../app/App';
afterEach(()=>cleanup());
describe('core page routes',()=>{
 const routes:[string,string][]=[['#/','Dashboard'],['#/courses','Courses'],['#/assignments','Assignments'],['#/calendar','Calendar'],['#/search','Search'],['#/files','Files'],['#/settings','Settings'],['#/courses/com-100','COM 100']];
 for(const [route,heading] of routes)it(`renders ${heading}`,async()=>{window.location.hash=route;render(<App/>);expect(await screen.findByRole('heading',{name:heading})).toBeInTheDocument()});
});
