import React, { useState, useEffect, useCallback } from 'react';
import { Task, TaskStatus, TaskPriority, User, UserShort } from '../types';
import { tasksApi, usersApi } from '../services/api';
import { Header, ViewMode } from '../components/Header';
import { TaskModal } from '../components/TaskModal';

const priorityLabels: Record<TaskPriority, string> = {
  [TaskPriority.HIGH]: 'Высокий',
  [TaskPriority.MEDIUM]: 'Средний',
  [TaskPriority.LOW]: 'Низкий',
};

const statusLabels: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: 'К выполнению',
  [TaskStatus.IN_PROGRESS]: 'Выполняется',
  [TaskStatus.DONE]: 'Выполнена',
  [TaskStatus.CANCELLED]: 'Отменена',
};

const priorityColors: Record<TaskPriority, string> = {
  [TaskPriority.HIGH]: 'var(--danger)',
  [TaskPriority.MEDIUM]: 'var(--warning)',
  [TaskPriority.LOW]: 'var(--text-muted)',
};

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'var(--bg-primary)' },
  content: { maxWidth: 960, margin: '0 auto', padding: '24px 28px 60px' },
  group: { marginBottom: 28 },
  groupTitle: {
    fontSize: 13, fontWeight: 700, color: 'var(--text-muted)',
    textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: 10,
    fontFamily: 'var(--font-mono)',
  },
  card: {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '14px 18px', marginBottom: 6,
    cursor: 'pointer', transition: 'background 0.15s, border-color 0.15s',
    display: 'flex', alignItems: 'center', gap: 14,
  },
  cardTitle: { fontSize: 15, fontWeight: 600, flex: 1 },
  badge: {
    fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 4,
    textTransform: 'uppercase', letterSpacing: '0.5px',
  },
  meta: { fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' },
  assignee: { fontSize: 12, color: 'var(--text-secondary)', minWidth: 110, textAlign: 'right' },
  empty: { color: 'var(--text-muted)', fontSize: 14, padding: '40px 0', textAlign: 'center' },
  loading: { color: 'var(--text-muted)', fontSize: 14, padding: '60px 0', textAlign: 'center' },
  statusBadge: {
    fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 4,
    background: 'var(--accent-subtle)', color: 'var(--accent)',
  },
};

function getTaskTitleColor(task: Task): string {
  const now = new Date();
  const due = new Date(task.dueDate);
  if (task.status === TaskStatus.DONE) return 'var(--done-color)';
  if (task.status === TaskStatus.CANCELLED) return 'var(--default-color)';
  if (due < now) return 'var(--overdue)';
  return 'var(--default-color)';
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

function formatUserName(u: UserShort): string {
  return `${u.lastName} ${u.firstName[0]}.`;
}

function sortByUpdated(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

function groupByDate(tasks: Task[]): { label: string; tasks: Task[] }[] {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const weekEnd = new Date(today); weekEnd.setDate(weekEnd.getDate() + 7);

  const groups: { label: string; tasks: Task[] }[] = [
    { label: 'Сегодня', tasks: [] },
    { label: 'На неделю', tasks: [] },
    { label: 'На будущее', tasks: [] },
  ];

  for (const t of tasks) {
    const due = new Date(t.dueDate); due.setHours(0, 0, 0, 0);
    if (due.getTime() === today.getTime()) groups[0].tasks.push(t);
    else if (due > today && due <= weekEnd) groups[1].tasks.push(t);
    else groups[2].tasks.push(t);
  }

  return groups.map(g => ({ label: g.label, tasks: sortByUpdated(g.tasks) }));
}

function groupByAssignee(tasks: Task[]): { label: string; tasks: Task[] }[] {
  const map = new Map<number, { user: UserShort; tasks: Task[] }>();
  for (const t of tasks) {
    if (!map.has(t.assigneeId)) map.set(t.assigneeId, { user: t.assignee, tasks: [] });
    map.get(t.assigneeId)!.tasks.push(t);
  }
  return Array.from(map.values())
    .map(g => ({ label: `${g.user.lastName} ${g.user.firstName}`, tasks: sortByUpdated(g.tasks) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'ru'));
}

interface Props {
  user: User;
  onLogout: () => void;
}

export const TasksPage: React.FC<Props> = ({ user, onLogout }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subordinates, setSubordinates] = useState<User[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('date');
  const [modalTask, setModalTask] = useState<Task | null | 'new'>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [tasksRes, subsRes] = await Promise.all([
        tasksApi.getAll(),
        usersApi.getSubordinates(),
      ]);
      setTasks(tasksRes);
      setSubordinates(subsRes);
    } catch (err) {
      console.error('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSaved = () => {
    setModalTask(null);
    loadData();
  };

  const renderTaskCard = (task: Task) => {
    const titleColor = getTaskTitleColor(task);
    return (
      <div key={task.id} style={s.card}
        onClick={() => setModalTask(task)}
        onMouseOver={e => {
          (e.currentTarget as HTMLElement).style.background = 'var(--bg-card-hover)';
          (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-focus)';
        }}
        onMouseOut={e => {
          (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)';
          (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
        }}>
        <div style={{
          ...s.badge,
          background: `${priorityColors[task.priority]}20`,
          color: priorityColors[task.priority],
        }}>
          {priorityLabels[task.priority]}
        </div>
        <div style={{ ...s.cardTitle, color: titleColor }}>{task.title}</div>
        <div style={s.statusBadge}>{statusLabels[task.status]}</div>
        <div style={s.meta}>{formatDate(task.dueDate)}</div>
        <div style={s.assignee as React.CSSProperties}>{formatUserName(task.assignee)}</div>
      </div>
    );
  };

  const renderGroups = () => {
    if (loading) return <div style={s.loading}>Загрузка задач...</div>;
    if (tasks.length === 0) return <div style={s.empty}>Нет задач</div>;

    if (viewMode === 'all') {
      return <div style={s.group}>{sortByUpdated(tasks).map(renderTaskCard)}</div>;
    }

    const groups = viewMode === 'date' ? groupByDate(tasks) : groupByAssignee(tasks);
    return groups.map(g => (
      g.tasks.length > 0 ? (
        <div key={g.label} style={s.group}>
          <div style={s.groupTitle}>{g.label} ({g.tasks.length})</div>
          {g.tasks.map(renderTaskCard)}
        </div>
      ) : null
    ));
  };

  return (
    <div style={s.page}>
      <Header user={user} viewMode={viewMode} onViewChange={setViewMode}
        onLogout={onLogout} onNewTask={() => setModalTask('new')} />
      <div style={s.content}>
        {renderGroups()}
      </div>
      {modalTask !== null && (
        <TaskModal
          task={modalTask === 'new' ? null : modalTask}
          currentUser={user}
          subordinates={subordinates}
          onClose={() => setModalTask(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};
