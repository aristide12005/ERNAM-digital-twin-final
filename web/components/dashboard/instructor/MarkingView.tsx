"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { ArrowLeft, Save, CheckCircle, XCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

type MarkingViewProps = {
    sessionId: string;
    onBack: () => void;
};

type ParticipantRecord = {
    id: string; // The user id
    full_name: string;
    email: string;
    attendance_status: 'enrolled' | 'attended' | 'absent';
    assessment: {
        score: number | null;
        result: 'pass' | 'fail' | 'pending';
        remarks: string;
    } | null;
};

export default function MarkingView({ sessionId, onBack }: MarkingViewProps) {
    const [participants, setParticipants] = useState<ParticipantRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Session Info
    const [sessionTitle, setSessionTitle] = useState('');

    useEffect(() => {
        fetchData();
    }, [sessionId]);

    const fetchData = async () => {
        setLoading(true);

        // 1. Get Session Info
        const { data: sData } = await supabase
            .from('sessions')
            .select('training_standard:training_standards(title)')
            .eq('id', sessionId)
            .single();
        if (sData) setSessionTitle((sData as any).training_standard.title);

        // 2. Get Participants
        const { data: pData } = await supabase
            .from('session_participants')
            .select(`
                participant:users(id, full_name, email),
                attendance_status
            `)
            .eq('session_id', sessionId);

        // 3. Get Assessments (if any)
        const { data: aData } = await supabase
            .from('assessments')
            .select('*')
            .eq('session_id', sessionId);

        if (pData) {
            const merged = pData.map((row: any) => {
                const existingAssessment = aData?.find((a: any) => a.participant_id === row.participant.id);
                return {
                    id: row.participant.id,
                    full_name: row.participant.full_name,
                    email: row.participant.email,
                    attendance_status: row.attendance_status,
                    assessment: existingAssessment ? {
                        score: existingAssessment.score,
                        result: existingAssessment.result,
                        remarks: existingAssessment.remarks
                    } : { score: null, result: 'pending', remarks: '' }
                };
            });
            setParticipants(merged as ParticipantRecord[]);
        }
        setLoading(false);
    };

    const handleAttendanceChange = async (userId: string, newStatus: string) => {
        // Optimistic update
        setParticipants(prev => prev.map(p =>
            p.id === userId ? { ...p, attendance_status: newStatus as any } : p
        ));

        await supabase
            .from('session_participants')
            .update({ attendance_status: newStatus })
            .eq('session_id', sessionId)
            .eq('participant_id', userId);
    };

    const handleScoreChange = (userId: string, score: number) => {
        setParticipants(prev => prev.map(p =>
            p.id === userId ? { ...p, assessment: { ...p.assessment!, score } } : p
        ));
    };

    const handleResultChange = (userId: string, result: 'pass' | 'fail' | 'pending') => {
        setParticipants(prev => prev.map(p =>
            p.id === userId ? { ...p, assessment: { ...p.assessment!, result } } : p
        ));
    };

    const saveAssessments = async () => {
        setSaving(true);
        const upsertData = participants.map(p => ({
            session_id: sessionId,
            participant_id: p.id,
            score: p.assessment?.score,
            result: p.assessment?.result,
            remarks: p.assessment?.remarks
        }));

        const { error } = await supabase
            .from('assessments')
            .upsert(upsertData, { onConflict: 'session_id, participant_id' });

        if (error) {
            alert("Error saving grades: " + error.message);
        } else {
            alert("Grades saved successfully!");
        }
        setSaving(false);
    };

    const handleAddActivity = async () => {
        const { error } = await supabase.from('planned_activities').insert([{ ...newActivity, session_id: sessionId }]);
        if (!error) {
            setNewActivity({ title: '', day_order: 1, description: '' });
            fetchData(); // Refresh ALL for simplicity, or just activities
        }
    };

    const handleAddDocument = async () => {
        const { error } = await supabase.from('documents').insert([{
            title: newDoc.title, file_url: newDoc.url, document_type: newDoc.type, session_id: sessionId
        }]);
        if (!error) {
            setNewDoc({ title: '', url: '', type: 'material' });
            fetchData();
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header Actions */}
            <div className="flex justify-between items-start mb-6">
                <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white mb-2"><ArrowLeft className="h-4 w-4" /> Back</button>
                    <h1 className="text-3xl font-bold text-white">{sessionTitle}</h1>
                </div>
                <div className="flex bg-[#141414] border border-white/10 rounded-lg p-1">
                    {['attendance', 'activities', 'documents'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`px-4 py-2 text-sm font-bold rounded-md capitalize transition-all ${activeTab === tab ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* TAB CONTENT: ATTENDANCE */}
            {activeTab === 'attendance' && (
                <>
                    <div className="flex justify-end mb-4">
                        <button
                            onClick={saveAssessments}
                            disabled={saving}
                            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-bold transition-colors disabled:opacity-50"
                        >
                            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Grades'}
                        </button>
                    </div>
                    <div className="bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/5 rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/5 text-gray-500 dark:text-gray-400">
                                <tr>
                                    <th className="px-6 py-4 font-bold uppercase">Participant</th>
                                    <th className="px-6 py-4 font-bold uppercase">Attendance</th>
                                    <th className="px-6 py-4 font-bold uppercase">Score (0-100)</th>
                                    <th className="px-6 py-4 font-bold uppercase">Result</th>
                                    <th className="px-6 py-4 font-bold uppercase">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                                {loading ? (
                                    <tr><td colSpan={5} className="p-8 text-center text-gray-500">Loading student list...</td></tr>
                                ) : participants.length === 0 ? (
                                    <tr><td colSpan={5} className="p-8 text-center text-gray-500">No participants enrolled in this session.</td></tr>
                                ) : (
                                    participants.map(p => (
                                        <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-gray-900 dark:text-white">{p.full_name}</div>
                                                <div className="text-xs text-gray-500">{p.email}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <select
                                                    value={p.attendance_status}
                                                    onChange={(e) => handleAttendanceChange(p.id, e.target.value)}
                                                    className={`
                                                        px-3 py-1.5 rounded-lg text-xs font-bold uppercase border outline-none cursor-pointer transition-colors
                                                        ${p.attendance_status === 'attended' ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-500 dark:border-emerald-500/20' :
                                                            p.attendance_status === 'absent' ? 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-500 dark:border-red-500/20' :
                                                                'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-white/10'}
                                                    `}
                                                >
                                                    <option value="enrolled">Enrolled</option>
                                                    <option value="attended">Attended</option>
                                                    <option value="absent">Absent</option>
                                                </select>
                                            </td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    min="0" max="100"
                                                    value={p.assessment?.score ?? ''}
                                                    onChange={(e) => handleScoreChange(p.id, Number(e.target.value))}
                                                    placeholder="-"
                                                    className="w-20 bg-gray-50 dark:bg-[#0A0A0A] border border-gray-200 dark:border-white/10 rounded px-2 py-1 text-center font-mono focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleResultChange(p.id, 'pass')}
                                                        className={`p-1.5 rounded disabled:opacity-50 transition-colors ${p.assessment?.result === 'pass' ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-white/10 text-gray-400 hover:bg-gray-300 dark:hover:bg-white/20'}`}
                                                    >
                                                        <CheckCircle className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleResultChange(p.id, 'fail')}
                                                        className={`p-1.5 rounded disabled:opacity-50 transition-colors ${p.assessment?.result === 'fail' ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-white/10 text-gray-400 hover:bg-gray-300 dark:hover:bg-white/20'}`}
                                                    >
                                                        <XCircle className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleResultChange(p.id, 'pending')}
                                                        className={`p-1.5 rounded disabled:opacity-50 transition-colors ${p.assessment?.result === 'pending' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-white/10 text-gray-400 hover:bg-gray-300 dark:hover:bg-white/20'}`}
                                                    >
                                                        <Clock className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="text"
                                                    placeholder="Optional remarks..."
                                                    value={p.assessment?.remarks || ''}
                                                    onChange={(e) => {
                                                        setParticipants(prev => prev.map(x => x.id === p.id ? { ...x, assessment: { ...x.assessment!, remarks: e.target.value } } : x))
                                                    }}
                                                    className="w-full bg-transparent border-b border-dashed border-gray-300 dark:border-white/10 focus:border-blue-500 outline-none text-xs dark:text-gray-300"
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* TAB CONTENT: ACTIVITIES */}
            {activeTab === 'activities' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        {activities.map(act => (
                            <div key={act.id} className="bg-[#141414] border border-white/5 p-4 rounded-xl flex gap-4">
                                <div className="h-10 w-10 bg-blue-500/20 text-blue-400 flex items-center justify-center rounded-lg font-bold text-lg">
                                    {act.day_order}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">{act.title}</h3>
                                    <p className="text-gray-400 text-sm mt-1">{act.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="bg-[#141414] border border-white/5 p-6 rounded-xl h-fit">
                        <h3 className="font-bold text-white mb-4">Add Planned Activity</h3>
                        <div className="space-y-3">
                            <input value={newActivity.title} onChange={e => setNewActivity({ ...newActivity, title: e.target.value })} placeholder="Activity Title" className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm" />
                            <input value={newActivity.day_order} onChange={e => setNewActivity({ ...newActivity, day_order: Number(e.target.value) })} type="number" placeholder="Day Order" className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm" />
                            <textarea value={newActivity.description} onChange={e => setNewActivity({ ...newActivity, description: e.target.value })} placeholder="Description" className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm min-h-[100px]" />
                            <button onClick={handleAddActivity} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg">Add Activity</button>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB CONTENT: DOCUMENTS */}
            {activeTab === 'documents' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        {documents.map(doc => (
                            <div key={doc.id} className="bg-[#141414] border border-white/5 p-4 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 bg-purple-500/20 text-purple-400 flex items-center justify-center rounded-lg">
                                        <FilePlus className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white">{doc.title}</h3>
                                        <span className="text-xs uppercase bg-white/10 px-2 py-0.5 rounded text-gray-400">{doc.document_type}</span>
                                    </div>
                                </div>
                                <button className="text-gray-500 hover:text-white"><Download className="h-4 w-4" /></button>
                            </div>
                        ))}
                    </div>
                    <div className="bg-[#141414] border border-white/10 p-6 rounded-xl h-fit">
                        <h3 className="font-bold text-white mb-4">Upload Document</h3>
                        <div className="space-y-3">
                            <input value={newDoc.title} onChange={e => setNewDoc({ ...newDoc, title: e.target.value })} placeholder="Document Title" className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm" />
                            <input value={newDoc.url} onChange={e => setNewDoc({ ...newDoc, url: e.target.value })} placeholder="File URL (Simulated)" className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm" />
                            <select value={newDoc.type} onChange={e => setNewDoc({ ...newDoc, type: e.target.value })} className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm">
                                <option value="material">Training Material</option>
                                <option value="assessment">Assessment</option>
                                <option value="instruction">Instruction</option>
                            </select>
                            <button onClick={handleAddDocument} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg">Add Document</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
