import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Download, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';

export default function ClaimDetailsPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClaimDetails();
  }, [id]);

  const fetchClaimDetails = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/claims/${id}`);
      setClaim(res.data);
    } catch (err) {
      console.error('Failed to fetch claim', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/claims/${id}/export`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `claim_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error('Error downloading PDF', error);
      alert('Failed to download PDF');
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}><span className="loader"></span></div>;
  if (!claim) return <div className="card">Claim not found</div>;

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/dashboard" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} style={{ marginRight: '0.5rem' }} /> Back to Dashboard
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Claim {claim.claimId}</h2>
            <div style={{ color: 'var(--text-secondary)' }}>Created: {new Date(claim.createdAt).toLocaleString()}</div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span className={`status-badge status-${claim.finalStatus?.toLowerCase()}`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
              {claim.finalStatus?.replace('_', ' ')}
            </span>
            <button className="btn btn-primary" onClick={handleExport}>
              <Download size={16} style={{ marginRight: '0.5rem' }} /> Export PDF
            </button>
          </div>
        </div>

        {claim.reason && (
          <div className={`alert ${claim.finalStatus === 'APPROVED' ? 'alert-success' : 'alert-error'}`} style={{ display: 'flex', alignItems: 'center' }}>
            {claim.finalStatus === 'APPROVED' ? <CheckCircle size={20} style={{ marginRight: '1rem' }} /> : <AlertCircle size={20} style={{ marginRight: '1rem' }} />}
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>Decision Reason</div>
              <div>{claim.reason}</div>
            </div>
          </div>
        )}

        <div className="grid-2">
          <div>
            <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>General Info</h3>
            <div className="detail-row"><span className="detail-label">Policy Number</span><span className="detail-value">{claim.policyNumber}</span></div>
            <div className="detail-row"><span className="detail-label">Policy ID</span><span className="detail-value">{claim.policyId}</span></div>
            <div className="detail-row"><span className="detail-label">Customer Name</span><span className="detail-value">{claim.customerName}</span></div>
            <div className="detail-row"><span className="detail-label">Carrier Name</span><span className="detail-value">{claim.carrierName}</span></div>
            <div className="detail-row"><span className="detail-label">Policy Name</span><span className="detail-value">{claim.policyName}</span></div>
            <div className="detail-row"><span className="detail-label">Claim Type</span><span className="detail-value">{claim.claimType}</span></div>
            <div className="detail-row"><span className="detail-label">Claimed Amount</span><span className="detail-value">₹{claim.claimedAmount}</span></div>
          </div>

          <div>
            <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Rule Execution Logs</h3>
            {claim.ruleTriggerLogs && claim.ruleTriggerLogs.length > 0 ? (
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem' }}>
                {claim.ruleTriggerLogs.map((log, idx) => (
                  <div key={idx} style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center' }}>
                    <span style={{ color: 'var(--warning)', marginRight: '0.5rem', fontWeight: 'bold' }}>[{log.ruleId}]</span>
                    <span>{log.ruleDescription}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--text-secondary)' }}>No rules triggered (All passed)</div>
            )}
          </div>
        </div>
      </div>
      
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Extracted Fields (OCR)</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Source Document</th>
                <th>Field Name</th>
                <th>Extracted Value</th>
              </tr>
            </thead>
            <tbody>
              {claim.extractedFields?.map((field, idx) => (
                <tr key={idx}>
                  <td><span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{field.sourceDocument}</span></td>
                  <td>{field.fieldName}</td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--success)' }}>{field.fieldValue || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
