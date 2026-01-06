"use client";

import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import NotificationsDialog from '@/components/dashboard/NotificationsDialog';
import StaffView from '@/components/dashboard/org/StaffView';
import OrgApplicationsView from './OrgApplicationsView';

import { useSearchParams } from 'next/navigation';

export default function OrgAdminDashboard() {
    const t = useTranslations();
    const { user, profile } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);

    const searchParams = useSearchParams();
    const activeView = searchParams.get('view') || 'dashboard';

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* Sidebar managed by layout */}

            <div className="flex-1 relative text-slate-900">
                <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md px-8 py-4 flex justify-between items-center border-b border-slate-200">
                    <div className="flex flex-col">
                        <h2 className="text-lg font-bold text-slate-800 capitalize">
                            {activeView.replace('-', ' ')}
                        </h2>
                    </div>
                    <div className="flex items-center gap-6">
                        <button onClick={() => setShowNotifications(true)} className="relative p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <Bell className="h-5 w-5 text-slate-500" />
                        </button>
                        <div className="text-right">
                            <div className="text-sm font-bold text-slate-900">{profile?.full_name}</div>
                            <div className="text-[10px] text-blue-600 font-bold uppercase">Org Admin</div>
                        </div>
                    </div>
                </div>

                <div className="p-8 max-w-7xl mx-auto space-y-8 pb-20">
                    <AnimatePresence mode="wait">
                        {activeView === 'dashboard' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                <h1 className="text-2xl font-semibold text-gray-900">Organization Overview</h1>
                                {/* Stats Placeholder */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                        <h3 className="text-sm font-medium text-slate-500">Active Staff</h3>
                                        <p className="text-2xl font-bold text-slate-900 mt-2">0</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                        <h3 className="text-sm font-medium text-slate-500">Ongoing Trainings</h3>
                                        <p className="text-2xl font-bold text-slate-900 mt-2">0</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                        <h3 className="text-sm font-medium text-slate-500">Certificates Issued</h3>
                                        <p className="text-2xl font-bold text-slate-900 mt-2">0</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        {activeView === 'participants' && <StaffView />}
                        {activeView === 'instructors' && (
                            <div className="p-6 bg-white rounded-xl border border-slate-200">
                                <h2 className="text-xl font-bold mb-4">Instructors</h2>
                                <p className="text-slate-500">Nominate and manage organization instructors.</p>
                            </div>
                        )}
                        {activeView === 'training-requests' && <OrgApplicationsView />}
                        {activeView === 'sessions' && (
                            <div className="p-6 bg-white rounded-xl border border-slate-200">
                                <h2 className="text-xl font-bold mb-4">Sessions Monitoring</h2>
                                <p className="text-slate-500">Track active session progress.</p>
                            </div>
                        )}
                        {activeView === 'certificates' && (
                            <div className="p-6 bg-white rounded-xl border border-slate-200">
                                <h2 className="text-xl font-bold mb-4">Certificates</h2>
                                <p className="text-slate-500">View and export staff certificates.</p>
                            </div>
                        )}
                        {activeView === 'organization' && (
                            <div className="p-6 bg-white rounded-xl border border-slate-200">
                                <h2 className="text-xl font-bold mb-4">Organization Profile</h2>
                                <p className="text-slate-500">Manage contact details and status.</p>
                            </div>
                        )}
                        {activeView === 'settings' && (
                            <div className="p-6 bg-white rounded-xl border border-slate-200">
                                <h2 className="text-xl font-bold mb-4">Settings</h2>
                                <p className="text-slate-500">System preferences.</p>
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
