import { useState, useRef } from 'react';
import { AlertCircle, CheckCircle2, Upload } from 'lucide-react';
import { API_URL } from '../api';

function FileUploadBox({ label, field, file, required = true, inputRef, onFileChange }: {
  label: string;
  field: string;
  file: File | null;
  required?: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
  onFileChange: (field: string, file: File | null) => void;
}) {
  return (
    <div>
      <label className="qfs-label">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`flex h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 text-center transition-colors ${
          file
            ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
            : 'border-line bg-surface2 hover:border-primary'
        }`}
      >
        {file ? (
          <>
            <CheckCircle2 size={22} className="text-emerald-600 dark:text-emerald-400" />
            <span className="max-w-full truncate text-sm font-medium text-ink">{file.name}</span>
            <span className="text-xs text-muted">Click to change</span>
          </>
        ) : (
          <>
            <Upload size={20} className="text-muted" />
            <span className="text-sm text-muted">Click to upload</span>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.pdf"
        onChange={(e) => onFileChange(field, e.target.files?.[0] || null)}
        className="hidden"
      />
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="qfs-label">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

export function KYCPage({ embedded = false }: { embedded?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    dateOfBirth: '',
    ssn: '',
  });
  const [documents, setDocuments] = useState({
    driverLicenseFront: null as File | null,
    driverLicenseBack: null as File | null,
    proofOfResidence: null as File | null,
  });
  const [proofType, setProofType] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const proofInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (field: string, file: File | null) => {
    setDocuments((prev) => ({ ...prev, [field]: file }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!formData.fullName || !formData.email || !formData.phoneNumber ||
        !formData.address || !formData.postalCode || !formData.country ||
        !formData.dateOfBirth || !formData.ssn) {
      setFormError('Please fill in all required fields.');
      return;
    }
    if (!documents.driverLicenseFront || !documents.driverLicenseBack) {
      setFormError("Please upload both sides of your driver's license.");
      return;
    }
    if (!documents.proofOfResidence) {
      setFormError('Please upload proof of residence.');
      return;
    }
    if (!proofType) {
      setFormError('Please select a proof of residence type.');
      return;
    }

    setLoading(true);
    const token = localStorage.getItem('token');
    const multiForm = new FormData();
    Object.entries(formData).forEach(([key, val]) => multiForm.append(key, val));
    multiForm.append('proofType', proofType);
    multiForm.append('dlFront', documents.driverLicenseFront);
    multiForm.append('dlBack', documents.driverLicenseBack);
    multiForm.append('proofDoc', documents.proofOfResidence);

    try {
      const res = await fetch(`${API_URL}/user/kyc/submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: multiForm,
      });
      if (res.ok) {
        setFormSuccess('KYC verification submitted successfully. We will review your documents shortly.');
      } else {
        const data = await res.json();
        setFormError(data.error || data.msg || 'KYC submission failed.');
      }
    } catch (err) {
      setFormError('Failed to communicate with the server.');
    } finally {
      setLoading(false);
    }
  };

  const wrapperClass = embedded
    ? 'mx-auto max-w-4xl'
    : 'mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10';

  return (
    <div className={wrapperClass}>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Identity</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">KYC Verification</h1>
        <p className="mt-1 text-sm text-muted">Complete your identity verification to unlock all features.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="qfs-card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">Personal information</h2>
          <p className="mt-0.5 text-xs text-muted">Enter your details exactly as they appear on your ID.</p>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Full Name" required>
              <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} className="qfs-input" />
            </Field>
            <Field label="Email Address" required>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="qfs-input" />
            </Field>
            <Field label="Phone Number" required>
              <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} className="qfs-input" />
            </Field>
            <Field label="Country" required>
              <input type="text" name="country" value={formData.country} onChange={handleInputChange} className="qfs-input" />
            </Field>
            <Field label="Date of Birth" required>
              <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange} className="qfs-input" required />
            </Field>
            <Field label="Social Security Number" required>
              <input type="password" name="ssn" placeholder="XXX-XX-XXXX" value={formData.ssn} onChange={handleInputChange} className="qfs-input" required />
              <p className="mt-1.5 text-xs text-muted">Your SSN is encrypted and stored securely.</p>
            </Field>
          </div>
        </section>

        <section className="qfs-card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">Address information</h2>
          <div className="mt-5 space-y-4">
            <Field label="Street Address" required>
              <input type="text" name="address" value={formData.address} onChange={handleInputChange} className="qfs-input" />
            </Field>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field label="City">
                <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="qfs-input" />
              </Field>
              <Field label="State / Province">
                <input type="text" name="state" value={formData.state} onChange={handleInputChange} className="qfs-input" />
              </Field>
              <Field label="Postal / Zip Code" required>
                <input type="text" name="postalCode" value={formData.postalCode} onChange={handleInputChange} className="qfs-input" />
              </Field>
            </div>
          </div>
        </section>

        <section className="qfs-card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">Identity documents</h2>
          <p className="mt-0.5 text-xs text-muted">Upload clear photos or scans of the documents below.</p>
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FileUploadBox label="Driver's License (Front)" field="driverLicenseFront" file={documents.driverLicenseFront} inputRef={frontInputRef} onFileChange={handleFileChange} />
              <FileUploadBox label="Driver's License (Back)" field="driverLicenseBack" file={documents.driverLicenseBack} inputRef={backInputRef} onFileChange={handleFileChange} />
            </div>
            <Field label="Proof of Residence Type" required>
              <select value={proofType} onChange={(e) => setProofType(e.target.value)} className="qfs-input cursor-pointer">
                <option value="">Select document type</option>
                <option value="water">Water Bill</option>
                <option value="internet">Internet Bill</option>
                <option value="credit">Credit Card Statement</option>
                <option value="bank">Bank Statement</option>
              </select>
            </Field>
            <FileUploadBox label="Proof of Residence Document" field="proofOfResidence" file={documents.proofOfResidence} inputRef={proofInputRef} onFileChange={handleFileChange} />
            <p className="text-xs text-muted">Upload a recent utility bill, bank statement, or credit card statement (dated within the last 3 months).</p>
          </div>
        </section>

        {formError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}
        {formSuccess && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
            <span>{formSuccess}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="qfs-btn qfs-btn-secondary justify-center">Save Draft</button>
          <button type="submit" disabled={loading} className="qfs-btn qfs-btn-primary justify-center px-6">
            {loading ? 'Uploading...' : 'Submit for Verification'}
          </button>
        </div>
      </form>
    </div>
  );
}
