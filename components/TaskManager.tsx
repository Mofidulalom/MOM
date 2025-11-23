import React, { useState } from 'react';
import { Task, User, Role, TaskStatus } from '../types';
import { Clock, CheckCircle, AlertCircle, Upload, MoreHorizontal, User as UserIcon, Calendar, Trash2 } from 'lucide-react';

interface TaskManagerProps {
  tasks: Task[];
  users: User[];
  currentUser: User;
  onUpdateTask: (task: Task) => void;
  onCreateTask: (task: Partial<Task>) => void;
  onDeleteTask: (taskId: string) => void;
}

const TaskManager: React.FC<TaskManagerProps> = ({ tasks, users, currentUser, onUpdateTask, onCreateTask, onDeleteTask }) => {
  const [filter, setFilter] = useState<TaskStatus | 'ALL'>('ALL');
  const [isCreating, setIsCreating] = useState(false);
  const [newTask, setNewTask] = useState<Partial<Task>>({ 
    title: '', 
    description: '', 
    assigneeId: users.find(u => u.role === Role.EMPLOYEE)?.id || '',
    dueDate: new Date().toISOString().split('T')[0]
  });

  // Proof Upload Modal State
  const [selectedTaskForProof, setSelectedTaskForProof] = useState<Task | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofComment, setProofComment] = useState('');

  const filteredTasks = tasks.filter(t => {
    const statusMatch = filter === 'ALL' || t.status === filter;
    const accessMatch = currentUser.role === Role.ADMIN || t.assigneeId === currentUser.id;
    return statusMatch && accessMatch;
  });

  const handleCreate = () => {
    if (!newTask.title || !newTask.assigneeId) return;
    onCreateTask(newTask);
    setIsCreating(false);
    setNewTask({ title: '', description: '', assigneeId: users[0]?.id, dueDate: new Date().toISOString().split('T')[0] });
  };

  const handleStatusChange = (task: Task, newStatus: TaskStatus) => {
    onUpdateTask({ ...task, status: newStatus });
  };

  const handleProofSubmit = () => {
    if (selectedTaskForProof) {
      // Simulate file upload by creating a fake URL
      const fakeUrl = proofFile ? URL.createObjectURL(proofFile) : undefined;
      
      onUpdateTask({
        ...selectedTaskForProof,
        status: TaskStatus.REVIEW_PENDING,
        proofUrl: fakeUrl,
        proofComment: proofComment
      });
      setSelectedTaskForProof(null);
      setProofFile(null);
      setProofComment('');
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PENDING: return 'bg-slate-100 text-slate-700 border-slate-200';
      case TaskStatus.IN_PROGRESS: return 'bg-blue-50 text-blue-700 border-blue-200';
      case TaskStatus.REVIEW_PENDING: return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case TaskStatus.COMPLETED: return 'bg-green-50 text-green-700 border-green-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Tasks</h2>
          <p className="text-slate-500 text-sm mt-1">Manage assignments and track progress.</p>
        </div>
        
        <div className="flex gap-2">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value as any)}
            className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block px-3 py-2.5 outline-none"
          >
            <option value="ALL">All Status</option>
            <option value={TaskStatus.PENDING}>Pending</option>
            <option value={TaskStatus.IN_PROGRESS}>In Progress</option>
            <option value={TaskStatus.REVIEW_PENDING}>Review Pending</option>
            <option value={TaskStatus.COMPLETED}>Completed</option>
          </select>
          
          {currentUser.role === Role.ADMIN && (
            <button
              onClick={() => setIsCreating(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              + Assign Task
            </button>
          )}
        </div>
      </div>

      {/* Create Task Form */}
      {isCreating && (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200 animate-fade-in">
          <h3 className="font-semibold text-lg mb-4 text-slate-800">Assign New Task</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Task Title</label>
              <input 
                type="text" 
                value={newTask.title}
                onChange={e => setNewTask({...newTask, title: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Assignee</label>
              <select 
                value={newTask.assigneeId}
                onChange={e => setNewTask({...newTask, assigneeId: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {users.filter(u => u.role === Role.EMPLOYEE).map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
              <input 
                type="date" 
                value={newTask.dueDate}
                onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea 
                value={newTask.description}
                onChange={e => setNewTask({...newTask, description: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setIsCreating(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
            <button onClick={handleCreate} disabled={!newTask.title} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50">Create Task</button>
          </div>
        </div>
      )}

      {/* Task List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.map(task => {
          const assignee = users.find(u => u.id === task.assigneeId);
          return (
            <div key={task.id} className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col hover:shadow-md transition-shadow">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(task.status)}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                  {currentUser.role === Role.ADMIN && (
                    <button onClick={() => onDeleteTask(task.id)} className="text-slate-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                <h4 className="font-bold text-slate-800 mb-2 line-clamp-2">{task.title}</h4>
                <p className="text-sm text-slate-500 mb-4 line-clamp-3">{task.description}</p>
                
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <Calendar className="w-3.5 h-3.5" />
                  Due: {new Date(task.dueDate).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <UserIcon className="w-3.5 h-3.5" />
                  Assignee: <span className="font-medium text-slate-700">{assignee?.name}</span>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 border-t border-slate-100 bg-slate-50/50 rounded-b-xl">
                {/* Employee Actions */}
                {currentUser.role === Role.EMPLOYEE && task.status !== TaskStatus.COMPLETED && (
                  <div className="flex gap-2">
                    {task.status === TaskStatus.PENDING && (
                      <button 
                        onClick={() => handleStatusChange(task, TaskStatus.IN_PROGRESS)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        Start
                      </button>
                    )}
                    {task.status === TaskStatus.IN_PROGRESS && (
                       <button 
                       onClick={() => setSelectedTaskForProof(task)}
                       className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                     >
                       <Upload className="w-4 h-4" /> Submit Proof
                     </button>
                    )}
                     {task.status === TaskStatus.REVIEW_PENDING && (
                       <div className="w-full text-center text-xs text-yellow-700 font-medium py-2">
                         Waiting for Admin Review
                       </div>
                    )}
                  </div>
                )}

                {/* Admin Actions */}
                {currentUser.role === Role.ADMIN && (
                  <div className="flex gap-2">
                    {task.status === TaskStatus.REVIEW_PENDING ? (
                      <>
                        <button 
                          onClick={() => window.open(task.proofUrl, '_blank')}
                          className="flex-1 bg-white border border-slate-300 text-slate-700 py-2 rounded-lg text-sm font-medium hover:bg-slate-50"
                        >
                          View Proof
                        </button>
                        <button 
                          onClick={() => handleStatusChange(task, TaskStatus.COMPLETED)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium"
                        >
                          Approve
                        </button>
                      </>
                    ) : (
                      <div className="w-full text-center text-xs text-slate-400 italic">
                        {task.status === TaskStatus.COMPLETED ? 'Task Completed' : 'In Progress / Pending'}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500">No tasks found matching your filter.</p>
        </div>
      )}

      {/* Proof Upload Modal */}
      {selectedTaskForProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl animate-fade-in">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Complete Task</h3>
            <p className="text-sm text-slate-600 mb-4">Upload a screenshot or document to prove completion of <strong>{selectedTaskForProof.title}</strong>.</p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1">Attachment</label>
              <input 
                type="file" 
                onChange={e => setProofFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-1">Comments</label>
              <textarea 
                value={proofComment}
                onChange={e => setProofComment(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-20 resize-none"
                placeholder="Any notes for the admin..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setSelectedTaskForProof(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleProofSubmit}
                disabled={!proofFile}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium disabled:opacity-50"
              >
                Submit for Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManager;