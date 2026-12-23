import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Plus, ShieldCheck } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { generateReferenceNumber, supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { legalConfig } from '@/data/legalConfig';
import type { PrivacyIncidentRow } from '@/types/platform';

const DEFAULT_CHECKLIST = [
  { step: 'Contain unauthorized access / revoke exposed tokens or signed URLs', done: false },
  { step: 'Identify affected website users, enquiry records, accounts or public media assets', done: false },
  { step: 'Preserve access & download audit logs for investigation', done: false },
  { step: 'Authorized human review of DPBI & affected Data Principal notification obligations', done: false },
];

export function AdminPrivacyIncidentsPage() {
  const { user, role } = useAuth();
  const [incidents, setIncidents] = useState<PrivacyIncidentRow[]>([]);
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<PrivacyIncidentRow['severity']>('LOW');
  const [summary, setSummary] = useState('');
  const [affectedCount, setAffectedCount] = useState(0);
  const [affectedNotes, setAffectedNotes] = useState('');
  const [actionsTaken, setActionsTaken] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const load = useCallback(async () => {
    if (!supabase || role !== 'ADMIN') return;
    const { data, error } = await supabase
      .from('privacy_incidents')
      .select('*')
      .order('discovered_at', { ascending: false });
    if (error) {
      setErrorMsg(error.message);
    } else {
      setIncidents((data as PrivacyIncidentRow[]) ?? []);
    }
  }, [role]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleLogIncident = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || role !== 'ADMIN') return;
    const code = generateReferenceNumber('INC');
    await supabase.from('privacy_incidents').insert({
      incident_code: code,
      title: title.trim(),
      severity,
      status: 'SUSPECTED',
      summary: summary.trim(),
      affected_user_count: affectedCount,
      affected_user_notes: affectedNotes.trim() || null,
      actions_taken: actionsTaken.trim() || null,
      checklist_json: DEFAULT_CHECKLIST,
      dpbi_notification_decision: 'PENDING_HUMAN_REVIEW',
      reported_by: user?.id ?? null,
    });

    setTitle('');
    setSummary('');
    setAffectedCount(0);
    setAffectedNotes('');
    setActionsTaken('');
    await load();
  };

  const toggleChecklistStep = async (inc: PrivacyIncidentRow, stepIdx: number) => {
    if (!supabase || role !== 'ADMIN') return;
    const updated = inc.checklist_json.map((c, idx) =>
      idx === stepIdx ? { ...c, done: !c.done } : c
    );
    await supabase
      .from('privacy_incidents')
      .update({ checklist_json: updated })
      .eq('id', inc.id);
    await load();
  };

  const updateIncidentStatus = async (
    incId: string,
    status: PrivacyIncidentRow['status'],
    decision: string
  ) => {
    if (!supabase || role !== 'ADMIN') return;
    await supabase
      .from('privacy_incidents')
      .update({ status, dpbi_notification_decision: decision })
      .eq('id', incId);
    await load();
  };

  return (
    <>
      <SEO title="Privacy Incidents & Security — Admin | FRAMVIX Studio" description="Privacy incident log and breach response checklist." path="/admin/privacy" />

      <AdminLayout>
        <div className="border-b border-hairline pb-6">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Security &amp; Breach Governance (Admin Only)
          </span>
          <h1 className="mt-2 font-serif text-4xl font-light text-ivory">
            Privacy Incidents &amp; Processors.
          </h1>
          <p className="mt-2 text-xs text-muted">
            Record suspected or confirmed incidents and track human-reviewed response steps.
            External breach notifications are never dispatched automatically without authorized
            owner review.
          </p>
        </div>

        {role !== 'ADMIN' ? (
          <div className="mt-8 border border-hairline bg-charcoal p-6 text-sm text-muted">
            Restricted to <strong className="text-ivory">ADMIN</strong> role by backend RLS policy.
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {errorMsg && <p className="text-xs text-copper">{errorMsg}</p>}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleLogIncident}
                className="space-y-4 border border-hairline bg-charcoal/40 p-6 lg:col-span-5"
              >
                <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-copper">
                  <Plus className="h-4 w-4" />
                  <span>Log Security / Privacy Incident</span>
                </div>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Incident title"
                  className="w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as PrivacyIncidentRow['severity'])}
                    className="border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  >
                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={affectedCount}
                    onChange={(e) => setAffectedCount(Number(e.target.value))}
                    placeholder="Affected users"
                    className="border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Incident summary & discovery context"
                  className="w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
                <input
                  value={affectedNotes}
                  onChange={(e) => setAffectedNotes(e.target.value)}
                  placeholder="Affected website user / record notes"
                  className="w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
                <textarea
                  rows={2}
                  value={actionsTaken}
                  onChange={(e) => setActionsTaken(e.target.value)}
                  placeholder="Immediate containment actions taken"
                  className="w-full border border-hairline bg-void px-3 py-2 text-xs text-ivory"
                />
                <button
                  type="submit"
                  className="w-full border border-copper bg-copper py-2.5 text-xs font-medium uppercase tracking-editorial text-void"
                >
                  Record Incident
                </button>
              </form>

              <div className="space-y-4 lg:col-span-7">
                {incidents.length === 0 ? (
                  <div className="border border-hairline bg-charcoal/30 p-8 text-sm text-muted">
                    No privacy or security incidents logged.
                  </div>
                ) : (
                  incidents.map((inc) => (
                    <article key={inc.id} className="border border-hairline bg-charcoal/40 p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-copper">
                          <AlertTriangle className="h-4 w-4" />
                          <span>
                            {inc.incident_code} &middot; {inc.severity}
                          </span>
                        </div>
                        <span className="text-[11px] uppercase tracking-editorial text-ivory">
                          {inc.status}
                        </span>
                      </div>

                      <h2 className="mt-2 font-serif text-2xl text-ivory">{inc.title}</h2>
                      <p className="mt-2 text-xs text-muted">{inc.summary}</p>
                      <p className="mt-2 text-[11px] text-muted">
                        Affected count: {inc.affected_user_count}{' '}
                        {inc.affected_user_notes ? `· ${inc.affected_user_notes}` : ''}
                      </p>

                      {/* Response Checklist */}
                      <div className="mt-4 space-y-2 border-t border-hairline pt-4">
                        <p className="text-[10px] uppercase tracking-widest2 text-copper">
                          Breach Response Checklist
                        </p>
                        {(inc.checklist_json ?? []).map((step, idx) => (
                          <label
                            key={step.step}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-ivory"
                          >
                            <input
                              type="checkbox"
                              checked={step.done}
                              onChange={() => void toggleChecklistStep(inc, idx)}
                              className="accent-[#C98245]"
                            />
                            <span className={step.done ? 'line-through text-muted' : ''}>
                              {step.step}
                            </span>
                          </label>
                        ))}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3 border-t border-hairline pt-4">
                        <select
                          value={inc.status}
                          onChange={(e) =>
                            void updateIncidentStatus(
                              inc.id,
                              e.target.value as PrivacyIncidentRow['status'],
                              inc.dpbi_notification_decision
                            )
                          }
                          className="border border-hairline bg-void px-3 py-1.5 text-xs text-ivory"
                        >
                          {['SUSPECTED', 'CONTAINED', 'UNDER_REVIEW', 'RESOLVED'].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <select
                          value={inc.dpbi_notification_decision}
                          onChange={(e) =>
                            void updateIncidentStatus(inc.id, inc.status, e.target.value)
                          }
                          className="border border-hairline bg-void px-3 py-1.5 text-xs text-ivory"
                        >
                          <option value="PENDING_HUMAN_REVIEW">DPBI Review: Pending</option>
                          <option value="NOT_REQUIRED_NO_BREACH">No Personal Data Breach</option>
                          <option value="AUTHORIZED_NOTIFICATION_PREPARED">
                            Authorized Notice Prepared
                          </option>
                        </select>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>

            {/* Data Processor Configuration Record */}
            <div className="border border-hairline bg-charcoal/40 p-6">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest2 text-copper">
                <ShieldCheck className="h-4 w-4" />
                <span>Data Processor Inventory</span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {legalConfig.processors.map((p) => (
                  <div key={p.name} className="border border-hairline bg-void p-4 text-xs">
                    <p className="font-medium text-ivory">{p.name}</p>
                    <p className="mt-1 text-muted">{p.purpose}</p>
                    <p className="mt-1 text-[11px] text-copper">{p.location}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
