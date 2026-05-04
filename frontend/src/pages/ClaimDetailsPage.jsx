import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, XCircle, AlertCircle, ArrowLeft, Check, X, FileText, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function ClaimDetailsPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [duplicates, setDuplicates] = useState([]);
  
  // Manual Review State
  const [reviewNotes, setReviewNotes] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewDecision, setReviewDecision] = useState(null); // 'APPROVED' or 'REJECTED'
  const [editedFields, setEditedFields] = useState({});

  useEffect(() => {
    fetchClaimDetails();
  }, [id]);

  const fetchClaimDetails = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/claims/${id}`);
      setClaim(res.data);
      
      // Initialize edited fields
      const fields = {};
      res.data.extractedFields.forEach(f => {
        fields[f.fieldName] = f.fieldValue;
      });
      setEditedFields(fields);

      // Check if R10 (Duplicate) is in trigger logs
      if (res.data.ruleTriggerLogs.some(log => log.ruleId === 'R10')) {
        fetchDuplicates();
      }
    } catch (err) {
      console.error('Failed to fetch claim details', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDuplicates = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/claims/${id}/duplicates`);
      setDuplicates(res.data);
    } catch (err) {
      console.error('Failed to fetch duplicates', err);
    }
  };

  const submitManualReview = async () => {
    try {
      await axios.put(`http://localhost:8080/api/claims/${id}/review`, {
        decision: reviewDecision,
        reviewNotes: reviewNotes,
        updatedFields: editedFields
      });
      setShowReviewModal(false);
      fetchClaimDetails(); // Refresh
    } catch (err) {
      console.error('Failed to submit review', err);
      alert('Failed to submit manual review.');
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}><span className="loader"></span></div>;
  if (!claim) return <div style={{ textAlign: 'center', padding: '5rem' }}>Claim not found.</div>;

  const ALL_RULES = [
    { id: 'R1', desc: 'Both Claim Form and Combined Document must be provided', type: 'REJECT' },
    { id: 'R3', desc: 'Policy must be active on admission date', type: 'REJECT' },
    { id: 'R4', desc: 'Policy Number must be clearly extracted', type: 'REVIEW' },
    { id: 'R5', desc: 'Patient Name must match across both documents', type: 'REVIEW' },
    { id: 'R6', desc: 'Hospital Name must match across both documents', type: 'REVIEW' },
    { id: 'R7', desc: 'Claimed Amount must be <= Final Bill Amount', type: 'REVIEW' },
    { id: 'R8', desc: 'Room Rent must be within 1% of Sum Insured', type: 'REVIEW' },
    { id: 'R9', desc: 'Treatment must be covered under policy', type: 'REVIEW' },
    { id: 'R10', desc: 'Duplicate claim check', type: 'REJECT' },
  ];

  const renderRulePanel = () => {
    const triggerLogs = claim.ruleTriggerLogs || [];
    
    return (
      <div className="card">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle size={20} /> Rule Engine Evaluation
        </h3>
        <div>
          {ALL_RULES.map(rule => {
            const triggered = triggerLogs.find(log => log.ruleId === rule.id);
            let statusClass = 'passed';
            let icon = <CheckCircle size={18} color="var(--success)" />;
            
            if (triggered) {
              if (rule.type === 'REJECT') {
                statusClass = 'failed';
                icon = <XCircle size={18} color="var(--danger)" />;
              } else {
                statusClass = 'warning';
                icon = <AlertCircle size={18} color="var(--warning)" />;
              }
            }

            return (
              <div key={rule.id} className={`rule-item ${statusClass}`}>
                <div style={{ marginRight: '1rem' }}>{icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{rule.id}: {rule.desc}</div>
                  {triggered && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{triggered.ruleDescription}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderTimeline = () => {
    return (
      <div className="card">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} /> Claim Timeline
        </h3>
        <div className="timeline">
          <div className="timeline-item">
            <div className="timeline-dot completed"></div>
            <div className="timeline-content">
              <strong>Document Uploaded</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {claim.createdAt ? format(parseISO(claim.createdAt), 'PPp') : 'Unknown'}
              </div>
            </div>
          </div>
          <div className="timeline-item">
            <div className="timeline-dot completed"></div>
            <div className="timeline-content">
              <strong>OCR & Data Extraction</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {claim.processedAt ? format(parseISO(claim.processedAt), 'PPp') : 'Unknown'}
              </div>
            </div>
          </div>
          <div className="timeline-item">
            <div className="timeline-dot completed"></div>
            <div className="timeline-content">
              <strong>Rules Applied</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                10 validation rules evaluated.
              </div>
            </div>
          </div>
          <div className="timeline-item">
            <div className={`timeline-dot ${claim.finalStatus ? 'completed' : ''}`}></div>
            <div className="timeline-content">
              <strong>Decision Generated</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Final Status: <span className={`status-badge status-${claim.finalStatus?.toLowerCase()}`}>{claim.finalStatus?.replace('_', ' ')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderDocumentViewer = () => {
    return (
      <div className="card" style={{ gridColumn: 'span 2' }}>
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={20} /> Document Verification
        </h3>
        <div className="doc-viewer-container">
          <div className="doc-preview">
            <iframe 
              src={`http://localhost:8080/api/documents/${id}/CLAIM_FORM`} 
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="Document Preview"
            />
          </div>
          <div className="doc-fields">
            <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Extracted Fields</h4>
            {claim.extractedFields?.map(field => (
              <div key={field.id} className="field-highlight">
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  {field.sourceDocument.replace('_', ' ')}
                </div>
                <div style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{field.fieldName}</div>
                {claim.finalStatus === 'MANUAL_REVIEW' ? (
                  <input 
                    type="text" 
                    value={editedFields[field.fieldName] || ''}
                    onChange={(e) => setEditedFields({...editedFields, [field.fieldName]: e.target.value})}
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.9rem' }}
                  />
                ) : (
                  <div style={{ color: 'white', wordBreak: 'break-word' }}>{field.fieldValue}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/" className="btn btn-secondary" style={{ padding: '0.5rem' }}><ArrowLeft size={20} /></Link>
          <h2>Claim Details: {claim.claimId}</h2>
        </div>
        <div>
          <span className={`status-badge status-${claim.finalStatus?.toLowerCase()}`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
            {claim.finalStatus?.replace('_', ' ')}
          </span>
        </div>
      </div>

      {duplicates.length > 0 && (
        <div className="alert alert-error">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <AlertCircle size={20} /> <strong>Duplicate Claim Detected!</strong>
          </div>
          <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>We found existing claims with the same Customer, Carrier, and Policy Number.</p>
          <table className="data-table" style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '0.5rem' }}>
            <thead>
              <tr><th>Claim ID</th><th>Date Processed</th><th>Status</th><th>Amount</th></tr>
            </thead>
            <tbody>
              {duplicates.map(dup => (
                <tr key={dup.claimId}>
                  <td><Link to={`/claim/${dup.claimId}`} style={{ color: '#818cf8' }}>{dup.claimId}</Link></td>
                  <td>{dup.processedAt ? format(parseISO(dup.processedAt), 'PP') : ''}</td>
                  <td>{dup.finalStatus}</td>
                  <td>${dup.claimedAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manual Review Panel */}
      {claim.finalStatus === 'MANUAL_REVIEW' && (
        <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
          <h3 style={{ marginBottom: '1rem' }}>Manual Action Required</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>This claim requires human review due to triggered rules. Please verify the extracted fields in the document viewer, make necessary edits, and provide a final decision.</p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-success" onClick={() => { setReviewDecision('APPROVED'); setShowReviewModal(true); }}>
              <Check size={18} style={{ marginRight: '0.5rem' }} /> Approve Claim
            </button>
            <button className="btn btn-danger" onClick={() => { setReviewDecision('REJECTED'); setShowReviewModal(true); }}>
              <X size={18} style={{ marginRight: '0.5rem' }} /> Reject Claim
            </button>
          </div>
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {renderTimeline()}
        {renderRulePanel()}
      </div>

      <div className="grid-2">
        {renderDocumentViewer()}
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="modal-overlay">
          <div className="modal-content card">
            <h3 style={{ marginBottom: '1rem' }}>Confirm Decision</h3>
            <p style={{ marginBottom: '1.5rem' }}>You are about to mark this claim as <strong>{reviewDecision}</strong>. Please provide review notes.</p>
            <div className="form-group">
              <label>Review Notes</label>
              <textarea 
                rows={4} 
                value={reviewNotes} 
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Enter justification for this decision..."
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowReviewModal(false)}>Cancel</button>
              <button className={`btn ${reviewDecision === 'APPROVED' ? 'btn-success' : 'btn-danger'}`} onClick={submitManualReview}>
                Confirm {reviewDecision}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
