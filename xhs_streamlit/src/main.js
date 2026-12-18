import './style.css';
import './stimulus.css';
// StackBlitz's initialpath passes a pathname; deployed links may use the hash route.
const pathMatch = location.pathname.match(/^\/e\/(search-basic|search-reviewed|browse-basic|browse-reviewed)\/?$/);
const route = pathMatch ? '#/e/' + pathMatch[1] : (location.hash || '#/admin');
if (route.startsWith('#/e/')) {
  document.body.className='participant';
  import('./app.js');
} else {
  document.body.className='admin';
  import('./admin.js');
}
