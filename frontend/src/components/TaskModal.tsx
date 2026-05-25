import React, { useState, useEffect } from 'react';
import { Task, CreateTaskData, UpdateTaskData, TaskPriority, TaskStatus, User, UserShort } from '../types';
import { tasksApi } from '../services/api';

interface Props {
  task: Task | null;
  currentUser: User;
  subordinates: User[];
  onClose: () => void;
  onSaved: () => void;
}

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

const s: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: 20, backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 16, padding: '36px 32px', width: '100%', maxWidth: 520,
    maxHeight: '90vh', overflowY: 'auto', animation: 'scaleIn 0.25s ease',
    boxShadow: '0 16px 60px rgba(0,0,0,0.5)',
  },
  title: {
    fontSize: 22, fontWeight: 800, color: 'var(--text-primary)',
    marginBottom: 24, letterSpacing: '-0.3px',
  },
  field: { marginBottom: 18 },
  label: {
    display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)',
    marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.8px',
  },
  input: {
    width: '100%', padding: '10px 14px', background: 'var(--bg-input)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)', fontSize: 14, fontFamily: 'var(--font-body)',
    outline: 'none', transition: 'border-color 0.2s',
  },
  textarea: {
    width: '100%', padding: '10px 14px', background: 'var(--bg-input)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)', fontSize: 14, fontFamily: 'var(--font-body)',
    outline: 'none', minHeight: 80, resize: 'vertical' as const,
  },
  select: {
    width: '100%', padding: '10px 14px', background: 'var(--bg-input)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)', fontSize: 14, fontFamily: 'var(--font-body)',
    outline: 'none', cursor: 'pointer',
  },
  row: { display: 'flex', gap: 12 },
  half: { flex: 1 },
  actions: { display: 'flex', gap: 10, marginTop: 24, justifyContent: 'flex-end' },
  btnPrimary: {
    padding: '10px 24px', background: 'var(--accent)', color: '#fff',
    border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 14,
    fontWeight: 700, fontFamily: 'var(--font-body)', cursor: 'pointer',
    transition: 'background 0.2s',
  },
  btnSecondary: {
    padding: '10px 24px', background: 'transparent', color: 'var(--text-secondary)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14,
    fontWeight: 600, fontFamily: 'var(--font-body)', cursor: 'pointer',
    transition: 'background 0.2s',
  },
  btnDanger: {
    padding: '10px 24px', background: 'var(--danger-subtle)', color: 'var(--danger)',
    border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-sm)',
    fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-body)', cursor: 'pointer',
    marginRight: 'auto',
  },
  error: {
    background: 'var(--danger-subtle)', color: 'var(--danger)', padding: '8px 12px',
    borderRadius: 'var(--radius-sm)', fontSize: 13, marginBottom: 16,
    border: '1px solid rgba(239,68,68,0.2)',
  },
};

const formatUserName = (u: UserShort | User) => `${u.lastName} ${u.firstName}`;

export const TaskModal: React.FC<Props> = ({ task, currentUser, subordinates, onClose, onSaved }) => {
  const isEdit = !!task;
  const isCreator = task ? task.creatorId === currentUser.id : true;
  const isManagerTask = task ? task.creatorId !== currentUser.id : false;
  const statusOnly = isManagerTask && !isCreator;

  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [dueDate, setDueDate] = useState(task?.dueDate?.slice(0, 10) || '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority || TaskPriority.MEDIUM);
  const [status, setStatus] = useState<TaskStatus>(task?.status || TaskStatus.TODO);
  const [assigneeId, setAssigneeId] = useState<number>(task?.assigneeId || currentUser.id);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const assigneeOptions: { id: number; label: string }[] = [
    { id: currentUser.id, label: `${formatUserName(currentUser)} (я)` },
    ...subordinates.map(u => ({ id: u.id, label: formatUserName(u) })),
  ];

  const handleSubmit = async () => {
    if (!title.trim()) { setError('Заголовок обязателен'); return; }
    if (!dueDate) { setError('Дата окончания обязательна'); return; }
    setError('');
    setLoading(true);
    try {
      if (isEdit && task) {
        if (statusOnly) {
          await tasksApi.update(task.id, { status });
        } else {
          const upd: UpdateTaskData = { title, description, dueDate, priority, status, assigneeId };
          await tasksApi.update(task.id, upd);
        }
      } else {
        const create: CreateTaskData = { title, description, dueDate, priority, assigneeId };
        await tasksApi.create(create);
      }
      onSaved();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка сохранения');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!task || !window.confirm('Удалить задачу?')) return;
    try {
      await tasksApi.delete(task.id);
      onSaved();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка удаления');
    }
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <div style={s.title}>{isEdit ? 'Редактирование задачи' : 'Новая задача'}</div>

        {error && <div style={s.error}>{error}</div>}

        {statusOnly && (
          <div style={{ ...s.error, background: 'var(--warning-subtle)', color: 'var(--warning)', borderColor: 'rgba(245,158,11,0.2)' }}>
            Вы можете изменить только статус задачи руководителя
          </div>
        )}

        <div style={s.field}>
          <label style={s.label}>Заголовок</label>
          <input style={s.input} value={title} onChange={e => setTitle(e.target.value)}
            placeholder="Введите заголовок" disabled={statusOnly} />
        </div>

        <div style={s.field}>
          <label style={s.label}>Описание</label>
          <textarea style={s.textarea} value={description} onChange={e => setDescription(e.target.value)}
            placeholder="Описание задачи" disabled={statusOnly} />
        </div>

        <div style={s.row}>
          <div style={{ ...s.field, ...s.half }}>
            <label style={s.label}>Дата окончания</label>
            <input style={s.input} type="date" value={dueDate}
              onChange={e => setDueDate(e.target.value)} disabled={statusOnly} />
          </div>
          <div style={{ ...s.field, ...s.half }}>
            <label style={s.label}>Приоритет</label>
            <select style={s.select} value={priority}
              onChange={e => setPriority(e.target.value as TaskPriority)} disabled={statusOnly}>
              {Object.values(TaskPriority).map(p => (
                <option key={p} value={p}>{priorityLabels[p]}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={s.row}>
          <div style={{ ...s.field, ...s.half }}>
            <label style={s.label}>Статус</label>
            <select style={s.select} value={status}
              onChange={e => setStatus(e.target.value as TaskStatus)}>
              {Object.values(TaskStatus).map(st => (
                <option key={st} value={st}>{statusLabels[st]}</option>
              ))}
            </select>
          </div>
          <div style={{ ...s.field, ...s.half }}>
            <label style={s.label}>Ответственный</label>
            <select style={s.select} value={assigneeId}
              onChange={e => setAssigneeId(Number(e.target.value))} disabled={statusOnly}>
              {assigneeOptions.map(o => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={s.actions}>
          {isEdit && isCreator && (
            <button style={s.btnDanger} onClick={handleDelete}>Удалить</button>
          )}
          <button style={s.btnSecondary} onClick={onClose}>Отмена</button>
          <button style={{ ...s.btnPrimary, opacity: loading ? 0.7 : 1 }}
            onClick={handleSubmit} disabled={loading}>
            {loading ? 'Сохранение...' : isEdit ? 'Сохранить' : 'Создать'}
          </button>
        </div>
      </div>
    </div>
  );
};
