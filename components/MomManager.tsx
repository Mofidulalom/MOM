import React, { useState } from 'react';
import { MOM, User, Role } from '../types';
import { summarizeMOM, extractTasksFromMOM, SuggestedTask } from '../services/geminiService';
import { Plus, Wand2, Calendar, FileText, Loader2, User as UserIcon } from 'lucide-react';

interface MomManagerProps {
  moms: MOM[];
  user: User;
  onAddMom: (mom: MOM) => void;
  onAddTasksFromMom: (tasks: SuggestedTask[], momId: string) => void;
}

const MomManager: React.FC<MomManagerProps> = ({ moms, user, onAddMom, onAddTasksFromMom }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newContent, setNewContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedSummary, setGeneratedSummary] = useState('');

  const [extractedTasks, setExtractedTasks] = useState<SuggestedTask[]>([]);
  const [showTaskReview, setShowTaskReview] = useState(false);

  const handleAiSummarize = async () => {
    if (!newContent) return;
    setIsProcessing(true);
    const summary = await summarizeMOM(newContent);
    setGeneratedSummary(summary);
    setIsProcessing(false);
  };

  const handleAiExtract = async () => {
    if (!newContent) return;
    setIsProcessing(true);
    const tasks = await extractTasksFromMOM(newContent);
    setExtractedTasks(tasks);
    setShowTaskReview(true);
    setIsProcessing(false);
  };

  const handleSubmit = () => {
    if (!newTitle || !newContent) return;

    const newMom: MOM = {
      id: Date.now().toString(),
      title: newTitle,
      date: newDate,
      content: newContent,
      summary: generatedSummary,
      createdBy: user.id,
      createdAt: Date.now(),
    };

    onAddMom(newMom);
    
    if (extractedTasks.length > 0) {
      onAddTasksFromMom(extractedTasks, newMom.id);
    }

    // Reset
    setIsCreating(false);
    setNewTitle('');
    setNewContent('');
    setGeneratedSummary('');
    setExtractedTasks([]);
    setShowTaskReview(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Minutes of Meeting</h2>
          <p className="text-slate-500 text-sm mt-1">Record, summarize, and track meeting outcomes.</p>
        </div>
        {user.role === Role.ADMIN && !isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg flex items-center font-medium transition-all shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            New MOM
          </button>
        )}
      </div>

      {isCreating && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden animate-fade-in">
          <div className="p-6 border-b border-slate-100 bg-slate-50">
            <h3 className="font-semibold text-lg text-slate-800">Create New Meeting Record</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g. Weekly Sync"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Detailed Notes</label>
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={8}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none font-mono text-sm"
                placeholder="Paste your meeting notes here..."
              />
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  disabled={isProcessing || !newContent}
                  onClick={handleAiSummarize}
                  className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full hover:bg-indigo-100 flex items-center transition-colors disabled:opacity-50"
                >
                  {isProcessing ? <Loader2 className="w-3 h-3 mr-1 animate-spin"/> : <Wand2 className="w-3 h-3 mr-1"/>}
                  AI Summarize
                </button>
                <button
                  type="button"
                  disabled={isProcessing || !newContent}
                  onClick={handleAiExtract}
                  className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full hover:bg-emerald-100 flex items-center transition-colors disabled:opacity-50"
                >
                  {isProcessing ? <Loader2 className="w-3 h-3 mr-1 animate-spin"/> : <CheckSquare className="w-3 h-3 mr-1"/>}
                  AI Extract Tasks
                </button>
              </div>
            </div>

            {generatedSummary && (
              <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 mb-2">AI Summary</h4>
                <p className="text-sm text-indigo-900 whitespace-pre-line">{generatedSummary}</p>
              </div>
            )}

            {showTaskReview && extractedTasks.length > 0 && (
              <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">Suggested Tasks ({extractedTasks.length})</h4>
                <div className="space-y-2">
                  {extractedTasks.map((t, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm text-emerald-900 bg-white/50 p-2 rounded">
                       <span className="font-bold whitespace-nowrap">{t.title}</span>
                       <span className="opacity-75">- {t.description.substring(0, 50)}...</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-emerald-700 mt-2 italic">* These will be created as Pending tasks upon saving.</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!newTitle || !newContent}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save MOM {extractedTasks.length > 0 ? `& Create ${extractedTasks.length} Tasks` : ''}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {moms.map((mom) => (
          <div key={mom.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{mom.title}</h3>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(mom.date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-1">
                    <UserIcon className="w-4 h-4" />
                    ID: {mom.createdBy}
                  </div>
                </div>
              </div>
            </div>

            {mom.summary ? (
              <div className="mb-4 bg-slate-50 p-4 rounded-lg border-l-4 border-indigo-400">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Summary</h4>
                <div className="text-slate-700 text-sm whitespace-pre-line">{mom.summary}</div>
              </div>
            ) : null}

            <details className="group">
              <summary className="flex items-center gap-2 cursor-pointer text-blue-600 text-sm font-medium hover:text-blue-700 select-none">
                <FileText className="w-4 h-4" />
                <span className="group-open:hidden">Show Full Notes</span>
                <span className="hidden group-open:inline">Hide Full Notes</span>
              </summary>
              <div className="mt-4 text-slate-600 text-sm leading-relaxed whitespace-pre-wrap p-4 bg-slate-50 rounded-lg border border-slate-100">
                {mom.content}
              </div>
            </details>
          </div>
        ))}

        {moms.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
            <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-slate-500 font-medium">No meeting records found.</p>
            {user.role === Role.ADMIN && (
              <p className="text-slate-400 text-sm mt-1">Create a new MOM to get started.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Quick helper component for the icon used inside
function CheckSquare(props: any) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <polyline points="9 11 12 14 22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}

export default MomManager;