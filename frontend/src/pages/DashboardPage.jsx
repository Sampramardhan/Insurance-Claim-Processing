import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Download, Search, Filter, Activity, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';

export default function DashboardPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortField, setSortField] = useState('processedAt');
  const [sortDir, setSortDir] = useState('desc');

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

  // Derived Analytics Data
  const totalClaims = claims.length;
  const approvedClaims = claims.filter(c => c.finalStatus === 'APPROVED').length;
  const rejectedClaims = claims.filter(c => c.finalStatus === 'REJECTED').length;
  const manualReviewClaims = claims.filter(c => c.finalStatus === 'MANUAL_REVIEW').length;

  const pieData = [
    { name: 'Approved', value: approvedClaims, color: '#10b981' },
    { name: 'Rejected', value: rejectedClaims, color: '#ef4444' },
    { name: 'Manual Review', value: manualReviewClaims, color: '#f59e0b' },
  ];

  // Group by date for bar chart
  const dateCounts = {};
  claims.forEach(c => {
    if (c.processedAt) {
      const date = format(parseISO(c.processedAt), 'MMM dd');
      dateCounts[date] = (dateCounts[date] || 0) + 1;
    }
  });
  const barData = Object.keys(dateCounts).map(date => ({ date, count: dateCounts[date] }));

  // Filtering & Sorting
  let filteredClaims = claims.filter(c => {
    const matchesSearch = c.claimId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (c.policyNumber && c.policyNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter ? c.finalStatus === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  filteredClaims.sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (!valA) valA = '';
    if (!valB) valB = '';
    
    if (valA < valB) return sortDir === 'asc' ? -1 : 1;
    if (valA > valB) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Dashboard Overview</h2>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}><span className="loader"></span></div>
      ) : (
        <>
          {/* Analytics Cards */}
          <div className="grid-4">
            <div className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '1rem', background: 'rgba(79, 70, 229, 0.1)', borderRadius: '0.5rem', color: '#818cf8' }}>
                <Activity size={24} />
              </div>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Claims</p>
                <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{totalClaims}</h3>
              </div>
            </div>
            <div className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem', color: '#34d399' }}>
                <CheckCircle size={24} />
              </div>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Approved</p>
                <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{approvedClaims}</h3>
              </div>
            </div>
            <div className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem', color: '#f87171' }}>
                <XCircle size={24} />
              </div>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Rejected</p>
                <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{rejectedClaims}</h3>
              </div>
            </div>
            <div className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '0.5rem', color: '#fbbf24' }}>
                <AlertCircle size={24} />
              </div>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Manual Review</p>
                <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{manualReviewClaims}</h3>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid-2">
            <div className="card">
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Status Distribution</h3>
              <div style={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card">
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Claims Over Time</h3>
              <div style={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} />
                    <YAxis stroke="var(--text-secondary)" fontSize={12} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                    <Bar dataKey="count" fill="#818cf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem' }}>Recent Claims</h3>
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
                    style={{ padding: '0.5rem 0.5rem 0.5rem 2rem', borderRadius: '0.5rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', appearance: 'none', width: '150px' }}
                  >
                    <option value="">All Statuses</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="MANUAL_REVIEW">Manual Review</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th onClick={() => toggleSort('claimId')}>Claim ID {sortField==='claimId' && (sortDir==='asc'?'↑':'↓')}</th>
                    <th onClick={() => toggleSort('policyNumber')}>Policy Number {sortField==='policyNumber' && (sortDir==='asc'?'↑':'↓')}</th>
                    <th onClick={() => toggleSort('customerName')}>Customer {sortField==='customerName' && (sortDir==='asc'?'↑':'↓')}</th>
                    <th onClick={() => toggleSort('processedAt')}>Date Processed {sortField==='processedAt' && (sortDir==='asc'?'↑':'↓')}</th>
                    <th onClick={() => toggleSort('finalStatus')}>Status {sortField==='finalStatus' && (sortDir==='asc'?'↑':'↓')}</th>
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
                        <td><Link to={`/claim/${claim.claimId}`} style={{ color: '#818cf8', textDecoration: 'none', fontWeight: '600' }}>{claim.claimId}</Link></td>
                        <td>{claim.policyNumber || 'N/A'}</td>
                        <td>{claim.customerName || 'N/A'}</td>
                        <td>{claim.processedAt ? format(parseISO(claim.processedAt), 'PPp') : 'N/A'}</td>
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
          </div>
        </>
      )}
    </div>
  );
}
