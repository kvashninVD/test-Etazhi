import React from 'react';
import { User } from '../types';

export type ViewMode = 'date' | 'assignee' | 'all';

interface Props {
  user: User;
  viewMode: ViewMode;
  onViewChange: (mode: ViewMode) => void;
  onLogout: () => void;
  onNewTask: () => void;
}

const s: Record<string, React.CSSProperties> = {
  header: {
    background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)',
    padding: '0 28px', display: 'flex', alignItems: 'center', height: 60,
    position: 'sticky', top: 0, zIndex: 100,
  },
  logo: {
    fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--accent)',
    letterSpacing: 3, textTransform: 'uppercase', marginRight: 32, fontWeight: 700,
  },
  tabs: { display: 'flex', gap: 4, flex: 1 },
  tab: {
    padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontSize: 13,
    fontWeight: 600, fontFamily: 'var(--font-body)', cursor: 'pointer',
    border: 'none', transition: 'all 0.2s',
  },
  right: { display: 'flex', alignItems: 'center', gap: 16 },
  newBtn: {
    padding: '8px 18px', background: 'var(--accent)', color: '#fff', border: 'none',
    borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 700,
    fontFamily: 'var(--font-body)', cursor: 'pointer', transition: 'background 0.2s',
    whiteSpace: 'nowrap',
  },
  userName: { fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'nowrap' },
  logout: {
    padding: '6px 14px', background: 'transparent', color: 'var(--text-muted)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 12,
    fontFamily: 'var(--font-body)', cursor: 'pointer', fontWeight: 600,
  },
};

const viewLabels: Record<ViewMode, string> = {
  date: 'По дате',
  assignee: 'По ответственным',
  all: 'Все задачи',
};

export const Header: React.FC<Props> = ({ user, viewMode, onViewChange, onLogout, onNewTask }) => (
  <header style={s.header}>
    <div style={s.logo}>todo.sys</div>
    <div style={s.tabs}>
      {(Object.keys(viewLabels) as ViewMode[]).map(mode => (
        <button key={mode} style={{
          ...s.tab,
          background: viewMode === mode ? 'var(--accent-subtle)' : 'transparent',
          color: viewMode === mode ? 'var(--accent)' : 'var(--text-secondary)',
        }}
          onClick={() => onViewChange(mode)}>
          {viewLabels[mode]}
        </button>
      ))}
    </div>
    <div style={s.right}>
      <button style={s.newBtn} onClick={onNewTask}
        onMouseOver={e => (e.currentTarget.style.background = 'var(--accent-hover)')}
        onMouseOut={e => (e.currentTarget.style.background = 'var(--accent)')}>
        + Новая задача
      </button>
      <span style={s.userName}>{user.lastName} {user.firstName}</span>
      <button style={s.logout} onClick={onLogout}>Выход</button>
    </div>
  </header>
);
