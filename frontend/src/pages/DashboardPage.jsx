import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Download, Search, Filter } from 'lucide-react';

export default function DashboardPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/claims');
      setClaims(res.data);
    } catch (err) {
      console.error('Failed to fetch claims', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (claimId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/claims/${claimId}/export`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `claim_${claimId}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error('Error downloading PDF', error);
      alert('Failed to download PDF');
    }
  };

  const filteredClaims = claims.filter(c => {
    const matchesSearch = c.claimId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (c.policyNumber && c.policyNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter ? c.finalStatus === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Claims Dashboard</h2>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Search ID / Policy..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '0.5rem 0.5rem 0.5rem 2rem', borderRadius: '0.5rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white' }}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <Filter size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-secondary)' }} />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '0.5rem 0.5rem 0.5rem 2rem', borderRadius: '0.5rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white' }}
            >
              <option value="">All Statuses</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="MANUAL_REVIEW">Manual Review</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}><span className="loader"></span></div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Claim ID</th>
                <th>Policy Number</th>
                <th>Customer</th>
                <th>Date Processed</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClaims.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No claims found.</td>
                </tr>
              ) : (
                filteredClaims.map(claim => (
                  <tr key={claim.claimId}>
                    <td><Link to={`/claim/${claim.claimId}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '600' }}>{claim.claimId}</Link></td>
                    <td>{claim.policyNumber || 'N/A'}</td>
                    <td>{claim.customerName || 'N/A'}</td>
                    <td>{new Date(claim.processedAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge status-${claim.finalStatus?.toLowerCase()}`}>
                        {claim.finalStatus?.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => handleExport(claim.claimId)}>
                        <Download size={14} style={{ marginRight: '4px' }} /> PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
