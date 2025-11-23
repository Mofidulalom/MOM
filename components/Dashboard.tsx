import React, { useMemo } from 'react';
import { User, Role, Task, TaskStatus } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Clock, CheckCircle, AlertCircle, FileCheck } from 'lucide-react';

interface DashboardProps {
  user: User;
  tasks: Task[];
  onNavigate: (page: string) => void;
}

const COLORS = ['#e2e8f0', '#3b82f6', '#22c55e', '#eab308'];

const Dashboard: React.FC<DashboardProps> = ({ user, tasks, onNavigate }) => {
  const myTasks = user.role === Role.ADMIN ? tasks : tasks.filter(t => t.assigneeId === user.id);
  
  const stats = useMemo(() => {
    const pending = myTasks.filter(t => t.status === TaskStatus.PENDING).length;
    const inProgress = myTasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length;
    const completed = myTasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    const review = myTasks.filter(t => t.status === TaskStatus.REVIEW_PENDING).length;
    return { pending, inProgress, completed, review, total: myTasks.length };
  }, [myTasks]);

  const chartData = [
    { name: 'Pending', value: stats.pending },
    { name: 'In Progress', value: stats.inProgress },
    { name: 'Completed', value: stats.completed },
    { name: 'Review', value: stats.review },
  ];

  const StatCard = ({ label, value, icon: Icon, color, bg }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
        <p className="text-3xl font-bold text-slate-800">{value}</p>
      </div>
      <div className={`p-3 rounded-lg ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Welcome back, {user.name.split(' ')[0]}</h2>
          <p className="text-slate-500 mt-2">Here's what's happening in your workspace today.</p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-400">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Pending Tasks" value={stats.pending} icon={Clock} color="text-slate-600" bg="bg-slate-100" />
        <StatCard label="In Progress" value={stats.inProgress} icon={FileCheck} color="text-blue-600" bg="bg-blue-100" />
        <StatCard label="Completed" value={stats.completed} icon={CheckCircle} color="text-green-600" bg="bg-green-100" />
        <StatCard label="Needs Review" value={stats.review} icon={AlertCircle} color="text-yellow-600" bg="bg-yellow-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Task Completion Overview</h3>
          <div className="h-64 w-full">
            {stats.total === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400">No tasks data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recent List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-800">Recent Tasks</h3>
            <button onClick={() => onNavigate('tasks')} className="text-sm text-blue-600 hover:text-blue-700 font-medium">View All</button>
          </div>
          <div className="space-y-4">
            {myTasks.slice(0, 5).map(task => (
              <div key={task.id} className="flex items-start p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                <div className={`mt-1 w-2 h-2 rounded-full mr-3 flex-shrink-0
                  ${task.status === TaskStatus.COMPLETED ? 'bg-green-500' : 
                    task.status === TaskStatus.IN_PROGRESS ? 'bg-blue-500' : 
                    task.status === TaskStatus.REVIEW_PENDING ? 'bg-yellow-500' : 'bg-slate-300'}`} 
                />
                <div>
                  <h4 className="text-sm font-medium text-slate-800 line-clamp-1">{task.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">Due {new Date(task.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {myTasks.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">No tasks assigned yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;