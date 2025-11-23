import React, { useEffect, useState } from 'react';
import { 
  User, MOM, Task, AppState, Role, TaskStatus 
} from './types';
import * as Storage from './services/storage';
import { SuggestedTask } from './services/geminiService';
import LoginPage from './pages/LoginPage';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import MomManager from './components/MomManager';
import TaskManager from './components/TaskManager';

function App() {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    users: [],
    moms: [],
    tasks: []
  });
  const [currentPage, setCurrentPage] = useState('dashboard');

  // Init Data
  useEffect(() => {
    Storage.initStorage();
    const users = Storage.getStoredUsers();
    const moms = Storage.getStoredMoms();
    const tasks = Storage.getStoredTasks();
    setState(prev => ({ ...prev, users, moms, tasks }));
  }, []);

  const handleLogin = (userId: string) => {
    const user = state.users.find(u => u.id === userId) || null;
    setState(prev => ({ ...prev, currentUser: user }));
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
  };

  const handleAddMom = (mom: MOM) => {
    Storage.saveMom(mom);
    setState(prev => ({ ...prev, moms: [mom, ...prev.moms] }));
  };

  const handleAddTasksFromMom = (suggestions: SuggestedTask[], momId: string) => {
    // Convert suggested tasks to real tasks (assigned to first employee by default, can be edited later)
    const defaultAssignee = state.users.find(u => u.role === Role.EMPLOYEE)?.id || state.users[0].id;
    
    const newTasks: Task[] = suggestions.map((s, idx) => ({
      id: `at-${Date.now()}-${idx}`,
      title: s.title,
      description: s.description,
      assigneeId: defaultAssignee,
      assignerId: state.currentUser!.id,
      dueDate: s.dueDateSuggestion || new Date().toISOString().split('T')[0],
      status: TaskStatus.PENDING,
      momId: momId,
      createdAt: Date.now()
    }));

    newTasks.forEach(t => Storage.saveTask(t));
    setState(prev => ({ ...prev, tasks: [...newTasks, ...prev.tasks] }));
  };

  const handleCreateTask = (taskData: Partial<Task>) => {
    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: taskData.title!,
      description: taskData.description,
      assigneeId: taskData.assigneeId!,
      assignerId: state.currentUser!.id,
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      status: TaskStatus.PENDING,
      createdAt: Date.now()
    };
    Storage.saveTask(newTask);
    setState(prev => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
  };

  const handleUpdateTask = (updatedTask: Task) => {
    Storage.updateTask(updatedTask);
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === updatedTask.id ? updatedTask : t)
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    Storage.deleteTask(taskId);
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== taskId)
    }));
  };

  if (!state.currentUser) {
    return <LoginPage users={state.users} onLogin={handleLogin} />;
  }

  return (
    <Layout 
      user={state.currentUser} 
      onLogout={handleLogout}
      currentPage={currentPage}
      onNavigate={setCurrentPage}
    >
      {currentPage === 'dashboard' && (
        <Dashboard 
          user={state.currentUser} 
          tasks={state.tasks}
          onNavigate={setCurrentPage} 
        />
      )}
      {currentPage === 'moms' && (
        <MomManager 
          moms={state.moms} 
          user={state.currentUser}
          onAddMom={handleAddMom}
          onAddTasksFromMom={handleAddTasksFromMom}
        />
      )}
      {currentPage === 'tasks' && (
        <TaskManager 
          tasks={state.tasks}
          users={state.users}
          currentUser={state.currentUser}
          onUpdateTask={handleUpdateTask}
          onCreateTask={handleCreateTask}
          onDeleteTask={handleDeleteTask}
        />
      )}
    </Layout>
  );
}

export default App;