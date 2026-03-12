import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Chain' },
  { to: '/mine', label: 'Mine' },
  { to: '/wallets', label: 'Wallets' },
  { to: '/transactions', label: 'Transactions' },
];

export function Navbar() {
  return (
    <nav className="bg-slate-800 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-14 gap-8">
        <span className="text-sky-400 font-bold text-lg tracking-wide">
          Mini Blockchain
        </span>
        <div className="flex gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-700 text-sky-400'
                    : 'text-slate-300 hover:text-sky-400 hover:bg-slate-700/50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
