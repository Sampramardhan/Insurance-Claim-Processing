import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { UploadCloud, FileText, CheckCircle, AlertCircle } from 'lucide-react';

export default function UploadPage() {
  const [claimForm, setClaimForm] = useState(null);
  const [combinedDoc, setCombinedDoc] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0); // 0: none, 1: upload, 2: extract, 3: rules
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleDrop = (e, setter) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'application/pdf' || file.type.startsWith('image/'))) {
      setter(file);
      setError('');
    } else {
      setError('Invalid file type. Please upload PDF, JPG, or PNG.');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!claimForm || !combinedDoc) {
      setError('Please upload both the Claim Form and the Combined Document.');
      return;
    }

    const formData = new FormData();
    formData.append('claimForm', claimForm);
    formData.append('combinedDoc', combinedDoc);

    try {
      setLoading(true);
      setLoadingStep(1); // Uploading...
      
      // Simulate step delays for UX
      setTimeout(() => setLoadingStep(2), 1500); // Extracting text...
      setTimeout(() => setLoadingStep(3), 3500); // Applying rules...

      const res = await axios.post('http://localhost:8080/api/claims/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Give it a little delay so user sees the final step
      setTimeout(() => {
        navigate(`/claim/${res.data.claimId}`);
      }, 5000);

    } catch (err) {
      console.error(err);
      setError('Failed to upload and process claim. Please try again.');
      setLoading(false);
      setLoadingStep(0);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Submit New Claim</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Upload the mandatory documents below to initiate the automated processing pipeline.</p>
      </div>

      {error && <div className="alert alert-error"><AlertCircle size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} /> {error}</div>}

      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ marginBottom: '2rem' }}><span className="loader" style={{ width: '48px', height: '48px', borderWidth: '4px' }}></span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
              <div style={{ color: loadingStep >= 1 ? 'var(--text-primary)' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {loadingStep > 1 ? <CheckCircle size={18} color="var(--success)" /> : <span style={{width: 18}}></span>} 
                Uploading documents...
              </div>
              <div style={{ color: loadingStep >= 2 ? 'var(--text-primary)' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {loadingStep > 2 ? <CheckCircle size={18} color="var(--success)" /> : <span style={{width: 18}}></span>} 
                Extracting text with OCR...
              </div>
              <div style={{ color: loadingStep >= 3 ? 'var(--text-primary)' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {loadingStep > 3 ? <CheckCircle size={18} color="var(--success)" /> : <span style={{width: 18}}></span>} 
                Applying business rules...
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label>1. Claim Form</label>
                <div 
                  className="file-drop-area"
                  onDrop={(e) => handleDrop(e, setClaimForm)}
                  onDragOver={handleDragOver}
                  onClick={() => document.getElementById('claimFormInput').click()}
                >
                  {claimForm ? (
                    <>
                      <FileText size={48} color="var(--success)" />
                      <div className="file-name">{claimForm.name}</div>
                    </>
                  ) : (
                    <>
                      <UploadCloud size={48} color="var(--text-secondary)" style={{ marginBottom: '1rem' }} />
                      <p>Drag & drop or click to browse</p>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>PDF, JPG, PNG</span>
                    </>
                  )}
                  <input 
                    type="file" 
                    id="claimFormInput"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if(e.target.files[0]) setClaimForm(e.target.files[0]);
                    }}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>2. Combined Document (Bill + Discharge)</label>
                <div 
                  className="file-drop-area"
                  onDrop={(e) => handleDrop(e, setCombinedDoc)}
                  onDragOver={handleDragOver}
                  onClick={() => document.getElementById('combinedDocInput').click()}
                >
                  {combinedDoc ? (
                    <>
                      <FileText size={48} color="var(--success)" />
                      <div className="file-name">{combinedDoc.name}</div>
                    </>
                  ) : (
                    <>
                      <UploadCloud size={48} color="var(--text-secondary)" style={{ marginBottom: '1rem' }} />
                      <p>Drag & drop or click to browse</p>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>PDF, JPG, PNG</span>
                    </>
                  )}
                  <input 
                    type="file" 
                    id="combinedDocInput"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if(e.target.files[0]) setCombinedDoc(e.target.files[0]);
                    }}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}
                disabled={!claimForm || !combinedDoc}
              >
                Process Claim
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
