import { NavLink } from 'react-router-dom';

const links = [
  { to: '/',         icon: '🏠', label: 'Home'        },
  { to: '/c/webdev', icon: '🌐', label: 'Web Dev'     },
  { to: '/c/reactjs',icon: '⚛️', label: 'React'       },
  { to: '/c/laravel',icon: '🔴', label: 'Laravel'     },
  { to: '/create',   icon: '✏️', label: 'Create Post' },
];

export default function Sidebar() {
  return (
    <aside className="left-sidebar">
      <p className="sidebar-label">Navigation</p>
      <ul className="sidebar-nav">
        {links.map(l => (
          <li key={l.to}>
            <NavLink to={l.to} end className={({ isActive }) => isActive ? 'active' : ''}>
              <span>{l.icon}</span>{l.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}
