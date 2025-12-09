import React, { useState, useRef, useCallback } from 'react';
import { jsPDF } from 'jspdf';
import { Upload, X, Plus, Trash2, CheckCircle2, FileText } from 'lucide-react';
import { Section } from '../components/ui';
import { SERVICES } from '../constants';

// --- PDF Generation Logic ---
const generateIntakePDF = (formData: FormData, serviceName: string): Blob => {
  const doc = new jsPDF();
  let yPos = 20;
  const pageWidth = doc.internal.pageSize.width;
  const margin = 20;
  const lineHeight = 7;

  // Header
  const drawHeader = (title: string) => {
    doc.setFillColor(185, 28, 28); // brand-red
    doc.rect(0, 0, pageWidth, 30, 'F');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text("Leon LDA Services & Notary", margin, 12);
    doc.setFontSize(8);
    doc.text("Confidential Intake Summary", margin, 18);
    
    yPos = 45;
    doc.setFontSize(18);
    doc.setTextColor(185, 28, 28);
    doc.setFont("helvetica", "bold");
    doc.text(title.toUpperCase(), margin, yPos);
    yPos += 10;
  };

  const drawSectionHeader = (title: string) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    yPos += 5;
    doc.setFillColor(243, 244, 246); // gray-100
    doc.rect(margin, yPos, pageWidth - (margin * 2), 8, 'F');
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.text(title, margin + 2, yPos + 5.5);
    yPos += 15;
  };

  const drawField = (label: string, value: string) => {
    if (!value || value === '') return;
    
    if (yPos > 280) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text(`${label}:`, margin, yPos);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0, 0, 0);
    
    // Handle long text wrapping
    const splitText = doc.splitTextToSize(value.toString(), 110);
    doc.text(splitText, margin + 60, yPos);
    
    yPos += (splitText.length * 5) + 2;
  };

  // Start PDF
  drawHeader(serviceName.replace('-', ' '));
  drawField('Submission Date', new Date().toLocaleDateString());

  // Process FormData
  const entries = Array.from(formData.entries());
  
  entries.forEach(([key, value]) => {
    if (key.startsWith('attachment') || key === 'serviceType') return;
    
    // Heuristic for sections
    if (key === 'trustName') drawSectionHeader('Trust Details');
    if (key === 'flYourName') drawSectionHeader('Petitioner Details');
    if (key === 'dsCaseName') drawSectionHeader('Case Info');
    if (key === 'scAmount') drawSectionHeader('Claim Details');
    if (key === 'taxYear') drawSectionHeader('Tax Details');
    
    // Format Label: camelCase to Title Case
    const label = key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase());

    drawField(label, value as string);
  });

  return doc.output('blob');
};

// --- Helper Components ---

