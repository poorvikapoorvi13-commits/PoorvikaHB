import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  FileText,
  GraduationCap,
  Loader2,
  LogOut,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  FeedbackItem,
  Job,
  Opportunity,
  Scheme,
  Skill,
  TrainingCentre,
  User,
} from '../types';

type AdminTab = 'users' | 'jobs' | 'training' | 'skills' | 'feedback' | 'opportunities';

export function AdminPage() {
  const { t, user, apiFetch, setAuthSession, logout } = useApp();
  const [claimed, setClaimed] = useState<boolean | null>(null);
  const [envConfigured, setEnvConfigured] = useState(false);

  // Auth forms
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminConfirm, setAdminConfirm] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Admin workspace data
  const [tab, setTab] = useState<AdminTab>('jobs');
  const [usersList, setUsersList] = useState<User[]>([]);
  const [jobsList, setJobsList] = useState<Job[]>([]);
  const [trainingList, setTrainingList] = useState<TrainingCentre[]>([]);
  const [skillsList, setSkillsList] = useState<Skill[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [oppsList, setOppsList] = useState<Opportunity[]>([]);
  const [schemesList, setSchemesList] = useState<Scheme[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  // Quick Add Forms
  const [newJob, setNewJob] = useState({
    title_en: '',
    employer_en: '',
    category: 'Local Employment',
    location_en: 'Madalu, Arsikere Taluk',
    qualification_en: '10th Pass',
    eligibility_en: '',
    instructions_en: '',
    official_link: 'https://www.ncs.gov.in/',
    is_sample: true,
  });

  const [newTraining, setNewTraining] = useState({
    name_en: '',
    courses_en: '',
    category: 'Computer Basics',
    location_en: 'Madalu, Arsikere Taluk',
    contact_info: 'Sample Contact (Demo Only)',
    duration_en: '6 Weeks (Illustrative)',
    fees_en: 'Free / Subsidized (Sample)',
    eligibility_en: '10th Pass',
    verification_status: 'Sample / Demonstration',
  });

  const [newSkill, setNewSkill] = useState({
    name_en: '',
    description_en: '',
    eligibility_en: '',
    level: 'Beginner',
    duration_en: '6 Weeks (Illustrative)',
    skills_gained_text: '',
  });

  const [newOpp, setNewOpp] = useState({
    title_en: '',
    category: 'Training Announcement',
    summary_en: '',
    location_en: 'Madalu, Arsikere Taluk',
    verification_label: 'Sample / Demonstration',
    official_link: '',
  });

  const [newScheme, setNewScheme] = useState({
    name_en: '',
    category: 'Skill Development',
    purpose_en: '',
    eligibility_en: '',
    benefits_en: '',
    procedure_en: '',
    official_link: 'https://www.skillindiadigital.gov.in/',
  });

  const checkBootstrap = useCallback(async () => {
    try {
      const res = await apiFetch<{ claimed: boolean; envConfigured: boolean }>(
        '/api/admin/bootstrap-status'
      );
      setClaimed(res.claimed);
      setEnvConfigured(res.envConfigured);
    } catch {
      setClaimed(true);
    }
  }, [apiFetch]);

  const loadAllAdminData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const [uRes, jRes, tRes, sRes, fRes, oRes, scRes] = await Promise.all([
        apiFetch<{ users: User[] }>('/api/admin/users'),
        apiFetch<{ jobs: Job[] }>('/api/jobs'),
        apiFetch<{ trainingCentres: TrainingCentre[] }>('/api/training'),
        apiFetch<{ skills: Skill[] }>('/api/skills'),
        apiFetch<{ feedback: FeedbackItem[] }>('/api/admin/feedback'),
        apiFetch<{ opportunities: Opportunity[] }>('/api/opportunities'),
        apiFetch<{ schemes: Scheme[] }>('/api/schemes'),
      ]);
      setUsersList(uRes.users);
      setJobsList(jRes.jobs);
      setTrainingList(tRes.trainingCentres);
      setSkillsList(sRes.skills);
      setFeedbackList(fRes.feedback);
      setOppsList(oRes.opportunities);
      setSchemesList(scRes.schemes);
    } catch {
      // handled
    }
  }, [apiFetch, user]);

  useEffect(() => {
    void checkBootstrap();
  }, [checkBootstrap]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await apiFetch<{ user: User; token: string; csrfToken: string }>(
        '/api/admin/claim',
        {
          method: 'POST',
          body: JSON.stringify({
            full_name: adminName,
            email: adminEmail,
            password: adminPass,
            confirm_password: adminConfirm,
          }),
        }
      );
      setAuthSession(res.user, res.token, res.csrfToken);
      setClaimed(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to claim admin account.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await apiFetch<{ user: User; token: string; csrfToken: string }>(
        '/api/admin/login',
        {
          method: 'POST',
          body: JSON.stringify({ email: adminEmail, password: adminPass }),
        }
      );
      setAuthSession(res.user, res.token, res.csrfToken);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid administrator credentials.');
    } finally {
      setAuthBusy(false);
    }
  };

  // Non-admin or unauthenticated view
  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2942]">
            <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>{t.admin.title}</span>
          </div>

          {user && user.role !== 'admin' && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Currently signed in as standard resident ({user.email}). Sign in with administrator
              credentials below to access the Admin Console.
            </div>
          )}

          {claimed === null ? (
            <p className="mt-4 text-sm text-slate-600">Checking administrator status...</p>
          ) : !claimed ? (
            <>
              <h1 className="font-display mt-2 text-2xl font-extrabold text-slate-900">
                {t.admin.claimTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">{t.admin.claimDesc}</p>

              {authError && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {authError}
                </div>
              )}

              <form onSubmit={handleClaim} className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Administrator Name
                  </label>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Administrator Email
                  </label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Password (min 8 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={adminConfirm}
                    onChange={(e) => setAdminConfirm(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Create & Claim Admin Account</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="font-display mt-2 text-2xl font-extrabold text-slate-900">
                {t.admin.loginTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">{t.admin.loginDesc}</p>

              {authError && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {envConfigured ? 'Admin Password or Passcode' : 'Admin Password'}
                  </label>
                  <input
                    type="password"
                    required
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173A5E]"
                >
                  {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Sign In to Admin Console</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );
  }

  // Authenticated Admin Handlers
  const toggleUserActive = async (u: User) => {
    try {
      await apiFetch(`/api/admin/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: u.is_active === 1 ? 0 : 1 }),
      });
      setStatusMsg(`Updated status for ${u.full_name}`);
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/jobs', { method: 'POST', body: JSON.stringify(newJob) });
      setStatusMsg('Job listing added.');
      setNewJob({ ...newJob, title_en: '', employer_en: '', eligibility_en: '', instructions_en: '' });
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Error adding job.');
    }
  };

  const handleDeleteJob = async (id: number) => {
    await apiFetch(`/api/admin/jobs/${id}`, { method: 'DELETE' });
    setStatusMsg('Job deleted.');
    await loadAllAdminData();
  };

  const handleAddTraining = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/training', { method: 'POST', body: JSON.stringify(newTraining) });
      setStatusMsg('Training centre added.');
      setNewTraining({ ...newTraining, name_en: '', courses_en: '' });
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Error adding centre.');
    }
  };

  const handleCycleTrainingStatus = async (c: TrainingCentre) => {
    const nextStatus =
      c.verification_status === 'Sample / Demonstration'
        ? 'Verified Official Hub'
        : c.verification_status === 'Verified Official Hub'
          ? 'Pending Verification'
          : 'Sample / Demonstration';
    await apiFetch(`/api/admin/training/${c.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...c, verification_status: nextStatus }),
    });
    setStatusMsg(`Updated verification status for ${c.name_en}`);
    await loadAllAdminData();
  };

  const handleDeleteTraining = async (id: number) => {
    await apiFetch(`/api/admin/training/${id}`, { method: 'DELETE' });
    setStatusMsg('Training centre removed.');
    await loadAllAdminData();
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/skills', { method: 'POST', body: JSON.stringify(newSkill) });
      setStatusMsg('Skill category added.');
      setNewSkill({ ...newSkill, name_en: '', description_en: '', eligibility_en: '', skills_gained_text: '' });
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Error adding skill.');
    }
  };

  const handleDeleteSkill = async (id: number) => {
    await apiFetch(`/api/admin/skills/${id}`, { method: 'DELETE' });
    setStatusMsg('Skill removed.');
    await loadAllAdminData();
  };

  const handleUpdateFeedback = async (
    fb: FeedbackItem,
    status: 'New' | 'In Review' | 'Resolved',
    adminNote: string
  ) => {
    await apiFetch(`/api/admin/feedback/${fb.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, admin_note: adminNote }),
    });
    setStatusMsg('Feedback status saved.');
    await loadAllAdminData();
  };

  const handleAddOpp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/opportunities', { method: 'POST', body: JSON.stringify(newOpp) });
      setStatusMsg('Announcement published.');
      setNewOpp({ ...newOpp, title_en: '', summary_en: '', official_link: '' });
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Error adding announcement.');
    }
  };

  const handleAddScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/schemes', { method: 'POST', body: JSON.stringify(newScheme) });
      setStatusMsg('Government scheme added.');
      setNewScheme({
        ...newScheme,
        name_en: '',
        purpose_en: '',
        eligibility_en: '',
        benefits_en: '',
        procedure_en: '',
      });
      await loadAllAdminData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Error adding scheme.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-semibold text-emerald-700">
            Role-Protected Management Portal · {user.email}
          </div>
          <h1 className="font-display mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {t.admin.title}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{t.nav.logout}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Users', val: usersList.length },
          { label: 'Jobs', val: jobsList.length },
          { label: 'Centres', val: trainingList.length },
          { label: 'Skills', val: skillsList.length },
          { label: 'Feedback', val: feedbackList.length },
          { label: 'Schemes', val: schemesList.length },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">{k.label}</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#0F2942] tabular-nums">
              {k.val}
            </div>
          </div>
        ))}
      </div>

      {/* Admin Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5">
        {(
          [
            { id: 'jobs', label: 'Jobs', Icon: Briefcase },
            { id: 'training', label: 'Training Centres', Icon: Building2 },
            { id: 'skills', label: 'Skills', Icon: GraduationCap },
            { id: 'users', label: 'Users', Icon: Users },
            { id: 'feedback', label: 'Feedback', Icon: MessageSquare },
            { id: 'opportunities', label: 'Board & Schemes', Icon: Megaphone },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold sm:text-sm ${
              tab === item.id
                ? 'bg-white text-[#0F2942] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <item.Icon className="h-4 w-4" aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {statusMsg && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          {statusMsg}
        </div>
      )}

      {/* TAB CONTENT */}
      <div className="mt-6">
        {tab === 'users' && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Village</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-semibold text-slate-900">{u.full_name}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 text-slate-600">{u.user_category}</td>
                    <td className="px-4 py-3 text-slate-600">{u.village}</td>
                    <td className="px-4 py-3 font-mono text-xs uppercase text-slate-700">{u.role}</td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      <span className={u.is_active === 1 ? 'text-emerald-700' : 'text-red-700'}>
                        {u.is_active === 1 ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id !== user.id && (
                        <button
                          type="button"
                          onClick={() => void toggleUserActive(u)}
                          className="rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {u.is_active === 1 ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'jobs' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddJob}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">Add Job Listing</h2>
              <input
                type="text"
                required
                placeholder="Job Title"
                value={newJob.title_en}
                onChange={(e) => setNewJob({ ...newJob, title_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Employer / Authority"
                value={newJob.employer_en}
                onChange={(e) => setNewJob({ ...newJob, employer_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={newJob.category}
                onChange={(e) => setNewJob({ ...newJob, category: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Government Jobs">Government Jobs</option>
                <option value="Private Jobs">Private Jobs</option>
                <option value="Local Employment">Local Employment</option>
                <option value="Self Employment">Self Employment</option>
              </select>
              <input
                type="text"
                required
                placeholder="Location"
                value={newJob.location_en}
                onChange={(e) => setNewJob({ ...newJob, location_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Qualification"
                value={newJob.qualification_en}
                onChange={(e) => setNewJob({ ...newJob, qualification_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Eligibility details"
                value={newJob.eligibility_en}
                onChange={(e) => setNewJob({ ...newJob, eligibility_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Application instructions"
                value={newJob.instructions_en}
                onChange={(e) => setNewJob({ ...newJob, instructions_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="url"
                required
                placeholder="Official link (https://...)"
                value={newJob.official_link}
                onChange={(e) => setNewJob({ ...newJob, official_link: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={newJob.is_sample}
                  onChange={(e) => setNewJob({ ...newJob, is_sample: e.target.checked })}
                />
                <span>Mark as Sample / Demonstration Listing</span>
              </label>
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Publish Job Listing
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {jobsList.map((j) => (
                <div
                  key={j.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div>
                    <div className="text-xs font-semibold text-emerald-700">
                      {j.category} · {j.is_sample ? 'Sample' : 'Official Portal'}
                    </div>
                    <div className="mt-0.5 font-display text-base font-bold text-slate-900">
                      {j.title_en}
                    </div>
                    <div className="text-xs text-slate-600">
                      {j.employer_en} · {j.location_en}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteJob(j.id)}
                    aria-label={`Delete ${j.title_en}`}
                    className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'training' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddTraining}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">Add Training Centre</h2>
              <input
                type="text"
                required
                placeholder="Training Centre Name"
                value={newTraining.name_en}
                onChange={(e) => setNewTraining({ ...newTraining, name_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Available Courses"
                value={newTraining.courses_en}
                onChange={(e) => setNewTraining({ ...newTraining, courses_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Location"
                value={newTraining.location_en}
                onChange={(e) => setNewTraining({ ...newTraining, location_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Contact Info"
                value={newTraining.contact_info}
                onChange={(e) => setNewTraining({ ...newTraining, contact_info: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={newTraining.verification_status}
                onChange={(e) =>
                  setNewTraining({ ...newTraining, verification_status: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Sample / Demonstration">Sample / Demonstration</option>
                <option value="Pending Verification">Pending Verification</option>
                <option value="Verified Official Hub">Verified Official Hub</option>
              </select>
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Save Training Centre
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {trainingList.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#0F2942]">{c.verification_status}</div>
                    <div className="mt-0.5 font-display text-base font-bold text-slate-900">
                      {c.name_en}
                    </div>
                    <div className="text-xs text-slate-600">{c.courses_en}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCycleTrainingStatus(c)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Toggle Status
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteTraining(c.id)}
                      className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'skills' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddSkill}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">Add Skill Category</h2>
              <input
                type="text"
                required
                placeholder="Skill Category Name"
                value={newSkill.name_en}
                onChange={(e) => setNewSkill({ ...newSkill, name_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Description"
                value={newSkill.description_en}
                onChange={(e) => setNewSkill({ ...newSkill, description_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Eligibility"
                value={newSkill.eligibility_en}
                onChange={(e) => setNewSkill({ ...newSkill, eligibility_en: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Skills gained (comma separated)"
                value={newSkill.skills_gained_text}
                onChange={(e) => setNewSkill({ ...newSkill, skills_gained_text: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Add Skill Category
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {skillsList.map((s) => (
                <div
                  key={s.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div>
                    <div className="text-xs font-semibold text-emerald-700">
                      {s.level} · {s.duration_en}
                    </div>
                    <div className="mt-0.5 font-display text-base font-bold text-slate-900">
                      {s.name_en}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{s.description_en}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteSkill(s.id)}
                    className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'feedback' && (
          <div className="space-y-4">
            {feedbackList.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                No community feedback submissions yet.
              </div>
            ) : (
              feedbackList.map((fb) => (
                <FeedbackAdminRow
                  key={fb.id}
                  item={fb}
                  onSave={handleUpdateFeedback}
                />
              ))
            )}
          </div>
        )}

        {tab === 'opportunities' && (
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Local Opportunity Announcements */}
            <div className="space-y-4">
              <form
                onSubmit={handleAddOpp}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <Megaphone className="h-4 w-4 text-emerald-700" />
                  <span>Post Local Opportunity Notice</span>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Announcement Title"
                  value={newOpp.title_en}
                  onChange={(e) => setNewOpp({ ...newOpp, title_en: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={newOpp.category}
                  onChange={(e) => setNewOpp({ ...newOpp, category: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Training Announcement">Training Announcement</option>
                  <option value="Local Employment">Local Employment</option>
                  <option value="Self-Employment Guidance">Self-Employment Guidance</option>
                  <option value="Entrepreneurship Resource">Entrepreneurship Resource</option>
                  <option value="Community Opportunity">Community Opportunity</option>
                </select>
                <textarea
                  required
                  rows={2}
                  placeholder="Summary"
                  value={newOpp.summary_en}
                  onChange={(e) => setNewOpp({ ...newOpp, summary_en: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={newOpp.verification_label}
                  onChange={(e) => setNewOpp({ ...newOpp, verification_label: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Sample / Demonstration">Sample / Demonstration</option>
                  <option value="Unverified Community Notice">Unverified Community Notice</option>
                  <option value="Verified Official Info">Verified Official Info</option>
                </select>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-700 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Publish Notice
                </button>
              </form>

              <div className="space-y-2">
                {oppsList.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-emerald-700">
                        {o.category} · {o.verification_label}
                      </div>
                      <div className="text-sm font-bold text-slate-900">{o.title_en}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/opportunities/${o.id}`, { method: 'DELETE' });
                        await loadAllAdminData();
                      }}
                      className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Government Schemes */}
            <div className="space-y-4">
              <form
                onSubmit={handleAddScheme}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <FileText className="h-4 w-4 text-[#0F2942]" />
                  <span>Add Government Scheme</span>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Official Scheme Name"
                  value={newScheme.name_en}
                  onChange={(e) => setNewScheme({ ...newScheme, name_en: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={newScheme.category}
                  onChange={(e) => setNewScheme({ ...newScheme, category: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Skill Development">Skill Development</option>
                  <option value="Rural Employment">Rural Employment</option>
                  <option value="Entrepreneurship">Entrepreneurship</option>
                  <option value="Women Empowerment">Women Empowerment</option>
                  <option value="Agricultural Development">Agricultural Development</option>
                </select>
                <textarea
                  required
                  rows={2}
                  placeholder="Purpose"
                  value={newScheme.purpose_en}
                  onChange={(e) => setNewScheme({ ...newScheme, purpose_en: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  required
                  placeholder="Official Portal URL"
                  value={newScheme.official_link}
                  onChange={(e) => setNewScheme({ ...newScheme, official_link: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#0F2942] py-2 text-sm font-semibold text-white hover:bg-[#173A5E]"
                >
                  Add Government Scheme
                </button>
              </form>

              <div className="space-y-2">
                {schemesList.map((sc) => (
                  <div
                    key={sc.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#0F2942]">{sc.category}</div>
                      <div className="text-sm font-bold text-slate-900">{sc.name_en}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/schemes/${sc.id}`, { method: 'DELETE' });
                        await loadAllAdminData();
                      }}
                      className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FeedbackAdminRow({
  item,
  onSave,
}: {
  item: FeedbackItem;
  onSave: (
    item: FeedbackItem,
    status: 'New' | 'In Review' | 'Resolved',
    adminNote: string
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<'New' | 'In Review' | 'Resolved'>(item.status);
  const [note, setNote] = useState(item.admin_note || '');

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#0F2942]">
          {item.full_name} ({item.contact}) · {item.village}
        </span>
        <span className="font-semibold text-emerald-700">{item.category}</span>
      </div>
      <p className="mt-2 text-sm text-slate-800">{item.message}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'New' | 'In Review' | 'Resolved')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
        >
          <option value="New">New</option>
          <option value="In Review">In Review</option>
          <option value="Resolved">Resolved</option>
        </select>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Administrator response note..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={() => void onSave(item, status, note)}
          className="rounded-lg bg-[#0F2942] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#173A5E]"
        >
          Update
        </button>
      </div>
    </div>
  );
}
