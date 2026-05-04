import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { UploadCloud, FileText } from 'lucide-react';

export default function UploadPage() {
  const [claimForm, setClaimForm] = useState(null);
  const [combinedDoc, setCombinedDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleFileChange = (e, setFile) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!claimForm || !combinedDoc) {
      setError('Please upload exactly 2 documents as required.');
      return;
    }
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('claimForm', claimForm);
    formData.append('combinedDoc', combinedDoc);

    try {
      const res = await axios.post('http://localhost:8080/api/claims/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      navigate(`/claim/${res.data.claimId}`);
    } catch (err) {
      setError(err.response?.data || 'An error occurred while uploading.');
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Submit New Claim</h2>
      <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2rem' }}>
        Please upload the required documents to initiate OCR extraction and rule-based decision processing.
      </p>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>1. Claim Form (PDF/JPG/PNG)</label>
          <label className={`file-drop-area ${claimForm ? 'has-file' : ''}`}>
            <input 
              type="file" 
              accept=".pdf,.jpg,.jpeg,.png" 
              style={{ display: 'none' }} 
              onChange={(e) => handleFileChange(e, setClaimForm)} 
            />
            {claimForm ? (
              <div>
                <FileText size={32} color="var(--success)" style={{ marginBottom: '0.5rem' }} />
                <div className="file-name">{claimForm.name}</div>
              </div>
            ) : (
              <div>
                <UploadCloud size={32} color="var(--primary-color)" style={{ marginBottom: '0.5rem' }} />
                <p>Click or drag file to upload</p>
              </div>
            )}
          </label>
        </div>

        <div className="form-group">
          <label>2. Combined Document (Discharge Summary + Final Bill)</label>
          <label className={`file-drop-area ${combinedDoc ? 'has-file' : ''}`}>
            <input 
              type="file" 
              accept=".pdf,.jpg,.jpeg,.png" 
              style={{ display: 'none' }} 
              onChange={(e) => handleFileChange(e, setCombinedDoc)} 
            />
            {combinedDoc ? (
              <div>
                <FileText size={32} color="var(--success)" style={{ marginBottom: '0.5rem' }} />
                <div className="file-name">{combinedDoc.name}</div>
              </div>
            ) : (
              <div>
                <UploadCloud size={32} color="var(--primary-color)" style={{ marginBottom: '0.5rem' }} />
                <p>Click or drag file to upload</p>
              </div>
            )}
          </label>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? <span className="loader"></span> : 'Process Claim'}
          </button>
        </div>
      </form>
    </div>
  );
}
