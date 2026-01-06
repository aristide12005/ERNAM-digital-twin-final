"use client";

import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import NotificationsDialog from '@/components/dashboard/NotificationsDialog';
import MySessionsView from '@/components/dashboard/instructor/MySessionsView';
import MarkingView from '@/components/dashboard/instructor/MarkingView';

import { useSearchParams } from 'next/navigation';

export default function InstructorDashboard() {
    const t = useTranslations();
    const { user, profile } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);

    const searchParams = useSearchParams();
    const activeView = searchParams.get('view') || 'dashboard';

    return (
        <div className="min-h-screen bg-secondary/10">
            {/* Sidebar managed by layout */}

            <div className="flex-1 relative">
                <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-8 py-4 flex justify-between items-center border-b border-border">
                    <div className="flex flex-col">
                        <h2 className="text-lg font-bold text-foreground capitalize">
                            {activeView.replace('-', ' ')}
                        </h2>
                    </div>
                    <div className="flex items-center gap-6">
                        <button onClick={() => setShowNotifications(true)} className="relative p-2 hover:bg-muted rounded-full transition-colors">
                            <Bell className="h-5 w-5 text-muted-foreground" />
                        </button>
                        <div className="text-right">
                            <div className="text-sm font-bold text-foreground">{profile?.full_name}</div>
                            <div className="text-[10px] text-muted-foreground uppercase">Instructor</div>
                        </div>
                    </div>
                </div>

                <div className="p-8 max-w-7xl mx-auto pb-20">
                    <AnimatePresence mode="wait">
                        {activeView === 'dashboard' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                <h1 className="text-2xl font-semibold text-foreground">Welcome, {profile?.full_name}</h1>
                                {/* Stats Widgets Placeholder */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                                    {['Active Sessions', 'Participants Today', 'Pending Assessments'].map((title) => (
                                        <div key={title} className="bg-card p-6 rounded-xl border border-border shadow-sm">
                                            <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
                                            <p className="text-2xl font-bold text-foreground mt-2">0</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                        {activeView === 'sessions' && <MySessionsView />}
                        {activeView === 'participants' && (
                            <div className="p-6 bg-card rounded-xl border border-border">
                                <h2 className="text-xl font-bold mb-4">Participants</h2>
                                <p className="text-muted-foreground">Select a session to view its roster.</p>
                            </div>
                        )}
                        {activeView === 'assessments' && <MarkingView />}
                        {activeView === 'documents' && (
                            <div className="p-6 bg-card rounded-xl border border-border">
                                <h2 className="text-xl font-bold mb-4">Documents</h2>
                                <p className="text-muted-foreground">Course materials repository.</p>
                            </div>
                        )}
                        {activeView === 'messages' && (
                            <div className="p-6 bg-card rounded-xl border border-border">
                                <h2 className="text-xl font-bold mb-4">Messages</h2>
                                <p className="text-muted-foreground">Session-based secure messaging.</p>
                            </div>
                        )}
                        {activeView === 'settings' && (
                            <div className="p-6 bg-card rounded-xl border border-border">
                                <h2 className="text-xl font-bold mb-4">Profile & Settings</h2>
                                <p className="text-muted-foreground">Manage your account settings.</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
            <NotificationsDialog
                isOpen={showNotifications}
                onClose={() => setShowNotifications(false)}
                userId={user?.id || ''}
                onNavigate={(view) => { }}
            />
        </div>
    );
}