const FileUpload = ({ files, onFilesChange }: { files: File[], onFilesChange: (files: File[]) => void }) => {
  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesChange([...files, ...Array.from(e.dataTransfer.files) as File[]]);
    }
  }, [files, onFilesChange]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesChange([...files, ...Array.from(e.target.files) as File[]]);
    }
  };

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full">
      <div 
        className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 hover:border-brand-gold transition-colors cursor-pointer group"
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
        onDrop={onDrop}
        onClick={() => document.getElementById('fileInput')?.click()}
      >
        <div className="flex justify-center mb-3">
          <Upload className="text-gray-400 group-hover:text-brand-red transition-colors" size={40} />
        </div>
        <p className="text-lg font-bold text-brand-text">Click to upload or drag and drop</p>
        <p className="text-sm text-gray-500 mt-1">PDF, DOC, DOCX, JPG, PNG (Max 15MB)</p>
        <input 
          id="fileInput" 
          type="file" 
          multiple 
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" 
          className="hidden" 
          onChange={onChange} 
        />
      </div>
      
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, idx) => (
            <div key={idx} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3">
                <FileText className="text-brand-gold" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-800">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <button type="button" onClick={() => removeFile(idx)} className="text-gray-400 hover:text-brand-red p-1">
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const DynamicList = ({ title, itemName, renderItem }: { title: string, itemName: string, renderItem: (index: number) => React.ReactNode }) => {
  const [count, setCount] = useState(1);

  return (
    <div className="space-y-4 mt-6">
      <h3 className="text-lg font-bold text-gray-800 border-b border-gray-200 pb-2 flex justify-between items-center">
        {title}
        <button 
          type="button" 
          onClick={() => setCount(c => c + 1)}
          className="text-xs bg-brand-red text-white px-3 py-1 rounded-full hover:bg-brand-darkRed transition-colors flex items-center gap-1"
        >
          <Plus size={12} /> Add {itemName}
        </button>
      </h3>
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="relative bg-gray-50 border border-gray-200 border-l-4 border-l-brand-gold rounded-r-lg p-4">
             <div className="mb-2 font-bold text-xs text-gray-500 uppercase tracking-wide">{itemName} #{idx + 1}</div>
             {renderItem(idx + 1)}
             {idx > 0 && (
                <button 
                  type="button" 
                  onClick={() => setCount(c => c - 1)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                >
                  <Trash2 size={16} />
                </button>
             )}
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Service Forms ---

const LivingTrustForm = () => {
  const [type, setType] = useState('single');
  const [status, setStatus] = useState('');
  
  return (
    <div className="space-y-6 animate-fade-in">
       <div className="bg-blue-50 border-l-4 border-blue-500 p-4 text-blue-800 text-sm mb-6">
         <strong>📋 Important:</strong> Please have personal info for settlors, beneficiaries, and asset details ready.
       </div>
       
       <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
         <h3 className="text-xl font-bold text-brand-text mb-4">Trust Details</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Trust Name <span className="text-red-600">*</span></label>
              <input type="text" name="trustName" required className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-transparent" placeholder='e.g., "The John and Mary Doe Living Trust"' />
            </div>
            <div>
               <label className="block text-sm font-bold text-gray-700 mb-1">Type of Trust <span className="text-red-600">*</span></label>
               <div className="flex gap-4 mt-3">
                 <label className="flex items-center gap-2 cursor-pointer">
                   <input type="radio" name="trustType" value="single" checked={type === 'single'} onChange={() => setType('single')} className="text-brand-red focus:ring-brand-red" /> Single
                 </label>
                 <label className="flex items-center gap-2 cursor-pointer">
                   <input type="radio" name="trustType" value="joint" checked={type === 'joint'} onChange={() => setType('joint')} className="text-brand-red focus:ring-brand-red" /> Joint (Married)
                 </label>
               </div>
            </div>
         </div>
       </div>

       <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
         <h3 className="text-xl font-bold text-brand-text mb-4">Settlor Information (Primary)</h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-600">*</span></label>
             <input type="text" name="settlor1Name" required className="w-full p-3 border border-gray-300 rounded-lg" />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Gender <span className="text-red-600">*</span></label>
             <select name="settlor1Gender" className="w-full p-3 border border-gray-300 rounded-lg bg-white">
               <option value="">Select...</option>
               <option value="male">Male</option>
               <option value="female">Female</option>
             </select>
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth <span className="text-red-600">*</span></label>
             <input type="date" name="settlor1DOB" required className="w-full p-3 border border-gray-300 rounded-lg" />
           </div>
         </div>
         
         <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Marital Status</label>
            <div className="flex flex-wrap gap-4">
              {['married', 'single', 'divorced', 'widowed'].map(s => (
                <label key={s} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="settlor1Status" value={s} onChange={(e) => setStatus(e.target.value)} className="text-brand-red focus:ring-brand-red" />
                  <span className="capitalize">{s}</span>
                </label>
              ))}
            </div>
         </div>

         {status === 'married' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg mt-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Years Married</label>
                 <input type="text" name="marriedLength" className="w-full p-3 border border-gray-300 rounded-lg" />
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Pre-nuptial Agreement?</label>
                 <select name="prenup" className="w-full p-3 border border-gray-300 rounded-lg bg-white">
                   <option value="no">No</option>
                   <option value="yes">Yes</option>
                 </select>
               </div>
            </div>
         )}
       </div>

       {type === 'joint' && (
         <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in">
           <h3 className="text-xl font-bold text-brand-text mb-4">Settlor Information (Secondary)</h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-600">*</span></label>
               <input type="text" name="settlor2Name" required className="w-full p-3 border border-gray-300 rounded-lg" />
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
               <select name="settlor2Gender" className="w-full p-3 border border-gray-300 rounded-lg bg-white">
                 <option value="male">Male</option>
                 <option value="female">Female</option>
               </select>
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
               <input type="date" name="settlor2DOB" className="w-full p-3 border border-gray-300 rounded-lg" />
             </div>
           </div>
         </div>
       )}

       <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
         <h3 className="text-xl font-bold text-brand-text mb-4">Contact Information</h3>
         <div className="grid grid-cols-1 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Street Address <span className="text-red-600">*</span></label>
             <input type="text" name="address" required className="w-full p-3 border border-gray-300 rounded-lg" />
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">City <span className="text-red-600">*</span></label>
               <input type="text" name="city" required className="w-full p-3 border border-gray-300 rounded-lg" />
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
               <input type="text" name="state" defaultValue="CA" className="w-full p-3 border border-gray-300 rounded-lg" />
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">ZIP <span className="text-red-600">*</span></label>
               <input type="text" name="zip" required className="w-full p-3 border border-gray-300 rounded-lg" />
             </div>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Phone <span className="text-red-600">*</span></label>
               <input type="tel" name="phone" required className="w-full p-3 border border-gray-300 rounded-lg" />
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-red-600">*</span></label>
               <input type="email" name="email" required className="w-full p-3 border border-gray-300 rounded-lg" />
             </div>
           </div>
         </div>
       </div>

       <DynamicList 
         title="Beneficiaries" 
         itemName="Beneficiary" 
         renderItem={(idx) => (
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <input type="text" name={`ben${idx}Name`} placeholder="Full Name" className="p-2 border border-gray-300 rounded-md" />
             <input type="text" name={`ben${idx}Rel`} placeholder="Relationship" className="p-2 border border-gray-300 rounded-md" />
             <input type="text" name={`ben${idx}Pct`} placeholder="Percentage %" className="p-2 border border-gray-300 rounded-md" />
           </div>
         )} 
       />

       <DynamicList 
         title="Specific Gifts (Optional)" 
         itemName="Gift" 
         renderItem={(idx) => (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <input type="text" name={`gift${idx}Desc`} placeholder="Description (e.g. Gold Watch)" className="p-2 border border-gray-300 rounded-md" />
             <input type="text" name={`gift${idx}To`} placeholder="Recipient Name" className="p-2 border border-gray-300 rounded-md" />
           </div>
         )} 
       />

       <DynamicList 
         title="Children" 
         itemName="Child" 
         renderItem={(idx) => (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <input type="text" name={`ltChild${idx}Name`} placeholder="Child Name" className="p-2 border border-gray-300 rounded-md" />
             <input type="date" name={`ltChild${idx}DOB`} className="p-2 border border-gray-300 rounded-md" />
           </div>
         )} 
       />

       <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
         <h3 className="text-xl font-bold text-brand-text mb-4">Successor Trustees</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">First Successor Name</label>
             <input type="text" name="trustee1Name" className="w-full p-3 border border-gray-300 rounded-lg" />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
             <input type="text" name="trustee1Address" className="w-full p-3 border border-gray-300 rounded-lg" />
           </div>
         </div>
       </div>
       
       <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-xl font-bold text-brand-text mb-4">Power of Attorney</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Financial Agent Name</label>
              <input type="text" name="financialAgent1Name" className="w-full p-3 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Effective Date</label>
              <select name="financialPOAEffective" className="w-full p-3 border border-gray-300 rounded-lg bg-white">
                <option value="springing">Springing (Upon Incapacity)</option>
                <option value="now">Immediately</option>
              </select>
            </div>
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Special Instructions</label>
            <textarea name="specialInstructions" rows={3} className="w-full p-3 border border-gray-300 rounded-lg" placeholder="Burial wishes, etc."></textarea>
          </div>
       </div>
    </div>
  );
};

const FamilyLawForm = () => {
  const [serviceType, setServiceType] = useState('');
  const [hasChildren, setHasChildren] = useState('no');

  const showMarriage = ['divorce', 'legal-separation', 'annulment', 'spousal-support'].includes(serviceType);
  const showChildren = ['divorce', 'legal-separation', 'custody', 'child-support', 'paternity'].includes(serviceType);
  const showFinancials = ['divorce', 'legal-separation', 'child-support', 'spousal-support'].includes(serviceType);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 text-blue-800 text-sm mb-6">
         <strong>📋 Important:</strong> Have personal info, other party info, children info, and financial details ready.
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Service Needed <span className="text-red-600">*</span></label>
              <select name="familyLawServiceType" className="w-full p-3 border border-gray-300 rounded-lg bg-white" onChange={(e) => setServiceType(e.target.value)}>
                <option value="">Select...</option>
                <option value="divorce">Divorce (Dissolution)</option>
                <option value="legal-separation">Legal Separation</option>
                <option value="custody">Child Custody/Visitation</option>
                <option value="child-support">Child Support</option>
                <option value="restraining-order">Restraining Order</option>
                <option value="paternity">Paternity</option>
                <option value="name-change">Name Change</option>
                <option value="other">Other</option>
              </select>
           </div>
           <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Case Status</label>
              <div className="flex flex-col gap-2 mt-1">
                <label className="flex items-center gap-2"><input type="radio" name="flCaseStatus" value="new" className="text-brand-red focus:ring-brand-red" /> New Case</label>
                <label className="flex items-center gap-2"><input type="radio" name="flCaseStatus" value="response" className="text-brand-red focus:ring-brand-red" /> Response to Filed Case</label>
              </div>
           </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-xl font-bold text-brand-text mb-4">Your Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Legal Name <span className="text-red-600">*</span></label>
            <input type="text" name="flYourName" className="w-full p-3 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">DOB <span className="text-red-600">*</span></label>
            <input type="date" name="flYourDOB" className="w-full p-3 border border-gray-300 rounded-lg" />
          </div>
        </div>
        <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Address <span className="text-red-600">*</span></label>
            <input type="text" name="flYourAddress" className="w-full p-3 border border-gray-300 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
             <input type="text" name="flYourCity" className="w-full p-3 border border-gray-300 rounded-lg" />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
             <input type="text" name="flYourState" defaultValue="CA" className="w-full p-3 border border-gray-300 rounded-lg" />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">ZIP</label>
             <input type="text" name="flYourZip" className="w-full p-3 border border-gray-300 rounded-lg" />
           </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-xl font-bold text-brand-text mb-4">Other Party Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Legal Name</label>
            <input type="text" name="flOpposingName" className="w-full p-3 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address (if known)</label>
            <input type="text" name="flOpposingAddress" className="w-full p-3 border border-gray-300 rounded-lg" />
          </div>
        </div>
      </div>

      {showMarriage && (
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 animate-fade-in">
          <h3 className="text-lg font-bold mb-4">Marriage Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Marriage</label>
              <input type="date" name="marriageDate" className="w-full p-3 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Separation</label>
              <input type="date" name="separationDate" className="w-full p-3 border border-gray-300 rounded-lg" />
            </div>
          </div>
        </div>
      )}

      {showChildren && (
        <div className="animate-fade-in bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
           <h3 className="text-xl font-bold text-brand-text mb-4">Children</h3>
           <div className="mb-4">
             <label className="block text-sm font-medium text-gray-700 mb-2">Minor children from this relationship?</label>
             <div className="flex gap-4">
               <label className="flex items-center gap-2"><input type="radio" name="flHasChildren" value="yes" onChange={() => setHasChildren('yes')} className="text-brand-red focus:ring-brand-red"/> Yes</label>
               <label className="flex items-center gap-2"><input type="radio" name="flHasChildren" value="no" onChange={() => setHasChildren('no')} className="text-brand-red focus:ring-brand-red"/> No</label>
             </div>
           </div>
           {hasChildren === 'yes' && (
             <DynamicList 
               title="Children List" 
               itemName="Child" 
               renderItem={(idx) => (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input type="text" name={`flChild${idx}Name`} placeholder="Name" className="p-2 border border-gray-300 rounded-md" />
                    <input type="date" name={`flChild${idx}DOB`} className="p-2 border border-gray-300 rounded-md" />
                    <select name={`flChild${idx}Gender`} className="p-2 border border-gray-300 rounded-md bg-white">
                       <option value="m">Male</option>
                       <option value="f">Female</option>
                    </select>
                  </div>
               )}
             />
           )}
        </div>
      )}

      {showFinancials && (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in">
           <h3 className="text-xl font-bold text-brand-text mb-4">Financials</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Gross Monthly Income</label>
               <input type="number" name="flGrossIncome" className="w-full p-3 border border-gray-300 rounded-lg" placeholder="$" />
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Net Monthly Income</label>
               <input type="number" name="flNetIncome" className="w-full p-3 border border-gray-300 rounded-lg" placeholder="$" />
             </div>
           </div>
        </div>
      )}

      {serviceType === 'restraining-order' && (
        <div className="bg-red-50 p-6 rounded-xl border border-red-200 animate-fade-in">
          <h3 className="text-lg font-bold text-red-900 mb-4">Restraining Order Details</h3>
          <label className="block text-sm font-medium text-gray-700 mb-1">Describe Recent Abuse</label>
          <textarea name="flRODescription" rows={5} className="w-full p-3 border border-gray-300 rounded-lg" placeholder="Date, time, location, and specific actions..."></textarea>
        </div>
      )}
    </div>
  );
};

const DocumentServingForm = () => (
  <div className="space-y-6 bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in">
    <h3 className="text-xl font-bold text-brand-text mb-4">Service Details</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Case Name <span className="text-red-600">*</span></label>
        <input type="text" name="dsCaseName" className="w-full p-3 border border-gray-300 rounded-lg" placeholder="Smith v. Jones" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Case Number</label>
        <input type="text" name="dsCaseNumber" className="w-full p-3 border border-gray-300 rounded-lg" />
      </div>
    </div>
    <div>
       <label className="block text-sm font-medium text-gray-700 mb-1">Deadline for Service</label>
       <input type="date" name="dsDeadline" className="w-full p-3 border border-gray-300 rounded-lg" />
    </div>

    <DynamicList 
      title="Person(s) to be Served" 
      itemName="Recipient"
      renderItem={(idx) => (
        <div className="grid grid-cols-1 gap-4">
          <input type="text" name={`serve${idx}Name`} placeholder="Full Name" className="p-3 border border-gray-300 rounded-lg w-full" />
          <input type="text" name={`serve${idx}Addr`} placeholder="Address" className="p-3 border border-gray-300 rounded-lg w-full" />
        </div>
      )}
    />
    
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Best Days/Times</label>
      <textarea name="dsBestTimes" className="w-full p-3 border border-gray-300 rounded-lg" placeholder="e.g. Weekdays after 6pm"></textarea>
    </div>
  </div>
);

const SmallClaimsForm = () => (
  <div className="space-y-6 bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in">
    <h3 className="text-xl font-bold text-brand-text mb-4">Claim Information</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Claim Amount <span className="text-red-600">*</span></label>
        <input type="number" name="scAmount" className="w-full p-3 border border-gray-300 rounded-lg" placeholder="$" max="10000" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Incident Date <span className="text-red-600">*</span></label>
        <input type="date" name="scIncidentDate" className="w-full p-3 border border-gray-300 rounded-lg" />
      </div>
    </div>
    
    <DynamicList 
      title="Defendant(s)" 
      itemName="Defendant"
      renderItem={(idx) => (
        <div className="grid grid-cols-1 gap-4">
          <input type="text" name={`def${idx}Name`} placeholder="Name (Individual or Business)" className="p-3 border border-gray-300 rounded-lg w-full" />
          <input type="text" name={`def${idx}Addr`} placeholder="Address" className="p-3 border border-gray-300 rounded-lg w-full" />
          <div className="grid grid-cols-2 gap-4">
            <input type="tel" name={`def${idx}Phone`} placeholder="Phone" className="p-2 border border-gray-300 rounded-lg" />
            <input type="email" name={`def${idx}Email`} placeholder="Email" className="p-2 border border-gray-300 rounded-lg" />
          </div>
        </div>
      )}
    />
    
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Description of Claim</label>
      <textarea name="scDescription" rows={5} className="w-full p-3 border border-gray-300 rounded-lg" placeholder="Explain what happened and why they owe you money..."></textarea>
    </div>
  </div>
);

const TaxPrepForm = () => (
  <div className="space-y-6 bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in">
    <h3 className="text-xl font-bold text-brand-text mb-4">Tax Information</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Tax Year</label>
        <select name="taxYear" className="w-full p-3 border border-gray-300 rounded-lg bg-white">
          <option value="2024">2024</option>
          <option value="2023">2023</option>
          <option value="prior">Prior Years</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Filing Status</label>
        <select name="taxFilingStatus" className="w-full p-3 border border-gray-300 rounded-lg bg-white">
          <option value="single">Single</option>
          <option value="married-joint">Married Filing Jointly</option>
          <option value="head">Head of Household</option>
        </select>
      </div>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">SSN/ITIN <span className="text-red-600">*</span></label>
        <input type="text" name="taxSSN" className="w-full p-3 border border-gray-300 rounded-lg" placeholder="###-##-####" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
        <input type="text" name="taxOccupation" className="w-full p-3 border border-gray-300 rounded-lg" />
      </div>
    </div>

    <DynamicList 
      title="Dependents" 
      itemName="Dependent"
      renderItem={(idx) => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="text" name={`dep${idx}Name`} placeholder="Name" className="p-2 border border-gray-300 rounded-md" />
          <input type="date" name={`dep${idx}DOB`} className="p-2 border border-gray-300 rounded-md" />
          <input type="text" name={`dep${idx}SSN`} placeholder="SSN" className="p-2 border border-gray-300 rounded-md" />
        </div>
      )}
    />
    
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Income Sources</label>
      <div className="grid grid-cols-2 gap-2">
        {['W-2 Wages', 'Self-Employment', 'Unemployment', 'Rental Income', 'Crypto', 'Investments'].map(src => (
          <label key={src} className="flex items-center gap-2">
            <input type="checkbox" name="taxIncome[]" value={src} className="text-brand-red focus:ring-brand-red" /> {src}
          </label>
        ))}
      </div>
    </div>
  </div>
);

const NotaryForm = () => (
  <div className="space-y-6 bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in">
    <h3 className="text-xl font-bold text-brand-text mb-4">Appointment Details</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Date <span className="text-red-600">*</span></label>
        <input type="date" name="notaryDate" className="w-full p-3 border border-gray-300 rounded-lg" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Time <span className="text-red-600">*</span></label>
        <input type="time" name="notaryTime" className="w-full p-3 border border-gray-300 rounded-lg" />
      </div>
    </div>
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
      <div className="flex gap-4">
        <label className="flex items-center gap-2"><input type="radio" name="notaryLocation" value="office" className="text-brand-red focus:ring-brand-red"/> Our Office</label>
        <label className="flex items-center gap-2"><input type="radio" name="notaryLocation" value="mobile" className="text-brand-red focus:ring-brand-red"/> Mobile (We come to you)</label>
      </div>
    </div>
    <DynamicList 
      title="Signers" 
      itemName="Signer"
      renderItem={(idx) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="text" name={`signer${idx}Name`} placeholder="Full Name" className="p-3 border border-gray-300 rounded-lg w-full" />
          <input type="text" name={`signer${idx}ID`} placeholder="ID Type (e.g. CA Driver License)" className="p-3 border border-gray-300 rounded-lg w-full" />
        </div>
      )}
    />
  </div>
);

