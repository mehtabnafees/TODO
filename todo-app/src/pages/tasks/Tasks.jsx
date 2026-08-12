import { useState, useEffect, useCallback, useRef } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import Filter from "./components/Filter";
import TaskCounter from "./components/TaskCounter";
import Pagination from "../../components/Pagination";
import ConfirmDialog from "../../components/ConfirmDialog";
import Loader from "../../components/Loader";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  clearCompleted,
  completeTasks,
  getTasksCount,
} from "../../services/taskApi";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [counts, setCounts] = useState({ total: 0, completed: 0, remaining: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const skipLoaderRef = useRef(false);
  const skipFetchRef = useRef(false);

  const loadTasks = useCallback(async () => {
    if (!skipLoaderRef.current) {
      setLoading(true);
    }
    skipLoaderRef.current = false;
    setError("");
    try {
      const data = await getTasks(page, filter, search);
      const mapped = (data.tasks || []).map((t) => ({
        ...t,
        completed: t.status === "Completed",
      }));
      setTasks(mapped);
      setTotalPages(data.totalPages || 1);

      const countData = await getTasksCount();
      setCounts({
        total: countData.total ?? 0,
        completed: countData.completed ?? 0,
        remaining: countData.inProgress ?? 0,
      });
    } catch (err) {
      setError(err.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [page, filter, search]);

  useEffect(() => {
    if (skipFetchRef.current) {
      skipFetchRef.current = false;
      return;
    }
    loadTasks();
  }, [loadTasks]);

  const handleAddTask = async (title) => {
    setError("");
    try {
      const data = await createTask(title);
      const newTask = {
        id: data._id || data.id,
        title: data.title,
        status: "In Progress",
        completed: false,
        createdAt: data.createdAt,
      };
      setTasks((prev) => [newTask, ...prev]);
      setCounts((prev) => ({
        ...prev,
        total: prev.total + 1,
        remaining: prev.remaining + 1,
      }));
      skipLoaderRef.current = true;
      skipFetchRef.current = true;
      setPage(1);
    } catch (err) {
      setError(err.message || "Failed to add task");
    }
  };

  const handleToggle = async (id) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const newCompleted = !task.completed;
    setError("");
    try {
      await completeTasks([id], newCompleted);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, completed: newCompleted, status: newCompleted ? "Completed" : "In Progress" } : t
        )
      );
      setCounts((prev) => ({
        ...prev,
        completed: prev.completed + (newCompleted ? 1 : -1),
        remaining: prev.remaining + (newCompleted ? -1 : 1),
      }));
    } catch (err) {
      setError(err.message || "Failed to update task");
    }
  };

  const handleUpdate = async (id, updates) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    setError("");
    try {
      await updateTask(task.title, updates.title);
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, title: updates.title } : t))
      );
    } catch (err) {
      setError(err.message || "Failed to update task");
    }
  };

  const handleDeleteRequest = (task) => {
    setDeleteTarget(task);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setError("");
    try {
      await deleteTask(deleteTarget.title);
      const wasCompleted = deleteTarget.completed;
      setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setCounts((prev) => ({
        ...prev,
        total: prev.total - 1,
        completed: wasCompleted ? prev.completed - 1 : prev.completed,
        remaining: wasCompleted ? prev.remaining : prev.remaining - 1,
      }));
      setDeleteTarget(null);
      if (tasks.length === 1 && page > 1) {
        skipLoaderRef.current = true;
        setPage((prev) => prev - 1);
      }
    } catch (err) {
      setError(err.message || "Failed to delete task");
      setDeleteTarget(null);
    }
  };

  const handleClearCompleted = async () => {
    setError("");
    try {
      const data = await clearCompleted();
      const deleted = data.deletedCount || 0;
      setTasks((prev) => prev.filter((t) => !t.completed));
      setCounts((prev) => ({
        ...prev,
        total: prev.total - deleted,
        completed: 0,
      }));
      skipLoaderRef.current = true;
      skipFetchRef.current = true;
      setPage(1);
    } catch (err) {
      setError(err.message || "Failed to clear completed tasks");
    }
  };

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const completionRate =
    counts.total > 0
      ? Math.round((counts.completed / counts.total) * 100)
      : 0;

  return (
    <div className="app-wrapper">
      <Navbar onSearch={handleSearchChange} />

      <section className="welcome">
        <h2 className="welcome__greeting">
          Good {new Date().getHours() < 12 ? "Morning" : new Date().getHours() < 18 ? "Afternoon" : "Evening"}! <span>Welcome Back</span>
        </h2>
        <p className="welcome__subtitle">
          Here&apos;s what&apos;s happening with your tasks today.
        </p>
      </section>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card__header">
            <div className="stat-card__icon stat-card__icon--total">📋</div>
            <span className="stat-card__badge">All Tasks</span>
          </div>
          <div className="stat-card__value">{counts.total}</div>
          <div className="stat-card__label">Total tasks</div>
        </div>

        <div className="stat-card">
          <div className="stat-card__header">
            <div className="stat-card__icon stat-card__icon--completed">✓</div>
            <span className="stat-card__badge">Done</span>
          </div>
          <div className="stat-card__value">{counts.completed}</div>
          <div className="stat-card__label">Completed tasks</div>
          <div className="stat-card__progress">
            <div
              className="stat-card__progress-bar"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__header">
            <div className="stat-card__icon stat-card__icon--active">🕒</div>
            <span className="stat-card__badge">Pending</span>
          </div>
          <div className="stat-card__value">{counts.remaining}</div>
          <div className="stat-card__label">Active tasks</div>
        </div>

        <div className="stat-card">
          <div className="stat-card__header">
            <div className="stat-card__icon stat-card__icon--rate">📈</div>
            <span className="stat-card__badge">Progress</span>
          </div>
          <div className="stat-card__value">{completionRate}%</div>
          <div className="stat-card__label">Completion rate</div>
          <div className="stat-card__progress">
            <div
              className="stat-card__progress-bar"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>

      <section className="task-section">
        <div className="task-section__header">
          <h3 className="task-section__title">Your Tasks</h3>
          <div className="task-controls">
            <Filter currentFilter={filter} onFilterChange={handleFilterChange} />
          </div>
        </div>

        <TaskForm onAddTask={handleAddTask} />

        {counts.total > 0 && (
          <TaskCounter
            total={counts.total}
            completed={counts.completed}
            remaining={counts.remaining}
          />
        )}

        {error && <div className="content__error">{error}</div>}

        {loading ? (
          <Loader />
        ) : (
          <>
            <TaskList
              tasks={tasks}
              onToggle={handleToggle}
              onUpdate={handleUpdate}
              onDelete={handleDeleteRequest}
            />

            {totalPages > 1 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                onPrev={() => setPage((p) => Math.max(1, p - 1))}
                onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={loading}
              />
            )}
          </>
        )}

        {counts.completed > 0 && (
          <button className="clear-btn" onClick={handleClearCompleted}>
            ✕ Clear Completed ({counts.completed})
          </button>
        )}
      </section>

      <Footer />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default Tasks;
