"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
// import DashboardSidebar from '@/components/dashboard/DashboardSidebar'; // DEPRECATED
import NotificationsDialog from '@/components/dashboard/NotificationsDialog';
import TraineeProfile from '@/components/dashboard/trainee/TraineeProfile';
import CertificatesView from './CertificatesView';
import MyLearningView from './MyLearningView';
import Resources from '@/components/dashboard/trainee/Resources';
import { supabase } from '@/lib/supabaseClient';

export default function ParticipantDashboard() {
    const t = useTranslations();
    const { user, profile } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);

    // REDESIGN: Read view from URL query param to sync with SidebarPro
    const searchParams = useSearchParams();
    // Default to 'dashboard' if no param is set
    const activeView = searchParams.get('view') || 'dashboard';

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* NOTE: Sidebar is now handled by layout.tsx wrapping this page */}

            <div className="flex-1 relative text-slate-900">
                {/* Header */}
                <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md px-8 py-4 flex justify-between items-center border-b border-slate-200">
                    <div className="flex flex-col">
                        <h2 className="text-lg font-bold text-slate-800 capitalize">
                            {activeView.replace('-', ' ')}
                        </h2>
                        <p className="text-xs text-slate-500">Overview</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <button onClick={() => setShowNotifications(true)} className="relative p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <Bell className="h-5 w-5 text-slate-500" />
                        </button>
                    </div>
                </div>

                <div className="p-8 max-w-7xl mx-auto space-y-8 pb-20">
                    <AnimatePresence mode="wait">
                        {activeView === 'dashboard' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                                <div className="mb-8">
                                    <h1 className="text-3xl font-bold text-gray-900">Welcome back, {profile?.full_name?.split(' ')[0]}</h1>
                                    <p className="text-gray-500 mt-2">Here is what is happening with your training today.</p>
                                </div>
                                {/* Dashboard Widgets / Quick View */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                        <h3 className="font-bold text-lg mb-4">Current Training</h3>
                                        <MyLearningView />
                                    </div>
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                        <h3 className="font-bold text-lg mb-4">Recent Achievements</h3>
                                        <CertificatesView />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        {activeView === 'my-trainings' && <MyLearningView />}
                        {activeView === 'session-details' && (
                            <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                                <h2 className="text-xl font-bold mb-4">Session Details</h2>
                                <p className="text-gray-500">Detailed view of your current session.</p>
                            </div>
                        )}
                        {activeView === 'schedule' && (
                            <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                                <h2 className="text-xl font-bold mb-4">Schedule</h2>
                                <p className="text-gray-500">Your upcoming timeline.</p>
                            </div>
                        )}
                        {activeView === 'documents' && <Resources />}
                        {activeView === 'assessments' && (
                            <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                                <h2 className="text-xl font-bold mb-4">Assessments</h2>
                                <p className="text-gray-500">View your scores and results.</p>
                            </div>
                        )}
                        {activeView === 'certificates' && <CertificatesView />}
                        {activeView === 'settings' && <TraineeProfile />}
                    </AnimatePresence>
                </div>
            </div>
            <NotificationsDialog
                isOpen={showNotifications}
                onClose={() => setShowNotifications(false)}
                userId={user?.id || ''}
                onNavigate={(view) => {
                    // This creates a deeper coupling, ideally we use router.push, but for now this is fine if dialog is internal
                    // Or we just ignore navigation requests from dialog
                }}
            />
        </div>
    );
}
