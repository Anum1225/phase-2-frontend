'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import {
    Plus,
    Trash2,
    Edit3,
    CheckCircle2,
    Circle,
    LogOut,
    LayoutDashboard,
    Search,
    PlusCircle,
    X,
    Loader2,
    Calendar,
    Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

interface Task {
    id: string;
    title: string;
    description: string | null;
    completed: boolean;
    created_at: string;
    updated_at: string;
}

export default function DashboardPage() {
    const { user, logout, loading: authLoading } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchTasks = useCallback(async () => {
        if (!user) return;
        try {
            const response = await api.get(`/api/users/${user.user_id}/tasks`);
            setTasks(response.data.tasks);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!authLoading && user) {
            fetchTasks();
        }
    }, [user, authLoading, fetchTasks]);

    const handleOpenModal = (task: Task | null = null) => {
        if (task) {
            setEditingTask(task);
            setTitle(task.title);
            setDescription(task.description || '');
        } else {
            setEditingTask(null);
            setTitle('');
            setDescription('');
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTask(null);
        setTitle('');
        setDescription('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setSubmitting(true);

        try {
            if (editingTask) {
                const response = await api.put(`/api/users/${user.user_id}/tasks/${editingTask.id}`, {
                    title,
                    description,
                });
                setTasks(tasks.map((t) => (t.id === editingTask.id ? response.data : t)));
            } else {
                const response = await api.post(`/api/users/${user.user_id}/tasks`, {
                    title,
                    description,
                });
                setTasks([response.data, ...tasks]);
            }
            handleCloseModal();
        } catch (error) {
            console.error('Failed to save task:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (taskId: string) => {
        if (!user) return;
        if (!confirm('Are you sure you want to delete this task?')) return;

        try {
            await api.delete(`/api/users/${user.user_id}/tasks/${taskId}`);
            setTasks(tasks.filter((t) => t.id !== taskId));
        } catch (error) {
            console.error('Failed to delete task:', error);
        }
    };

    const toggleComplete = async (task: Task) => {
        if (!user) return;
        try {
            const response = await api.put(`/api/users/${user.user_id}/tasks/${task.id}`, {
                completed: !task.completed,
            });
            setTasks(tasks.map((t) => (t.id === task.id ? response.data : t)));
        } catch (error) {
            console.error('Failed to toggle completion:', error);
        }
    };

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description?.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <Loader2 className="animate-spin text-blue-500" size={48} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-gray-100 font-sans selection:bg-blue-500/30">
            {/* Background decoration */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px]" />
            </div>

            {/* Navigation */}
            <nav className="sticky top-0 z-40 border-b border-white/5 bg-black/50 backdrop-blur-md px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
                        <LayoutDashboard className="text-white" size={24} />
                    </div>
                    <span className="text-xl font-bold tracking-tight">TaskZen</span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex flex-col items-end mr-2">
                        <span className="text-sm font-medium text-white">{user?.email}</span>
                        <span className="text-xs text-gray-400">Pro Plan</span>
                    </div>
                    <button
                        onClick={logout}
                        className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all border border-transparent hover:border-white/10"
                        title="Logout"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="relative z-10 max-w-5xl mx-auto px-6 py-12">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <h2 className="text-4xl font-extrabold text-white tracking-tight">Your Tasks</h2>
                        <p className="text-gray-400 mt-2">Manage your daily workflow effectively.</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative flex-grow md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                            />
                        </div>
                        <button
                            onClick={() => handleOpenModal()}
                            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-600/20"
                        >
                            <Plus size={20} />
                            <span className="hidden sm:inline">Add Task</span>
                        </button>
                    </div>
                </div>

                {/* Task List */}
                <div className="grid grid-cols-1 gap-4">
                    <AnimatePresence mode="popLayout">
                        {filteredTasks.length > 0 ? (
                            filteredTasks.map((task) => (
                                <motion.div
                                    key={task.id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className={`group relative p-5 rounded-2xl border transition-all duration-300 ${task.completed
                                            ? 'bg-white/[0.02] border-white/5'
                                            : 'bg-white/5 border-white/10 hover:border-blue-500/50 hover:bg-white/[0.07] shadow-xl shadow-black/50'
                                        }`}
                                >
                                    <div className="flex items-start gap-4">
                                        <button
                                            onClick={() => toggleComplete(task)}
                                            className={`mt-1 transition-all duration-300 ${task.completed ? 'text-blue-500' : 'text-gray-500 hover:text-blue-400'
                                                }`}
                                        >
                                            {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                                        </button>

                                        <div className="flex-grow min-w-0">
                                            <h3 className={`text-lg font-semibold truncate transition-all duration-300 ${task.completed ? 'text-gray-500 line-through' : 'text-white'
                                                }`}>
                                                {task.title}
                                            </h3>
                                            {task.description && (
                                                <p className={`text-sm mt-1 line-clamp-2 transition-all duration-300 ${task.completed ? 'text-gray-600' : 'text-gray-400'
                                                    }`}>
                                                    {task.description}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-4 mt-4 text-[10px] uppercase font-bold tracking-widest text-gray-500">
                                                <div className="flex items-center gap-1">
                                                    <Clock size={12} />
                                                    <span>{format(new Date(task.created_at), 'MMM dd, yyyy')}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleOpenModal(task)}
                                                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(task.id)}
                                                className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="py-20 text-center"
                            >
                                <div className="mx-auto w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/10 text-gray-500">
                                    <PlusCircle size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-white">No tasks found</h3>
                                <p className="text-gray-500 mt-2">Get started by creating your first task.</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* Task Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseModal}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-xl bg-gray-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/[0.02]">
                                <h3 className="text-xl font-bold text-white">
                                    {editingTask ? 'Edit Task' : 'New Task'}
                                </h3>
                                <button
                                    onClick={handleCloseModal}
                                    className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">Title</label>
                                    <input
                                        autoFocus
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="Task title..."
                                        required
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">Description (Optional)</label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Describe your task..."
                                        rows={4}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
                                    />
                                </div>

                                <div className="flex gap-3 mt-8">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="flex-grow py-3 px-4 rounded-xl border border-white/10 text-white font-medium hover:bg-white/5 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex-grow py-3 px-4 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500 shadow-lg shadow-blue-600/20 disabled:opacity-70 flex items-center justify-center gap-2"
                                    >
                                        {submitting ? <Loader2 className="animate-spin" size={20} /> : 'Save Task'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
