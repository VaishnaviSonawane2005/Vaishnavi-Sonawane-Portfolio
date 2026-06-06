import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth, signOut, db } from '../firebase';
import { collection, getDocs, orderBy, query, addDoc, updateDoc, deleteDoc, doc, getDoc, setDoc, writeBatch } from 'firebase/firestore';
import { LogOut, Mail, DatabaseZap, Code as CodeIcon, FolderGit2, Plus, Edit2, Trash2, User, Award, Briefcase, GraduationCap } from 'lucide-react';
import Button from '../components/Button';
import { toast } from 'react-toastify';
import { defaultProjects, defaultSkills, defaultAbout, defaultInternships, defaultTrainings } from '../data/defaultContent';

const MAX_CERT_IMAGE_SIZE = 2 * 1024 * 1024;
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const CLOUDINARY_FOLDER = import.meta.env.VITE_CLOUDINARY_FOLDER || 'portfolio-certificates';
const CLOUDINARY_ENABLED = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET);

const parseCommaList = (value) => value.split(',').map(item => item.trim()).filter(Boolean);
const parseLineList = (value) => value.split('\n').map(item => item.trim()).filter(Boolean);
const sortByOrder = (items) => [...items].sort((a, b) => (a.order || 0) - (b.order || 0));

const uploadToCloudinary = (file, onProgress) => new Promise((resolve, reject) => {
  if (!CLOUDINARY_ENABLED) {
    reject(new Error('Cloudinary is not configured.'));
    return;
  }

  const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
  const xhr = new XMLHttpRequest();
  xhr.open('POST', url);

  xhr.upload.onprogress = (event) => {
    if (!event.lengthComputable) return;
    const progress = (event.loaded / event.total) * 100;
    onProgress(Math.round(progress));
  };

  xhr.onload = () => {
    if (xhr.status < 200 || xhr.status >= 300) {
      let message = 'Cloudinary upload failed.';
      try {
        const parsed = JSON.parse(xhr.responseText);
        if (parsed?.error?.message) message = `Cloudinary upload failed: ${parsed.error.message}`;
      } catch (error) {
        // ignore parsing errors
      }
      reject(new Error(message));
      return;
    }
    try {
      resolve(JSON.parse(xhr.responseText));
    } catch (error) {
      reject(new Error('Invalid response from Cloudinary.'));
    }
  };
  xhr.onerror = () => reject(new Error('Cloudinary upload failed. Please check your network or upload preset.'));

  const data = new FormData();
  data.append('file', file);
  data.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  data.append('folder', CLOUDINARY_FOLDER);
  xhr.send(data);
});