const TranslationForm = () => (
  <div className="space-y-6 bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in">
    <h3 className="text-xl font-bold text-brand-text mb-4">Translation Requirements</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Source Language <span className="text-red-600">*</span></label>
        <input type="text" name="transSourceLang" className="w-full p-3 border border-gray-300 rounded-lg" placeholder="e.g. Spanish" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Target Language <span className="text-red-600">*</span></label>
        <input type="text" name="transTargetLang" className="w-full p-3 border border-gray-300 rounded-lg" placeholder="e.g. English" />
      </div>
    </div>
    <div>
       <label className="block text-sm font-medium text-gray-700 mb-1">Certification Level</label>
       <select name="transCertLevel" className="w-full p-3 border border-gray-300 rounded-lg bg-white">
         <option value="certified">Certified (Standard for USCIS)</option>
         <option value="notarized">Notarized</option>
         <option value="standard">Standard (No cert)</option>
       </select>
    </div>
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Special Instructions</label>
      <textarea name="transNotes" rows={3} className="w-full p-3 border border-gray-300 rounded-lg" placeholder="Preferred spelling of names..."></textarea>
    </div>
  </div>
);

// --- Main Page Component ---

const IntakePage = () => {
  const [service, setService] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setService(e.target.value);
    setSubmitted(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current || !service) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData(formRef.current);
      
      // Generate PDF
      const pdfBlob = generateIntakePDF(formData, service);
      formData.append('intake_pdf', pdfBlob, `Intake_${service}_${new Date().toISOString().split('T')[0]}.pdf`);

      // Append Files
      files.forEach((file, idx) => {
        formData.append(`attachment_${idx}`, file);
      });

      // Send to Basin
      const response = await fetch('https://usebasin.com/f/9e5dc76fa7d1', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok || response.status === 200) {
        setSubmitted(true);
        window.scrollTo(0, 0);
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("There was an error submitting your form. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedService = SERVICES.find(s => s.id === service);

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center border-t-4 border-green-500">
          <div className="text-6xl mb-6">✅</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Submission Successful!</h2>
          <p className="text-gray-600 mb-8">
            Thank you for choosing Leon LDA Services. We have received your information securely and will contact you within 24 hours.
          </p>
          <button 
            onClick={() => window.location.reload()} 
            className="w-full bg-brand-red text-white font-bold py-3 px-6 rounded-lg hover:bg-red-800 transition duration-200"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-brand-red via-red-800 to-brand-darkRed text-white pb-24 pt-10 rounded-b-[3rem] shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '30px 30px'}}></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">Professional Services Intake Form</h1>
          <p className="text-red-100 max-w-2xl mx-auto text-lg font-light leading-relaxed">
            Please complete this confidential questionnaire to help us understand your needs and prepare your documents accurately.
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 -mt-10 relative z-10 max-w-4xl">
        {/* Service Selector */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100">
          <label className="block text-lg font-bold text-center text-gray-800 mb-4">Please select the service you need:</label>
          <div className="relative">
            <select 
              value={service} 
              onChange={handleServiceChange} 
              className="block w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-lg text-lg focus:outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold appearance-none cursor-pointer transition-colors"
            >
              <option value="">-- Select a Service --</option>
              {SERVICES.map(s => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>

        {service && (
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-8 animate-fade-in-up">
            <input type="hidden" name="serviceType" value={service} />
            
            {/* Service Info Banner */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg shadow-sm">
              <h3 className="text-xl font-bold text-blue-800 mb-1">{selectedService?.title}</h3>
              <p className="text-blue-700">{selectedService?.shortDescription}</p>
            </div>

            {/* Conditional Forms */}
            {service === 'living-trust' && <LivingTrustForm />}
            {service === 'family-law' && <FamilyLawForm />}
            {service === 'document-serving' && <DocumentServingForm />}
            {service === 'small-claims' && <SmallClaimsForm />}
            {service === 'tax-services' && <TaxPrepForm />}
            {service === 'notary-services' && <NotaryForm />}
            {service === 'translation' && <TranslationForm />}

            {/* File Upload */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h2 className="text-2xl font-bold text-brand-text mb-2 brand-font border-b-2 border-brand-gold pb-2 inline-block">Document Upload</h2>
              <p className="text-gray-500 mb-6">Upload relevant files (ID, previous orders, evidence, tax forms, etc.).</p>
              <FileUpload files={files} onFilesChange={setFiles} />
            </div>

            {/* Common Bottom Section */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
               <h2 className="text-2xl font-bold text-brand-text mb-6 brand-font border-b-2 border-brand-gold pb-2 inline-block">Final Details</h2>
               <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">How did you hear about us?</label>
                    <select name="referralSource" className="w-full p-3 border border-gray-300 rounded-lg bg-white">
                      <option value="">Select...</option>
                      <option value="google">Google Search</option>
                      <option value="referral">Referral</option>
                      <option value="social">Social Media</option>
                      <option value="returning">Returning Client</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Additional Notes</label>
                    <textarea name="additionalNotes" rows={4} className="w-full p-3 border border-gray-300 rounded-lg" placeholder="Any extra information..."></textarea>
                  </div>
               </div>
            </div>

            {/* Consent */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
               <h2 className="text-2xl font-bold text-brand-text mb-6 brand-font border-b-2 border-brand-gold pb-2 inline-block">Consent</h2>
               <div className="space-y-4">
                  <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-colors">
                     <input type="checkbox" name="accuracy" required className="mt-1 w-5 h-5 text-brand-red border-gray-300 rounded focus:ring-brand-red" />
                     <span className="text-sm text-gray-700">I certify that all information is true and accurate. <span className="text-red-600">*</span></span>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-colors">
                     <input type="checkbox" name="understanding" required className="mt-1 w-5 h-5 text-brand-red border-gray-300 rounded focus:ring-brand-red" />
                     <span className="text-sm text-gray-700">I understand Leon LDA Services is a Legal Document Assistant, not an attorney, and cannot provide legal advice. <span className="text-red-600">*</span></span>
                  </label>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Electronic Signature (Type Full Name) <span className="text-red-600">*</span></label>
                    <input type="text" name="eSignature" required className="w-full p-3 border border-gray-300 rounded-lg" />
                  </div>
               </div>
            </div>

            {/* Submit Button */}
            <div className="text-center pt-4">
               <button 
                 type="submit" 
                 disabled={isSubmitting}
                 className={`
                   bg-gradient-to-r from-brand-red to-brand-darkRed text-white font-bold py-4 px-10 rounded-full text-xl shadow-lg 
                   transform transition hover:-translate-y-1 hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed
                   flex items-center justify-center gap-3 mx-auto min-w-[300px]
                 `}
               >
                 {isSubmitting ? (
                   <>
                     <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                     Processing...
                   </>
                 ) : (
                   <>
                     <span>📋 Submit Intake Form</span>
                   </>
                 )}
               </button>
               <p className="mt-4 text-sm text-gray-500">We will review and contact you within 1-2 business days.</p>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};

export default IntakePage;