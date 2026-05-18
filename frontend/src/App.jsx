import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  // Authentication Platform States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState('login'); 
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [currentUserId, setCurrentUserId] = useState('');

  // Global Workspace Platform States
  const [notes, setNotes] = useState([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTags, setNoteTags] = useState('');
  const [activeNote, setActiveNote] = useState(null);
  
  // Search & Filters Tracking States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  
  // Productivity Analytics Dashboard Memory States
  const [analytics, setAnalytics] = useState({ totalNotes: 0, totalAiUsage: 0, tagMetrics: [] });

  // System Interactivity Loader Buffers
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Sync System Data Nodes
  const fetchWorkspaceData = async () => {
    if (!isAuthenticated) return;
    try {
      const response = await axios.get(`http://localhost:5000/notes?search=${searchQuery}&tag=${selectedTag}`);
      setNotes(response.data);
      
      const metricsResponse = await axios.get('http://localhost:5000/analytics/dashboard');
      setAnalytics(metricsResponse.data);
    } catch (err) {
      console.error("Framework Synchronization Interrupted:", err);
    }
  };

  useEffect(() => {
    fetchWorkspaceData();
  }, [searchQuery, selectedTag, isAuthenticated]);

  // TASK 1: AUTHENTICATION
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (authMode === 'signup') {
        const res = await axios.post('http://localhost:5000/auth/signup', {
          name: authName, email: authEmail, password: authPassword
        });
        alert("Account Provisioned!");
        setCurrentUserId(res.data.userId);
        setAuthMode('login');
      } else {
        const res = await axios.post('http://localhost:5000/auth/login', {
          email: authEmail, password: authPassword
        });
        setCurrentUserId(res.data.userId || "USR_EXEC_001");
        setIsAuthenticated(true);
      }
    } catch (err) {
      alert("Authentication Handshake Rejected.");
    }
  };

  // TASK 2: COMMIT NOTES
  const handleSaveNote = async () => {
    if (!noteTitle.trim() || !noteContent.trim()) return;
    setLoading(true);
    try {
      const tagArray = noteTags.split(',').map(t => t.trim()).filter(t => t);
      const response = await axios.post('http://localhost:5000/notes', {
        userId: currentUserId,
        title: noteTitle,
        content: noteContent,
        tags: tagArray.length ? tagArray : ["General"]
      });
      setActiveNote(response.data.note);
      setNoteTitle(''); setNoteContent(''); setNoteTags('');
      fetchWorkspaceData();
    } catch (error) {
      alert("Pipeline Sync Error.");
    } finally {
      setLoading(false);
    }
  };

  // TASK 3: AI ENGINE TRIGGER
  const handleAskAI = async () => {
    if (!activeNote) return;
    setAiLoading(true);
    try {
      const response = await axios.post(`http://localhost:5000/notes/${activeNote.note_id}/generate-summary`);
      setActiveNote(response.data.note);
      fetchWorkspaceData();
    } catch (error) {
      alert("AI Channel Breakdown.");
    } finally {
      setAiLoading(false);
    }
  };

  // TASK 5: PUBLIC SHARE
  const togglePublicSharing = async () => {
    if (!activeNote) return;
    try {
      const response = await axios.patch(`http://localhost:5000/notes/${activeNote.note_id}`, {
        is_public: !activeNote.is_public
      });
      setActiveNote(response.data.note);
      fetchWorkspaceData();
    } catch (error) {
      alert("State Mutation Aborted.");
    }
  };

  // AUTH VIEW
  if (!isAuthenticated) {
    return (
      <div style={styles.dashboardContainer}>
        <div style={styles.bgGlowLeft}></div>
        <div style={styles.bgGlowRight}></div>
        <div style={styles.authWrapper}>
          <div style={styles.inputCard}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <div style={styles.logoBadge}>SECURITY PORTAL</div>
              <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff', margin: '15px 0 0 0' }}>
                {authMode === 'login' ? "Authorize Session" : "Create Profile"}
              </h2>
            </div>
            <form onSubmit={handleAuthSubmit}>
              {authMode === 'signup' && (
                <div style={styles.inputGroup}>
                  <label style={styles.fieldLabel}>Full Legal Name</label>
                  <input type="text" placeholder="Name..." value={authName} onChange={(e) => setAuthName(e.target.value)} style={styles.textInput} required />
                </div>
              )}
              <div style={styles.inputGroup}>
                <label style={styles.fieldLabel}>Enterprise Email</label>
                <input type="email" placeholder="email@company.com" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} style={styles.textInput} required />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.fieldLabel}>Access Password</label>
                <input type="password" placeholder="••••••••" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} style={styles.textInput} required />
              </div>
              <button type="submit" style={styles.primaryBtn}>
                {authMode === 'login' ? "Verify Handshake" : "Execute Provisioning"}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: '25px', fontSize: '13px', color: '#9ca3af' }}>
              <span onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} style={{ color: '#818cf8', cursor: 'pointer', fontWeight: '700' }}>
                {authMode === 'login' ? "New deployment? Register Here" : "Authorized node? Login Here"}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // DASHBOARD VIEW
  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.bgGlowLeft}></div>
      <div style={styles.bgGlowRight}></div>

      <div style={styles.appWrapper}>
        <header style={styles.headerSection}>
          <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
            <div style={styles.logoBadge}>PRO ARCHITECTURE PLATFORM</div>
          </div>
          <h1 style={styles.mainHeading}>Collaborative AI Notes Workspace</h1>
          <p style={styles.subHeading}>Accelerated semantic analysis systems running context search engines, dynamic generative models, and analytics dashboards.</p>
          <div style={{ marginTop: '20px' }}><button onClick={() => setIsAuthenticated(false)} style={styles.shareToggleBtn}>🔒 Terminate Session</button></div>
        </header>

        {/* TASK 6: ANALYTICS DASHBOARD */}
        <section style={styles.analyticsRow}>
          <div style={styles.metricWidget}>
            <span style={styles.metricTitle}>SYSTEM DATA NODES</span>
            <span style={styles.metricValue}>{analytics.totalNotes} Records</span>
          </div>
          <div style={styles.metricWidget}>
            <span style={styles.metricTitle}>COGNITIVE PIPELINE RUNS</span>
            <span style={styles.metricValue}>{analytics.totalAiUsage} Executions</span>
          </div>
          <div style={styles.metricWidget}>
            <span style={styles.metricTitle}>IDENTIFIED DATA CLASSES</span>
            <span style={styles.metricValue}>{analytics.tagMetrics.length} Categories</span>
          </div>
        </section>

        {/* TASK 4: SEARCH & FILTER */}
        <div style={styles.filterConsoleBar}>
          <input 
            type="text" 
            placeholder="🔍 Search system keywords..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchConsoleField}
          />
          <div style={styles.tagStripButtonGroup}>
            <button onClick={() => setSelectedTag('')} style={{...styles.tagFilterTab, ...(selectedTag === '' ? styles.activeTagFilterTab : {})}}>Global View</button>
            {analytics.tagMetrics.map((tag, i) => (
              <button key={i} onClick={() => setSelectedTag(tag.name)} style={{...styles.tagFilterTab, ...(selectedTag === tag.name ? styles.activeTagFilterTab : {})}}>{tag.name}</button>
            ))}
          </div>
        </div>

        <main style={styles.workspaceGrid}>
          {/* Left Block */}
          <div style={styles.inputCard}>
            <h3 style={styles.sectionHeaderTitle}>INITIALIZE DATA NODE</h3>
            <div style={styles.inputGroup}><input type="text" placeholder="Workspace Header..." value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} style={styles.textInput} /></div>
            <div style={styles.inputGroup}><textarea placeholder="Synthesize structured system documentation telemetry blocks..." value={noteContent} onChange={(e) => setNoteContent(e.target.value)} rows="5" style={styles.textArea} /></div>
            <div style={styles.inputGroup}><input type="text" placeholder="Tags (e.g., tech, engineering)..." value={noteTags} onChange={(e) => setNoteTags(e.target.value)} style={styles.textInput} /></div>
            <button onClick={handleSaveNote} disabled={loading} style={styles.primaryBtn}>{loading ? "Syncing..." : "Commit Data Block"}</button>
            
            <div style={styles.noteDirectoryListFrame}>
              <h4 style={styles.listSectionSubheading}>LOCAL RECORD BLOCKS</h4>
              {notes.map((note, idx) => (
                <div key={idx} onClick={() => setActiveNote(note)} style={{...styles.directoryNoteListItem, ...(activeNote?.note_id === note.note_id ? styles.activeDirectoryItem : {})}}>
                  <div style={styles.itemTitleRow}><strong>{note.title}</strong></div>
                  <div style={styles.tagBadgeCluster}>{note.tags.map((t, k) => <span key={k} style={styles.microTagNode}>{t}</span>)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Block */}
          <div style={styles.outputColumn}>
            {activeNote ? (
              <div style={styles.dataNodeCard}>
                <div style={styles.cardHeaderBar}>
                  <div style={styles.activeStatusIndicator}><span style={styles.livePulse}></span><span style={styles.statusText}>Stream Active</span></div>
                  <button onClick={togglePublicSharing} style={{...styles.shareToggleBtn, ...(activeNote.is_public ? styles.shareActiveBtn : {})}}>
                    {activeNote.is_public ? "🌐 Public Authorized" : "🔒 Set Public Share Link"}
                  </button>
                </div>

                {activeNote.is_public && (
                  <div style={styles.publicShareLinkBanner}>
                    <span style={styles.publicUrlText}>LIVE VISIBILITY TARGET:</span>
                    <code style={styles.codeSnippetUrl}>http://localhost:5000/shared/{activeNote.note_id}</code>
                  </div>
                )}

                <h2 style={styles.computedTitle}>{activeNote.title}</h2>
                <div style={styles.dividerLine}></div>
                <p style={styles.computedContent}>{activeNote.content}</p>

                <button onClick={handleAskAI} disabled={aiLoading} style={styles.aiBtn}>
                  {aiLoading ? "Synthesizing Tokens..." : "Execute Core LLM Insight Engine"}
                </button>

                {activeNote.ai_summary && (
                  <div style={styles.aiInsightBlock}>
                    <div style={styles.aiBadgeHeader}>⚡ INTEGRATED COGNITIVE LLM INSIGHT CORE</div>
                    <div style={styles.insightSection}>
                      <h4 style={styles.insightSubLabel}>Abstract Logic Summary</h4>
                      <p style={styles.insightText}>{activeNote.ai_summary}</p>
                    </div>
                    <div style={styles.insightSection}>
                      <h4 style={styles.insightSubLabel}>Automation Action Checklist</h4>
                      <ul style={styles.actionList}>
                        {activeNote.ai_action_items.map((item, index) => (
                          <li key={index} style={styles.actionItem}><span style={styles.checkMarker}>✓</span><span>{item}</span></li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={styles.emptyStateContainer}>
                <div style={styles.emptyIcon}>📁</div>
                <h3 style={styles.emptyTitle}>Operational View Offline</h3>
                <p style={styles.emptyDesc}>Initialize or select an available local record matrix block to fetch running metrics data outputs.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

// PREMIUM REFINED STYLESHEET (FIXED SPACING)
const styles = {
  dashboardContainer: { padding: '60px 20px', fontFamily: '"Inter", sans-serif', backgroundColor: '#070a13', color: '#f3f4f6', minHeight: '100vh', position: 'relative' },
  bgGlowLeft: { position: 'absolute', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(79, 70, 229, 0.12) 0%, rgba(0,0,0,0) 70%)', top: '-150px', left: '-150px', zIndex: 1, pointerEvents: 'none' },
  bgGlowRight: { position: 'absolute', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, rgba(0,0,0,0) 70%)', bottom: '-100px', right: '-100px', zIndex: 1, pointerEvents: 'none' },
  appWrapper: { maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 2 },
  authWrapper: { maxWidth: '450px', margin: '100px auto' },
  headerSection: { textAlign: 'center', marginBottom: '60px', paddingBottom: '40px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  logoBadge: { display: 'inline-block', padding: '6px 16px', borderRadius: '30px', backgroundColor: 'rgba(79, 70, 229, 0.15)', border: '1px solid rgba(79, 70, 229, 0.3)', color: '#a5b4fc', fontSize: '11px', fontWeight: '800', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '25px' },
  mainHeading: { fontSize: '42px', fontWeight: '900', margin: '0 0 20px 0', background: 'linear-gradient(135deg, #ffffff 40%, #c7d2fe 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-1.5px', lineHeight: '1.1' },
  subHeading: { fontSize: '17px', color: '#9ca3af', maxWidth: '750px', margin: '0 auto', lineHeight: '1.8' },
  analyticsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '25px', marginBottom: '40px' },
  metricWidget: { backgroundColor: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: '16px', padding: '25px', textAlign: 'center' },
  metricTitle: { display: 'block', fontSize: '12px', color: '#9ca3af', fontWeight: '700', letterSpacing: '1px', marginBottom: '10px' },
  metricValue: { fontSize: '26px', fontWeight: '800', color: '#ffffff' },
  filterConsoleBar: { display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', backgroundColor: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '20px', marginBottom: '40px', alignItems: 'center' },
  searchConsoleField: { padding: '14px 18px', fontSize: '15px', backgroundColor: '#030712', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#ffffff', outline: 'none' },
  tagStripButtonGroup: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  tagFilterTab: { padding: '10px 18px', fontSize: '13px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#d1d5db', borderRadius: '10px', cursor: 'pointer', fontWeight: '600' },
  activeTagFilterTab: { backgroundColor: '#4f46e5', borderColor: '#6366f1', color: '#ffffff' },
  workspaceGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' },
  inputCard: { backgroundColor: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.09)', borderRadius: '20px', padding: '35px' },
  sectionHeaderTitle: { fontSize: '14px', color: '#a5b4fc', letterSpacing: '1px', marginBottom: '25px', fontWeight: '800' },
  inputGroup: { marginBottom: '22px' },
  textInput: { width: '100%', padding: '16px', backgroundColor: '#030712', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#ffffff', outline: 'none' },
  textArea: { width: '100%', padding: '16px', backgroundColor: '#030712', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#ffffff', outline: 'none', resize: 'vertical' },
  primaryBtn: { width: '100%', padding: '16px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontSize: '15px' },
  noteDirectoryListFrame: { marginTop: '35px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '25px' },
  listSectionSubheading: { fontSize: '12px', color: '#9ca3af', marginBottom: '18px', fontWeight: '700' },
  directoryNoteListItem: { padding: '16px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '12px', marginBottom: '12px', cursor: 'pointer', border: '1px solid transparent' },
  activeDirectoryItem: { borderColor: '#4f46e5', backgroundColor: 'rgba(79, 70, 229, 0.1)' },
  tagBadgeCluster: { display: 'flex', gap: '8px', marginTop: '10px' },
  microTagNode: { fontSize: '10px', padding: '3px 8px', backgroundColor: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', borderRadius: '5px', fontWeight: '800' },
  outputColumn: { minHeight: '500px' },
  dataNodeCard: { backgroundColor: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.09)', borderRadius: '20px', padding: '35px' },
  cardHeaderBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  activeStatusIndicator: { display: 'flex', alignItems: 'center', gap: '10px' },
  livePulse: { width: '10px', height: '10px', backgroundColor: '#10b981', borderRadius: '50%', boxShadow: '0 0 15px #10b981' },
  statusText: { fontSize: '13px', color: '#10b981', fontWeight: '800' },
  shareToggleBtn: { padding: '8px 16px', fontSize: '13px', backgroundColor: 'transparent', border: '1px solid #4b5563', color: '#d1d5db', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' },
  shareActiveBtn: { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: '#10b981', color: '#10b981' },
  publicShareLinkBanner: { padding: '15px', backgroundColor: 'rgba(3, 7, 18, 0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', marginBottom: '25px' },
  publicUrlText: { display: 'block', fontSize: '11px', color: '#9ca3af', fontWeight: '800', marginBottom: '6px' },
  codeSnippetUrl: { fontFamily: 'monospace', fontSize: '13px', color: '#38bdf8' },
  computedTitle: { fontSize: '30px', fontWeight: '800', margin: '0 0 18px 0', color: '#ffffff', letterSpacing: '-0.5px' },
  dividerLine: { height: '1px', backgroundColor: 'rgba(255,255,255,0.1)', marginBottom: '25px' },
  computedContent: { fontSize: '16px', lineHeight: '1.8', color: '#d1d5db', marginBottom: '35px' },
  aiBtn: { width: '100%', padding: '16px', backgroundColor: '#0891b2', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', marginBottom: '30px' },
  aiInsightBlock: { padding: '30px', backgroundColor: 'rgba(79, 70, 229, 0.05)', borderRadius: '18px', border: '1px solid rgba(79, 70, 229, 0.2)' },
  aiBadgeHeader: { fontSize: '12px', fontWeight: '900', color: '#c7d2fe', letterSpacing: '1.5px', marginBottom: '22px' },
  insightSection: { marginBottom: '22px' },
  insightSubLabel: { fontSize: '14px', fontWeight: '800', color: '#9ca3af', marginBottom: '8px' },
  insightText: { fontSize: '15px', color: '#e5e7eb', lineHeight: '1.6' },
  actionList: { listStyle: 'none', padding: 0, margin: 0 },
  actionItem: { display: 'flex', gap: '12px', fontSize: '15px', color: '#e5e7eb', marginBottom: '10px' },
  checkMarker: { color: '#818cf8', fontWeight: '900' },
  emptyStateContainer: { border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '20px', padding: '120px 40px', textAlign: 'center' },
  emptyIcon: { fontSize: '50px', marginBottom: '25px', opacity: 0.4 },
  emptyTitle: { fontSize: '20px', fontWeight: '700', color: '#9ca3af' },
  emptyDesc: { fontSize: '15px', color: '#6b7280', marginTop: '10px' }
};

export default App;