const deleteCloudinaryAsset = async (deleteToken) => {
  if (!deleteToken || !CLOUDINARY_CLOUD_NAME) return;
  const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/delete_by_token`;
  const data = new FormData();
  data.append('token', deleteToken);
  await fetch(url, { method: 'POST', body: data });
};

const AdminDashboard = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('messages');
  
  const [messages, setMessages] = useState([]);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [internships, setInternships] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [aboutForm, setAboutForm] = useState(defaultAbout);
  
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [editing, setEditing] = useState({ type: null, id: null });
  const [formData, setFormData] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [certificateSaving, setCertificateSaving] = useState(false);
  const [certificateProgress, setCertificateProgress] = useState(0);

  const loadDashboardData = async () => {
    try {
      const [msgSnapshot, projSnapshot, skillsSnapshot, internshipsSnapshot, trainingsSnapshot, certSnapshot, aboutSnapshot] = await Promise.all([
        getDocs(query(collection(db, "messages"), orderBy("createdAt", "desc"))),
        getDocs(query(collection(db, "projects"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "skills"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "internships"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "trainings"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "certificates"), orderBy("order", "asc"))),
        getDoc(doc(db, "about", "main"))
      ]);

      setMessages(msgSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      setProjects(projSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      setSkills(skillsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      setInternships(internshipsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      setTrainings(trainingsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      setCertificates(certSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));

      if (aboutSnapshot.exists()) {
        setAboutForm({ ...defaultAbout, ...aboutSnapshot.data() });
      } else {
        setAboutForm(defaultAbout);
      }
    } catch (error) {
      console.log("Firebase not fully configured or missing permissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Optional strict protection:
    // if (!currentUser) navigate('/admin');
    loadDashboardData();
  }, [currentUser, navigate]);

  useEffect(() => {
    if (!selectedFile) {
      setFilePreview('');
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setFilePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const resetEditing = () => {
    setEditing({ type: null, id: null });
    setFormData({});
    setSelectedFile(null);
  };

  const startEdit = (type, item = {}) => {
    setEditing({ type, id: item.id || 'new' });
    setSelectedFile(null);

    if (type === 'project') {
      setFormData({
        title: item.title || '',
        subtitle: item.subtitle || '',
        description: item.description || '',
        tech: item.tech ? item.tech.join(', ') : '',
        liveLink: item.liveLink || '',
        githubLink: item.githubLink || '',
        order: item.order || 0
      });
      return;
    }

    if (type === 'skill') {
      setFormData({
        title: item.title || '',
        iconString: item.iconString || 'code',
        skills: item.skills ? item.skills.join(', ') : '',
        order: item.order || 0
      });
      return;
    }

    if (type === 'internship' || type === 'training') {
      setFormData({
        title: item.title || '',
        organization: item.organization || item.company || '',
        date: item.date || '',
        points: item.points ? item.points.join('\n') : '',
        order: item.order || 0
      });
      return;
    }

    if (type === 'certificate') {
      setFormData({
        title: item.title || '',
        issuer: item.issuer || '',
        date: item.date || '',
        order: item.order || 0,
        imageUrl: item.imageUrl || '',
        imageProvider: item.imageProvider || '',
        imagePublicId: item.imagePublicId || '',
        imageDeleteToken: item.imageDeleteToken || ''
      });
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to log out');
    }
  };

  const handleSeedDatabase = async () => {
    if (!window.confirm("This will replace existing projects, skills, internships, and trainings with defaults. Continue?")) return;
    setSeeding(true);
    try {
      const replaceCollection = async (collectionName, items) => {
        const snapshot = await getDocs(collection(db, collectionName));
        const batch = writeBatch(db);
        snapshot.docs.forEach(docSnap => batch.delete(docSnap.ref));
        items.forEach((item) => {
          const { id, ...payload } = item;
          batch.set(doc(collection(db, collectionName)), payload);
        });
        await batch.commit();
      };

      await replaceCollection("projects", defaultProjects);
      await replaceCollection("skills", defaultSkills);
      await replaceCollection("internships", defaultInternships);
      await replaceCollection("trainings", defaultTrainings);
      await setDoc(doc(db, "about", "main"), defaultAbout);
      await loadDashboardData();
      toast.success('Default data restored.');
    } catch (error) {
      toast.error('Failed to seed database. Is Firebase configured correctly?');
    } finally {
      setSeeding(false);
    }
  };

  const saveAbout = async () => {
    try {
      const payload = {
        ...aboutForm,
        highlights: aboutForm.highlights?.map(item => ({
          icon: item.icon || 'shield',
          label: item.label || ''
        })) || []
      };
      await setDoc(doc(db, "about", "main"), payload);
      setAboutForm(payload);
      toast.success('About section saved!');
    } catch (error) {
      toast.error('Failed to save About section.');
    }
  };

  const updateAboutHighlight = (index, field, value) => {
    const next = (aboutForm.highlights || []).map((item, idx) => (
      idx === index ? { ...item, [field]: value } : item
    ));
    setAboutForm({ ...aboutForm, highlights: next });
  };

  const saveProject = async () => {
    try {
      const payload = {
        title: formData.title || '',
        subtitle: formData.subtitle || '',
        description: formData.description || '',
        tech: parseCommaList(formData.tech || ''),
        liveLink: formData.liveLink || '',
        githubLink: formData.githubLink || '',
        order: Number(formData.order) || 0
      };

      if (editing.id === 'new') {
        const refDoc = await addDoc(collection(db, "projects"), payload);
        setProjects(sortByOrder([...projects, { id: refDoc.id, ...payload }]));
      } else {
        await updateDoc(doc(db, "projects", editing.id), payload);
        setProjects(sortByOrder(projects.map(p => p.id === editing.id ? { ...p, ...payload } : p)));
      }
      toast.success('Project saved!');
      resetEditing();
    } catch (e) {
      toast.error('Failed to save project.');
    }
  };

  const deleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await deleteDoc(doc(db, "projects", id));
      setProjects(projects.filter(p => p.id !== id));
      toast.success('Project deleted');
    } catch (e) {
      toast.error('Error deleting project');
    }
  };

  const saveSkill = async () => {
    try {
      const payload = {
        title: formData.title || '',
        iconString: formData.iconString || 'code',
        skills: parseCommaList(formData.skills || ''),
        order: Number(formData.order) || 0
      };
      if (editing.id === 'new') {
        const refDoc = await addDoc(collection(db, "skills"), payload);
        setSkills(sortByOrder([...skills, { id: refDoc.id, ...payload }]));
      } else {
        await updateDoc(doc(db, "skills", editing.id), payload);
        setSkills(sortByOrder(skills.map(s => s.id === editing.id ? { ...s, ...payload } : s)));
      }
      toast.success('Skill category saved!');
      resetEditing();
    } catch (e) {
      toast.error('Failed to save skill.');
    }
  };

  const deleteSkill = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await deleteDoc(doc(db, "skills", id));
      setSkills(skills.filter(s => s.id !== id));
      toast.success('Skill deleted');
    } catch (e) {
      toast.error('Error deleting skill');
    }
  };

  const saveExperience = async (type) => {
    const collectionName = type === 'internship' ? 'internships' : 'trainings';
    const setItems = type === 'internship' ? setInternships : setTrainings;
    const items = type === 'internship' ? internships : trainings;

    if (!formData.title || !formData.organization) {
      toast.error('Title and organization are required.');
      return;
    }

    const payload = {
      title: formData.title,
      organization: formData.organization,
      date: formData.date || '',
      points: parseLineList(formData.points || ''),
      order: Number(formData.order) || 0
    };

    try {
      if (editing.id === 'new') {
        const refDoc = await addDoc(collection(db, collectionName), payload);
        setItems(sortByOrder([...items, { id: refDoc.id, ...payload }]));
      } else {
        await updateDoc(doc(db, collectionName, editing.id), payload);
        setItems(sortByOrder(items.map(item => item.id === editing.id ? { ...item, ...payload } : item)));
      }
      toast.success(type === 'internship' ? 'Internship saved!' : 'Training saved!');
      resetEditing();
    } catch (error) {
      toast.error('Failed to save entry.');
    }
  };

  const deleteExperience = async (type, id) => {
    if (!window.confirm("Delete this entry?")) return;
    const collectionName = type === 'internship' ? 'internships' : 'trainings';
    const items = type === 'internship' ? internships : trainings;
    const setItems = type === 'internship' ? setInternships : setTrainings;
    try {
      await deleteDoc(doc(db, collectionName, id));
      setItems(items.filter(item => item.id !== id));
      toast.success(type === 'internship' ? 'Internship deleted' : 'Training deleted');
    } catch (error) {
      toast.error('Error deleting entry');
    }
  };

  const saveCertificate = async () => {
    if (certificateSaving) return;
    if (!formData.title) {
      toast.error('Certificate title is required.');
      return;
    }

    if (editing.id === 'new' && !selectedFile) {
      toast.error('Please select a certificate image.');
      return;
    }

    if (selectedFile && selectedFile.size > MAX_CERT_IMAGE_SIZE) {
      toast.error('Please upload an image under 2 MB to stay within the free tier.');
      return;
    }

    if (selectedFile && !['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(selectedFile.type)) {
      toast.error('Only PNG, JPG, or WEBP images are supported.');
      return;
    }

    if (selectedFile && !CLOUDINARY_ENABLED) {
      toast.error('Cloudinary is not configured. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.');
      return;
    }

    let imageUrl = formData.imageUrl || '';
    let imageProvider = formData.imageProvider || '';
    let imagePublicId = formData.imagePublicId || '';
    let imageDeleteToken = formData.imageDeleteToken || '';

    try {
      setCertificateSaving(true);
      setCertificateProgress(0);
      if (selectedFile) {
        const uploadResult = await uploadToCloudinary(selectedFile, setCertificateProgress);
        imageUrl = uploadResult.secure_url || uploadResult.url || '';
        imageProvider = 'cloudinary';
        imagePublicId = uploadResult.public_id || '';
        imageDeleteToken = uploadResult.delete_token || '';

        if (!imageUrl) {
          throw new Error('Cloudinary did not return an image URL.');
        }

        if (formData.imageProvider === 'cloudinary' && formData.imageDeleteToken) {
          try {
            await deleteCloudinaryAsset(formData.imageDeleteToken);
          } catch (error) {
            toast.error('Old certificate image could not be removed.');
          }
        }
      }

      if (!imageUrl) {
        toast.error('Certificate image could not be uploaded.');
        return;
      }

      const payload = {
        title: formData.title,
        issuer: formData.issuer || '',
        date: formData.date || '',
        order: Number(formData.order) || 0,
        imageUrl,
        imageProvider,
        imagePublicId,
        imageDeleteToken
      };

      if (editing.id === 'new') {
        const refDoc = await addDoc(collection(db, "certificates"), payload);
        setCertificates(sortByOrder([...certificates, { id: refDoc.id, ...payload }]));
      } else {
        await updateDoc(doc(db, "certificates", editing.id), payload);
        setCertificates(sortByOrder(certificates.map(cert => cert.id === editing.id ? { ...cert, ...payload } : cert)));
      }
      toast.success('Certificate saved!');
      resetEditing();
    } catch (error) {
      const errorMessage = error?.message || 'Failed to save certificate.';
      toast.error(errorMessage);
    }
    finally {
      setCertificateSaving(false);
      setCertificateProgress(0);
    }
  };

  const deleteCertificate = async (certificate) => {
    if (!window.confirm("Delete this certificate?")) return;
    try {
      await deleteDoc(doc(db, "certificates", certificate.id));
      setCertificates(certificates.filter(cert => cert.id !== certificate.id));

      if (certificate.imageProvider === 'cloudinary' && certificate.imageDeleteToken) {
        try {
          await deleteCloudinaryAsset(certificate.imageDeleteToken);
        } catch (error) {
          toast.error('Certificate removed, but image cleanup failed.');
        }
      }
      toast.success('Certificate deleted');
    } catch (error) {
      toast.error('Error deleting certificate');
    }
  };

  return (
    <div className="min-h-screen pt-20 sm:pt-24 pb-8 sm:pb-12 px-3 sm:px-4 max-w-7xl mx-auto relative z-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8 glass-panel p-4 sm:p-6 rounded-2xl">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">CMS Admin Dashboard</h1>
          <p className="text-primary-400 text-xs sm:text-sm">Manage your portfolio content securely here.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button variant="outline" onClick={() => navigate('/')} className="text-xs sm:text-sm py-1.5 sm:py-2 flex-1 sm:flex-none">View Live Site</Button>
          <Button onClick={handleLogout} className="text-xs sm:text-sm py-1.5 sm:py-2 flex-1 sm:flex-none justify-center"><LogOut size={16} /> Logout</Button>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4 sm:gap-8">
        {/* Sidebar Navigation */}
        <div className="md:col-span-1 space-y-4">
          <div className="glass-panel p-2 sm:p-4 rounded-2xl flex flex-row md:flex-col gap-2 overflow-x-auto snap-x no-scrollbar">
            <button 
              onClick={() => setActiveTab('messages')}
              className={`flex-shrink-0 snap-center flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'messages' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <Mail size={18} /> <span className="text-sm sm:text-base">Messages</span>
            </button>
            <button 
              onClick={() => setActiveTab('about')}
              className={`flex-shrink-0 snap-center flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'about' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <User size={18} /> <span className="text-sm sm:text-base">About Me</span>
            </button>
            <button 
              onClick={() => setActiveTab('projects')}
              className={`flex-shrink-0 snap-center flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'projects' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <FolderGit2 size={18} /> <span className="text-sm sm:text-base">Projects</span>
            </button>
            <button 
              onClick={() => setActiveTab('skills')}
              className={`flex-shrink-0 snap-center flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'skills' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <CodeIcon size={18} /> <span className="text-sm sm:text-base">Skills</span>
            </button>
            <button 
              onClick={() => setActiveTab('internships')}
              className={`flex-shrink-0 snap-center flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'internships' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <Briefcase size={18} /> <span className="text-sm sm:text-base">Internships</span>
            </button>
            <button 
              onClick={() => setActiveTab('trainings')}
              className={`flex-shrink-0 snap-center flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'trainings' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <GraduationCap size={18} /> <span className="text-sm sm:text-base">Training</span>
            </button>
            <button 
              onClick={() => setActiveTab('certificates')}
              className={`flex-shrink-0 snap-center flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'certificates' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <Award size={18} /> <span className="text-sm sm:text-base">Certificates</span>
            </button>
          </div>

          <div className="glass-panel p-4 rounded-2xl">
            <button 
              onClick={handleSeedDatabase}
              disabled={seeding} 
              className="flex items-center justify-center gap-2 text-primary-400 hover:text-primary-300 transition-colors w-full p-2 bg-primary-500/10 rounded-lg border border-primary-500/20"
            >
              <DatabaseZap size={18} /> {seeding ? 'Seeding...' : 'Seed Initial Data'}
            </button>
            <p className="text-xs text-gray-500 mt-2 text-center">Populate database with default resume data.</p>
          </div>
        </div>

        {/* Content Area */}
        <div className="md:col-span-3">
          <div className="glass-panel p-4 sm:p-6 rounded-2xl min-h-[400px] sm:min-h-[500px]">
            {loading ? <p className="text-gray-400 text-center py-8">Loading data...</p> : (
              <>
                {/* MESSAGES TAB */}
                {activeTab === 'messages' && (
                  <div>
                    <h2 className="text-lg sm:text-xl font-semibold text-white mb-4 sm:mb-6 border-b border-white/10 pb-3 sm:pb-4">Received Messages</h2>
                    {messages.length === 0 ? (
                      <p className="text-gray-400">No messages yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {messages.map(msg => (
                          <div key={msg.id} className="bg-dark-900/50 p-3 sm:p-4 rounded-xl border border-white/5">
                            <div className="flex flex-col sm:flex-row justify-between items-start mb-2 gap-2">
                              <div><h4 className="text-sm sm:text-base text-white font-medium">{msg.name}</h4><p className="text-primary-400 text-xs sm:text-sm">{msg.email}</p></div>
                              <span className="text-[10px] sm:text-xs text-gray-500">{msg.createdAt?.toDate().toLocaleDateString() || 'Recently'}</span>
                            </div>
                            <p className="text-gray-300 text-xs sm:text-sm mt-3 sm:mt-4 p-3 sm:p-4 bg-black/20 rounded-lg">{msg.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ABOUT TAB */}
                {activeTab === 'about' && (
                  <div>
                    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                      <h2 className="text-xl font-semibold text-white">About Me</h2>
                      <Button onClick={saveAbout} className="py-2 text-sm">Save About</Button>
                    </div>

                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <input type="text" placeholder="Heading" value={aboutForm.heading || ''} onChange={e => setAboutForm({ ...aboutForm, heading: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="Highlight Word" value={aboutForm.highlight || ''} onChange={e => setAboutForm({ ...aboutForm, highlight: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                      </div>
                      <textarea placeholder="Paragraph 1" rows="3" value={aboutForm.paragraphOne || ''} onChange={e => setAboutForm({ ...aboutForm, paragraphOne: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                      <textarea placeholder="Paragraph 2" rows="3" value={aboutForm.paragraphTwo || ''} onChange={e => setAboutForm({ ...aboutForm, paragraphTwo: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />

                      <div className="grid md:grid-cols-3 gap-4">
                        {(aboutForm.highlights || []).map((item, index) => (
                          <div key={`highlight-${index}`} className="bg-dark-900/50 p-4 rounded-xl border border-white/5 space-y-2">
                            <input type="text" placeholder="Highlight label" value={item.label || ''} onChange={e => updateAboutHighlight(index, 'label', e.target.value)} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                            <select value={item.icon || 'shield'} onChange={e => updateAboutHighlight(index, 'icon', e.target.value)} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500">
                              <option value="shield">Shield</option>
                              <option value="network">Network</option>
                              <option value="database">Database</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* PROJECTS TAB */}
                {activeTab === 'projects' && (
                  <div>
                    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                      <h2 className="text-xl font-semibold text-white">Manage Projects</h2>
                      <Button onClick={() => startEdit('project', {})} className="py-2 text-sm"><Plus size={16}/> Add New</Button>
                    </div>
                    
                    {editing.type === 'project' ? (
                      <div className="bg-dark-900/50 p-6 rounded-xl border border-primary-500/30 space-y-4 mb-6">
                        <h3 className="text-lg text-white mb-2">{editing.id === 'new' ? 'Add Project' : 'Edit Project'}</h3>
                        <input type="text" placeholder="Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="Subtitle" value={formData.subtitle} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <textarea placeholder="Description" rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="Tech stack (comma separated)" value={formData.tech} onChange={e => setFormData({ ...formData, tech: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="Live URL" value={formData.liveLink} onChange={e => setFormData({ ...formData, liveLink: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="GitHub URL" value={formData.githubLink} onChange={e => setFormData({ ...formData, githubLink: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="number" placeholder="Display Order (e.g. 1)" value={formData.order} onChange={e => setFormData({ ...formData, order: Number(e.target.value) })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <div className="flex justify-end gap-2 mt-4">
                          <button onClick={resetEditing} className="px-4 py-2 text-gray-400 hover:text-white bg-white/5 rounded-lg">Cancel</button>
                          <button onClick={saveProject} className="px-4 py-2 bg-primary-500 text-white rounded-lg">Save Project</button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {projects.map(p => (
                          <div key={p.id} className="flex justify-between items-center bg-dark-900/50 p-4 rounded-xl border border-white/5">
                            <div>
                              <h4 className="text-white font-medium">{p.title}</h4>
                              <p className="text-gray-400 text-sm mt-1">Order: {p.order} • {p.tech?.length || 0} technologies</p>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => startEdit('project', p)} className="p-2 bg-white/5 text-gray-400 hover:text-primary-400 rounded-lg"><Edit2 size={16}/></button>
                              <button onClick={() => deleteProject(p.id)} className="p-2 bg-white/5 text-gray-400 hover:text-red-400 rounded-lg"><Trash2 size={16}/></button>
                            </div>
                          </div>
                        ))}
                        {projects.length === 0 && <p className="text-gray-400">No projects found in database. Seed it or add new.</p>}
                      </div>
                    )}
                  </div>
                )}

                {/* SKILLS TAB */}
                {activeTab === 'skills' && (
                  <div>
                    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                      <h2 className="text-xl font-semibold text-white">Manage Skills</h2>
                      <Button onClick={() => startEdit('skill', {})} className="py-2 text-sm"><Plus size={16}/> Add Category</Button>
                    </div>
                    
                    {editing.type === 'skill' ? (
                      <div className="bg-dark-900/50 p-6 rounded-xl border border-primary-500/30 space-y-4 mb-6">
                        <h3 className="text-lg text-white mb-2">{editing.id === 'new' ? 'Add Skill Category' : 'Edit Skill Category'}</h3>
                        <input type="text" placeholder="Category Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <select value={formData.iconString} onChange={e => setFormData({ ...formData, iconString: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500">
                          <option value="code">Code (Programming)</option>
                          <option value="database">Database (Backend)</option>
                          <option value="cloud">Cloud (Tools)</option>
                          <option value="security">Security (CS)</option>
                        </select>
                        <textarea placeholder="Skills (comma separated)" rows="3" value={formData.skills} onChange={e => setFormData({ ...formData, skills: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="number" placeholder="Display Order" value={formData.order} onChange={e => setFormData({ ...formData, order: Number(e.target.value) })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <div className="flex justify-end gap-2 mt-4">
                          <button onClick={resetEditing} className="px-4 py-2 text-gray-400 hover:text-white bg-white/5 rounded-lg">Cancel</button>
                          <button onClick={saveSkill} className="px-4 py-2 bg-primary-500 text-white rounded-lg">Save Category</button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {skills.map(s => (
                          <div key={s.id} className="flex justify-between items-center bg-dark-900/50 p-4 rounded-xl border border-white/5">
                            <div>
                              <h4 className="text-white font-medium">{s.title}</h4>
                              <p className="text-gray-400 text-sm mt-1 max-w-md truncate">{s.skills?.join(', ')}</p>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => startEdit('skill', s)} className="p-2 bg-white/5 text-gray-400 hover:text-primary-400 rounded-lg"><Edit2 size={16}/></button>
                              <button onClick={() => deleteSkill(s.id)} className="p-2 bg-white/5 text-gray-400 hover:text-red-400 rounded-lg"><Trash2 size={16}/></button>
                            </div>
                          </div>
                        ))}
                        {skills.length === 0 && <p className="text-gray-400">No skills found in database. Seed it or add new.</p>}
                      </div>
                    )}
                  </div>
                )}

                {/* INTERNSHIPS TAB */}
                {activeTab === 'internships' && (
                  <div>
                    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                      <h2 className="text-xl font-semibold text-white">Manage Internships</h2>
                      <Button onClick={() => startEdit('internship', {})} className="py-2 text-sm"><Plus size={16}/> Add Internship</Button>
                    </div>
                    
                    {editing.type === 'internship' ? (
                      <div className="bg-dark-900/50 p-6 rounded-xl border border-primary-500/30 space-y-4 mb-6">
                        <h3 className="text-lg text-white mb-2">{editing.id === 'new' ? 'Add Internship' : 'Edit Internship'}</h3>
                        <input type="text" placeholder="Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="Organization" value={formData.organization} onChange={e => setFormData({ ...formData, organization: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="Date Range" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <textarea placeholder="Bullet points (one per line)" rows="4" value={formData.points} onChange={e => setFormData({ ...formData, points: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="number" placeholder="Display Order" value={formData.order} onChange={e => setFormData({ ...formData, order: Number(e.target.value) })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <div className="flex justify-end gap-2 mt-4">
                          <button onClick={resetEditing} className="px-4 py-2 text-gray-400 hover:text-white bg-white/5 rounded-lg">Cancel</button>
                          <button onClick={() => saveExperience('internship')} className="px-4 py-2 bg-primary-500 text-white rounded-lg">Save Internship</button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {internships.map(item => (
                          <div key={item.id} className="flex justify-between items-center bg-dark-900/50 p-4 rounded-xl border border-white/5">
                            <div>
                              <h4 className="text-white font-medium">{item.title}</h4>
                              <p className="text-gray-400 text-sm mt-1">{item.organization}</p>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => startEdit('internship', item)} className="p-2 bg-white/5 text-gray-400 hover:text-primary-400 rounded-lg"><Edit2 size={16}/></button>
                              <button onClick={() => deleteExperience('internship', item.id)} className="p-2 bg-white/5 text-gray-400 hover:text-red-400 rounded-lg"><Trash2 size={16}/></button>
                            </div>
                          </div>
                        ))}
                        {internships.length === 0 && <p className="text-gray-400">No internships found. Seed it or add new.</p>}
                      </div>
                    )}
                  </div>
                )}

                {/* TRAININGS TAB */}
                {activeTab === 'trainings' && (
                  <div>
                    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                      <h2 className="text-xl font-semibold text-white">Manage Training</h2>
                      <Button onClick={() => startEdit('training', {})} className="py-2 text-sm"><Plus size={16}/> Add Training</Button>
                    </div>
                    
                    {editing.type === 'training' ? (
                      <div className="bg-dark-900/50 p-6 rounded-xl border border-primary-500/30 space-y-4 mb-6">
                        <h3 className="text-lg text-white mb-2">{editing.id === 'new' ? 'Add Training' : 'Edit Training'}</h3>
                        <input type="text" placeholder="Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="Organization" value={formData.organization} onChange={e => setFormData({ ...formData, organization: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="text" placeholder="Date Range" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <textarea placeholder="Bullet points (one per line)" rows="4" value={formData.points} onChange={e => setFormData({ ...formData, points: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <input type="number" placeholder="Display Order" value={formData.order} onChange={e => setFormData({ ...formData, order: Number(e.target.value) })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        <div className="flex justify-end gap-2 mt-4">
                          <button onClick={resetEditing} className="px-4 py-2 text-gray-400 hover:text-white bg-white/5 rounded-lg">Cancel</button>
                          <button onClick={() => saveExperience('training')} className="px-4 py-2 bg-primary-500 text-white rounded-lg">Save Training</button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {trainings.map(item => (
                          <div key={item.id} className="flex justify-between items-center bg-dark-900/50 p-4 rounded-xl border border-white/5">
                            <div>
                              <h4 className="text-white font-medium">{item.title}</h4>
                              <p className="text-gray-400 text-sm mt-1">{item.organization}</p>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => startEdit('training', item)} className="p-2 bg-white/5 text-gray-400 hover:text-primary-400 rounded-lg"><Edit2 size={16}/></button>
                              <button onClick={() => deleteExperience('training', item.id)} className="p-2 bg-white/5 text-gray-400 hover:text-red-400 rounded-lg"><Trash2 size={16}/></button>
                            </div>
                          </div>
                        ))}
                        {trainings.length === 0 && <p className="text-gray-400">No training entries found. Seed it or add new.</p>}
                      </div>
                    )}
                  </div>
                )}

                {/* CERTIFICATES TAB */}
                {activeTab === 'certificates' && (
                  <div>
                    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                      <h2 className="text-xl font-semibold text-white">Manage Certificates</h2>
                      <Button onClick={() => startEdit('certificate', {})} className="py-2 text-sm"><Plus size={16}/> Add Certificate</Button>
                    </div>

                    {editing.type === 'certificate' ? (
                      <div className="bg-dark-900/50 p-6 rounded-xl border border-primary-500/30 space-y-4 mb-6">
                        <h3 className="text-lg text-white mb-2">{editing.id === 'new' ? 'Add Certificate' : 'Edit Certificate'}</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                          <input type="text" placeholder="Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                          <input type="text" placeholder="Issuer" value={formData.issuer} onChange={e => setFormData({ ...formData, issuer: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <input type="text" placeholder="Date (e.g. May 2026)" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                          <input type="number" placeholder="Display Order" value={formData.order} onChange={e => setFormData({ ...formData, order: Number(e.target.value) })} className="w-full bg-dark-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary-500" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs text-gray-500 uppercase tracking-widest">Certificate Image (PNG/JPG/WEBP)</label>
                          <input type="file" accept="image/*" onChange={e => setSelectedFile(e.target.files?.[0] || null)} className="w-full text-gray-300 text-sm" />
                          <p className="text-xs text-gray-500">Uploads are stored in Cloudinary (free tier). Keep images under 2 MB.</p>
                          <p className="text-xs text-gray-500">Note: Deleting here won’t remove the file from Cloudinary unless signed delete is enabled.</p>
                          {!CLOUDINARY_ENABLED && (
                            <p className="text-xs text-red-400">Cloudinary is not configured. Add the Cloudinary env values to enable uploads.</p>
                          )}
                          {(filePreview || formData.imageUrl) && (
                            <img src={filePreview || formData.imageUrl} alt="Certificate preview" className="w-full h-40 object-cover rounded-lg border border-white/10" />
                          )}
                          {certificateSaving && (
                            <div className="w-full bg-dark-800/60 rounded-full h-2 overflow-hidden border border-white/5">
                              <div className="h-full bg-primary-500 transition-all" style={{ width: `${certificateProgress}%` }}></div>
                            </div>
                          )}
                          {certificateSaving && (
                            <p className="text-xs text-primary-400">Uploading... {certificateProgress}%</p>
                          )}
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                          <button onClick={resetEditing} className="px-4 py-2 text-gray-400 hover:text-white bg-white/5 rounded-lg">Cancel</button>
                          <button onClick={saveCertificate} disabled={certificateSaving} className="px-4 py-2 bg-primary-500 text-white rounded-lg disabled:opacity-60 disabled:cursor-not-allowed">
                            {certificateSaving ? 'Saving...' : 'Save Certificate'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid md:grid-cols-2 gap-4">
                        {certificates.map(cert => (
                          <div key={cert.id} className="bg-dark-900/50 rounded-xl border border-white/5 overflow-hidden">
                            <div className="h-36 bg-dark-800 border-b border-white/10">
                              {cert.imageUrl ? (
                                <img src={cert.imageUrl} alt={cert.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-500">
                                  <Award size={22} />
                                </div>
                              )}
                            </div>
                            <div className="p-4 flex items-center justify-between gap-4">
                              <div>
                                <h4 className="text-white font-medium">{cert.title}</h4>
                                <p className="text-gray-400 text-sm mt-1">{cert.issuer}</p>
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => startEdit('certificate', cert)} className="p-2 bg-white/5 text-gray-400 hover:text-primary-400 rounded-lg"><Edit2 size={16}/></button>
                                <button onClick={() => deleteCertificate(cert)} className="p-2 bg-white/5 text-gray-400 hover:text-red-400 rounded-lg"><Trash2 size={16}/></button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {certificates.length === 0 && <p className="text-gray-400">No certificates found. Add your first certificate to display it on the site.</p>}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
