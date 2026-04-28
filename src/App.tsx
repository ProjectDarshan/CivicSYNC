import React, { useState, useEffect, useRef } from 'react';
import { Moon, Sun, CheckCircle2, ChevronRight, MessageSquare, Compass, ShieldAlert, Users, Search, Globe, Type, Plus, X, Activity, Vote, Calendar, LogOut, ExternalLink, Settings, Volume2, Sparkles, Navigation, Send, Palette } from 'lucide-react';
import { GoogleGenAI, Type as GenerativeType } from '@google/genai';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User, createUserWithEmailAndPassword, signInWithEmailAndPassword, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import Markdown from 'react-markdown';

const ai = new GoogleGenAI({ apiKey: 'AIzaSyCRkd_vmhWPKafgtlNEIUEyu7znFtdx9FU' });

const STATES_AND_UTS = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", 
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", 
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", 
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", 
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

// Election Roadmap & Guide Steps
const ELECTION_STEPS = [
  {
    id: "registration",
    title: { en: "Registration", hi: "पंजीकरण" },
    icon: <Users className="w-5 h-5" />,
    shortDesc: { en: "Get on the electoral roll.", hi: "मतदाता सूची में नाम जोड़ना।" },
    socialVideo: {
      image: "https://images.unsplash.com/photo-1632212975949-04caab4214f5?auto=format&fit=crop&w=800&q=80",
      title: "How to register to vote online in India 🇮🇳📱",
      platform: "ECI Guide",
      views: "1.2M",
      creator: "@Democracy"
    }
  },
  {
    id: "nominations",
    title: { en: "Nominations", hi: "नामांकन" },
    icon: <Calendar className="w-5 h-5" />,
    shortDesc: { en: "Candidates file papers.", hi: "उम्मीदवार पर्चा भरते हैं।" },
    socialVideo: {
      image: "https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=800&q=80",
      title: "What goes into a candidate's affidavit? 📝",
      platform: "CivicSense",
      views: "850K",
      creator: "@CivicSense"
    }
  },
  {
    id: "campaigning",
    title: { en: "Campaigning", hi: "प्रचार" },
    icon: <Activity className="w-5 h-5" />,
    shortDesc: { en: "Rallies and public outreach.", hi: "रैलियां और जनता से संपर्क।" },
    socialVideo: {
      image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
      title: "The Model Code of Conduct explained 🛑",
      platform: "News Explained",
      views: "2.1M",
      creator: "@Democracy101"
    }
  },
  {
    id: "polling",
    title: { en: "Polling", hi: "मतदान" },
    icon: <CheckCircle2 className="w-5 h-5" />,
    shortDesc: { en: "Cast your vote.", hi: "अपना वोट डालें।" },
    socialVideo: {
      image: "https://images.unsplash.com/photo-1560946255-08103c80a221?auto=format&fit=crop&w=800&q=80",
      title: "How an EVM actually works 🗳️",
      platform: "TechForGood",
      views: "3.4M",
      creator: "@TechForGood"
    }
  },
  {
    id: "results",
    title: { en: "Results", hi: "परिणाम" },
    icon: <Vote className="w-5 h-5" />,
    shortDesc: { en: "Votes are counted.", hi: "वोटों की गिनती होती है।" },
    socialVideo: {
      image: "https://images.unsplash.com/photo-1523292562811-8fa7962ba7c2?auto=format&fit=crop&w=800&q=80",
      title: "Inside a counting center 📊",
      platform: "Updates",
      views: "5.5M",
      creator: "@ElectionUpdates"
    }
  }
];

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light' | 'sepia' | 'ocean'>('dark');
  const [largeText, setLargeText] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.className = theme === 'dark' || theme === 'ocean' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        try {
          const docRef = doc(db, 'users', u.uid);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            setUserProfile(snap.data());
          } else {
            setUserProfile(null);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${u.uid}`);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoadingAuth(false);
    });
    return unsub;
  }, []);

  const logout = () => signOut(auth);

  if (loadingAuth) {
    return <div className="min-h-screen flex items-center justify-center text-orange-500"><Activity className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className={`min-h-screen theme-${theme} font-sans transition-colors duration-300 ${largeText ? 'text-lg' : 'text-base'}`}>
      {/* Header */}
      <header className={`flex items-center justify-between px-6 py-4 border-b theme-border theme-header backdrop-blur-md sticky top-0 z-50`}>
        <div className="flex items-center gap-3">
          <Logo />
          <h1 className={`text-xl font-bold tracking-tight bg-gradient-to-r from-orange-500 to-green-600 bg-clip-text text-transparent hidden sm:block`}>
            Civic Sync
          </h1>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <button aria-label="Settings" onClick={() => setSettingsOpen(true)} className="p-2 rounded-full transition-colors theme-hover theme-text-muted">
            <Settings className="w-5 h-5" />
          </button>
          
          {user && (
            <button aria-label="Logout" onClick={logout} className="p-2 rounded-full transition-colors theme-hover theme-text-muted">
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      {!user ? (
        <AuthScreen theme={theme} />
      ) : !userProfile ? (
        <Onboarding user={user} setProfile={setUserProfile} theme={theme} />
      ) : (
        <>
          <Dashboard user={user} profile={userProfile} theme={theme} />
          <ChatBot user={user} profile={userProfile} theme={theme} />
        </>
      )}

      {settingsOpen && (
        <SettingsModal 
          theme={theme} setTheme={setTheme} 
          largeText={largeText} setLargeText={setLargeText} 
          close={() => setSettingsOpen(false)} 
        />
      )}
    </div>
  );
}

// ------------------------------------------------------------
// SETTINGS MODAL
// ------------------------------------------------------------
function SettingsModal({ theme, setTheme, largeText, setLargeText, close }: any) {
  const isDark = theme === 'dark';
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md p-6 rounded-3xl border shadow-2xl theme-card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold tracking-tight">Settings</h2>
          <button onClick={close} aria-label="Close settings" className="p-2 rounded-full hover:bg-zinc-500/20 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-semibold text-sm">Theme</span>
              <span className="text-xs text-zinc-500">Choose your preferred look.</span>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl border theme-card">
              <button 
                onClick={() => setTheme('light')} 
                className={`p-2 rounded-lg transition-all ${theme === 'light' ? 'bg-white shadow text-black' : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'}`}
                title="Light"
              >
                <Sun className="w-4 h-4"/>
              </button>
              <button 
                onClick={() => setTheme('dark')} 
                className={`p-2 rounded-lg transition-all ${theme === 'dark' ? 'bg-zinc-800 shadow text-white' : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'}`}
                title="Dark"
              >
                <Moon className="w-4 h-4"/>
              </button>
              <button 
                onClick={() => setTheme('sepia')} 
                className={`p-2 rounded-lg transition-all ${theme === 'sepia' ? 'bg-[#e2d5bd] shadow text-[#5c4b37]' : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'}`}
                title="Sepia"
              >
                <Palette className="w-4 h-4"/>
              </button>
              <button 
                onClick={() => setTheme('ocean')} 
                className={`p-2 rounded-lg transition-all ${theme === 'ocean' ? 'bg-blue-900 shadow text-blue-100' : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'}`}
                title="Ocean"
              >
                <Globe className="w-4 h-4"/>
              </button>
            </div>
          </div>
          <hr className="border-t theme-border" />
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-semibold text-sm">Sightreadable Text</span>
              <span className="text-xs text-zinc-500">Increase readability & contrast.</span>
            </div>
            <button 
              onClick={() => setLargeText(!largeText)} 
              role="switch"
              aria-checked={largeText}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 ${largeText ? 'bg-orange-500' : 'bg-gray-400'}`}
            >
               <span className={`w-4 h-4 rounded-full bg-white transition-transform ${largeText ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// AUTH SCREEN
// ------------------------------------------------------------
function AuthScreen({ theme }: { theme: string }) {
  const isDark = theme === 'dark';
  const [method, setMethod] = useState<'google' | 'email' | 'phone'>('google');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const recaptchaContainer = useRef<HTMLDivElement>(null);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const loginGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e: any) {
      if (e.code !== 'auth/popup-closed-by-user') setError(e.message);
    }
  };

  const loginEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          await createUserWithEmailAndPassword(auth, email, password);
        } catch (createErr: any) {
           handleAuthError(createErr, 'Email/Password');
        }
      } else {
         handleAuthError(err, 'Email/Password');
      }
    }
    setLoading(false);
  };

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier && recaptchaContainer.current) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainer.current, {
        size: 'invisible'
      });
    }
  };

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setupRecaptcha();
    try {
      const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
      const confResult = await signInWithPhoneNumber(auth, formattedPhone, (window as any).recaptchaVerifier);
      setConfirmationResult(confResult);
      setOtpSent(true);
    } catch (err: any) {
      handleAuthError(err, 'Phone Authentication');
    }
    setLoading(false);
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (confirmationResult) {
        await confirmationResult.confirm(otp);
      }
    } catch (err: any) {
       setError("Invalid OTP. Please try again.");
    }
    setLoading(false);
  };

  const handleAuthError = (err: any, providerName: string) => {
    if (err.code === 'auth/operation-not-allowed') {
      setError(`⚠️ ${providerName} is not enabled in Firebase. If you are the developer, please enable it in the Firebase Console under Build > Authentication > Sign-in method.`);
    } else {
      setError(err.message || 'Authentication failed.');
    }
  }

  return (
    <main className="max-w-md mx-auto mt-10 p-6 text-center animate-in fade-in zoom-in-95 duration-500">
       <div className={`p-8 border shadow-2xl rounded-3xl theme-card shadow-orange-500/10`}>
         <div className="flex justify-center mb-6"><LogoIcon size={64} /></div>
         <h2 className="text-2xl font-bold tracking-tight mb-2 bg-gradient-to-r from-orange-500 to-green-500 bg-clip-text text-transparent">Civic Sync</h2>
        <p className="theme-text-muted mb-8 text-sm">Election Assistant</p>
         
         {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-sm text-left">{error}</div>}

         <div className="flex gap-2 mb-6 p-1 bg-black/5 dark:bg-white/5 rounded-xl">
           <button onClick={() => {setMethod('google'); setError('');}} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${method === 'google' ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow' : 'theme-text-muted hover:text-black dark:hover:text-white'}`}>Google</button>
           <button onClick={() => {setMethod('email'); setError('');}} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${method === 'email' ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow' : 'theme-text-muted hover:text-black dark:hover:text-white'}`}>Email</button>
           <button onClick={() => {setMethod('phone'); setError('');}} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${method === 'phone' ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow' : 'theme-text-muted hover:text-black dark:hover:text-white'}`}>Phone</button>
         </div>

         {method === 'google' && (
           <button onClick={loginGoogle} className="w-full py-4 rounded-xl font-bold bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 shadow-md transition-all flex items-center justify-center gap-3">
             <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" className="w-5 h-5"/> Sign in with Google
           </button>
         )}

         {method === 'email' && (
           <form onSubmit={loginEmail} className="space-y-4 text-left">
             <div>
               <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">Email</label>
               <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className={`w-full p-3 mt-1 rounded-xl border outline-none bg-transparent theme-border focus:border-orange-500`} placeholder="you@domain.com" />
             </div>
             <div>
               <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">Password</label>
               <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className={`w-full p-3 mt-1 rounded-xl border outline-none bg-transparent theme-border focus:border-orange-500`} placeholder="••••••••" />
             </div>
             <button disabled={loading} type="submit" className="w-full py-3.5 rounded-xl font-bold bg-orange-500 hover:bg-orange-600 text-white shadow-lg transition-all disabled:opacity-50">
               {loading ? 'Processing...' : 'Sign In / Register'}
            </button>
           </form>
         )}

         {method === 'phone' && (
           <form onSubmit={otpSent ? verifyOtp : sendOtp} className="space-y-4 text-left">
             <div ref={recaptchaContainer}></div>
             {!otpSent ? (
               <>
                 <div>
                   <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">Phone Number</label>
                   <div className="flex mt-1">
                     <span className={`flex items-center px-4 rounded-l-xl border-y border-l bg-black/5 dark:bg-white/5 theme-border`}>+91</span>
                     <input required type="tel" value={phone} onChange={e=>setPhone(e.target.value)} className={`w-full p-3 rounded-r-xl border-y border-r outline-none bg-transparent theme-border focus:border-orange-500`} placeholder="9876543210" />
                   </div>
                 </div>
                 <button disabled={loading} type="submit" className="w-full py-3.5 rounded-xl font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg transition-all disabled:opacity-50">
                   {loading ? 'Sending...' : 'Send OTP'}
                 </button>
               </>
             ) : (
               <>
                 <div>
                   <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">Enter OTP</label>
                   <input required type="text" value={otp} onChange={e=>setOtp(e.target.value)} className={`w-full p-3 mt-1 rounded-xl text-center tracking-[0.5em] font-bold border outline-none bg-transparent theme-border focus:border-orange-500`} placeholder="123456" />
                 </div>
                 <button disabled={loading} type="submit" className="w-full py-3.5 rounded-xl font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg transition-all disabled:opacity-50">
                   {loading ? 'Verifying...' : 'Verify & Login'}
                 </button>
                 <button type="button" onClick={() => setOtpSent(false)} className="w-full py-2 text-sm font-medium theme-text-muted">Back to Phone Input</button>
               </>
             )}
           </form>
         )}
       </div>
    </main>
  );
}


// ------------------------------------------------------------
// ONBOARDING (Functional setup based on location/age)
// ------------------------------------------------------------
function Onboarding({ user, setProfile, theme }: any) {
  const isDark = theme === 'dark';
  const [formData, setFormData] = useState({ state: '', language: 'en', age: '' });
  const [loading, setLoading] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      name: user.displayName || 'Voter',
      age: parseInt(formData.age, 10),
      state: formData.state,
      language: formData.language,
      onboarded: true,
      createdAt: serverTimestamp()
    };

    try {
      await setDoc(doc(db, 'users', user.uid), payload);
      setProfile({ ...payload, createdAt: new Date() });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`);
    }
    setLoading(false);
  };

  return (
    <main className="max-w-md mx-auto mt-12 p-6">
       <div className={`p-8 border shadow-xl rounded-[2rem] theme-card`}>
        <h2 className={`text-2xl font-bold mb-2 theme-text-strong`}>Personalize Your Experience</h2>
        <p className="theme-text-muted mb-8 text-sm">We need a few details to tailor election updates for you.</p>
        
        <form onSubmit={saveProfile} className="space-y-5">
           <div>
             <label className={`block text-sm font-semibold mb-1 cursor-pointer theme-text-strong`}>State / Union Territory</label>
             <select required value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} className={`w-full p-3 rounded-xl border outline-none bg-transparent theme-border focus:border-orange-500`}>
                <option value="">Select Region...</option>
                {STATES_AND_UTS.map((state: string) => <option key={state} value={state}>{state}</option>)}
             </select>
           </div>
           <div>
             <label className={`block text-sm font-semibold mb-1 cursor-pointer theme-text-strong`}>Age</label>
             <input required type="number" min={16} max={120} value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} className={`w-full p-3 rounded-xl border outline-none bg-transparent theme-border focus:border-orange-500`} placeholder="e.g. 21" />
           </div>
           <div>
             <label className={`block text-sm font-semibold mb-1 cursor-pointer theme-text-strong`}>Preferred Language</label>
             <select required value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} className={`w-full p-3 rounded-xl border outline-none bg-transparent theme-border focus:border-orange-500`}>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
             </select>
           </div>
            <button disabled={loading} type="submit" className="w-full py-4 mt-4 rounded-xl font-bold bg-orange-500 hover:bg-orange-600 shadow-xl shadow-orange-500/20 text-white transition-opacity disabled:opacity-50">
              {loading ? 'Saving...' : 'Explore Dashboard'}
            </button>
         </form>
       </div>
    </main>
  );
}

// ------------------------------------------------------------
// DASHBOARD
// ------------------------------------------------------------
function Dashboard({ user, profile, theme }: any) {
  const isDark = theme === 'dark';
  const lang = profile.language as 'en' | 'hi';
  const [activeTab, setActiveTab] = useState<'roadmap' | 'register' | 'results'>('roadmap');

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-73px)]">
      {/* Navigation */}
      <nav className={`w-full md:w-64 p-4 flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto border-b md:border-b-0 md:border-r theme-border theme-card`}>
        <div className={`px-4 py-2 mt-2 mb-4 text-xs font-bold uppercase tracking-wider theme-text-muted flex items-center gap-2`}>
           <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-orange-500 to-green-500 flex items-center justify-center text-white text-xs">{profile.name.charAt(0).toUpperCase()}</div>
           {profile.name}
        </div>
        <NavBtn active={activeTab === 'roadmap'} icon={<Navigation className="w-4 h-4"/>} label={lang === 'en' ? 'Roadmap' : 'रोडमैप'} onClick={() => setActiveTab('roadmap')} isDark={isDark} />
        <NavBtn active={activeTab === 'register'} icon={<Users className="w-4 h-4"/>} label={lang === 'en' ? 'Register' : 'पंजीकरण'} onClick={() => setActiveTab('register')} isDark={isDark} />
        <NavBtn active={activeTab === 'results'} icon={<Activity className="w-4 h-4"/>} label={lang === 'en' ? 'Live News' : 'लाइव न्यूज़'} onClick={() => setActiveTab('results')} isDark={isDark} />
      </nav>

      {/* Content Area */}
      <div className="flex-1 p-4 md:p-8 lg:p-10 overflow-y-auto w-full">
        {activeTab === 'roadmap' && <RoadmapTab lang={lang} isDark={isDark} profile={profile} />}
        {activeTab === 'register' && <RegisterTab lang={lang} isDark={isDark} user={user} profile={profile} />}
        {activeTab === 'results' && <ResultsTab lang={lang} isDark={isDark} profile={profile} />}
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// ROADMAP TAB
// ------------------------------------------------------------
function RoadmapTab({ lang, isDark, profile }: any) {
  const [activeStep, setActiveStep] = useState(ELECTION_STEPS[0]);
  const [aiInsight, setAiInsight] = useState("");
  const [loading, setLoading] = useState(false);

  // Text-to-Speech Accessibility
  const speakText = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(aiInsight);
      utterance.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  };

  useEffect(() => {
    const fetchStepInsight = async () => {
      setLoading(true);
      try {
        const prompt = `You are a neutral educational assistant. Explain the Indian election process step: "${activeStep.title.en}". Tailor it concisely for a ${profile.age} year old in ${profile.state}. Format as 2 short paragraphs. Language: ${lang === 'en' ? 'English' : 'Hindi'}. Focus on actionable knowledge avoiding deep text reading. Use bullet points and emojis if helpful.`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        setAiInsight(response.text || "Failed to generate.");
      } catch (error) {
        setAiInsight(lang === 'en' ? "Unable to fetch guide info right now." : "जानकारी लाने में असमर्थ।");
      } finally {
        setLoading(false);
      }
    };
    fetchStepInsight();
  }, [activeStep, lang, profile]);

  return (
    <div className="flex flex-col xl:flex-row gap-8 max-w-7xl mx-auto">
      {/* Interactive Vertical Timeline */}
      <div className="xl:w-1/3 flex flex-col gap-2">
        <h3 className="font-semibold text-xs uppercase tracking-wider mb-2 px-2 flex items-center gap-2 theme-text-muted">
          <Compass className="w-3.5 h-3.5"/> {lang === 'en' ? 'Process' : 'प्रक्रिया'}
        </h3>
        <div className="flex flex-col relative before:absolute before:inset-y-6 before:left-7 before:w-px before:bg-orange-500/20">
          {ELECTION_STEPS.map((step, idx) => {
            const isActive = activeStep.id === step.id;
            return (
              <button
                key={step.id}
                onClick={() => {
                  setActiveStep(step);
                  if('speechSynthesis' in window) window.speechSynthesis.cancel();
                }}
                className={`group relative flex items-center p-3 my-1.5 rounded-2xl transition-all duration-300 text-left border 
                  ${isActive 
                    ? 'theme-card border-orange-500/30 shadow-md' 
                    : 'bg-transparent border-transparent theme-hover'
                  }`}
              >
                <div className={`w-7 h-7 text-sm rounded-full flex items-center justify-center shrink-0 z-10 mx-2 font-semibold transition-all
                   ${isActive ? 'bg-orange-500 text-white' : 'theme-card theme-text-muted'}
                `}>
                  {idx + 1}
                </div>
                <div className="ml-2 pr-4">
                  <div className={`font-semibold text-sm ${isActive ? 'theme-text-strong' : 'theme-text-muted'}`}>
                    {step.title[lang as 'en' | 'hi']}
                  </div>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 ml-auto text-orange-500 opacity-80" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail Area */}
      <div className="xl:w-2/3 flex flex-col gap-6">
        <div className={`p-6 md:p-8 rounded-[2rem] border relative overflow-hidden transition-all duration-500 shadow-xl theme-card`}>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-green-500/10 blur-[80px] rounded-full pointer-events-none" />
          
          <div className="flex items-start justify-between mb-6 relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-orange-400/20 to-green-400/20 text-orange-500 rounded-2xl border border-orange-500/20 shadow-inner">
                {activeStep.icon}
              </div>
              <div>
                <h3 className={`text-xl font-bold tracking-tight`}>
                  {activeStep.title[lang as 'en' | 'hi']}
                </h3>
                <div className="text-xs font-semibold text-orange-500 uppercase tracking-widest flex items-center gap-1 mt-1">
                  <Sparkles className="w-3 h-3"/> Insights
                </div>
              </div>
            </div>
            <button aria-label="Listen to text" onClick={speakText} className={`p-3 rounded-full hover:scale-105 transition-transform theme-hover`} title="Listen">
               <Volume2 className="w-5 h-5" />
            </button>
          </div>

          <div className={`relative z-10 text-lg leading-relaxed min-h-[140px]`}>
            {loading ? (
              <div className="flex flex-col gap-3 w-full animate-pulse mt-4">
                <div className={`h-4 w-full rounded-full ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></div>
                <div className={`h-4 w-11/12 rounded-full ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></div>
                <div className={`h-4 w-4/5 rounded-full ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></div>
              </div>
            ) : (
              <div className="markdown-body space-y-4">
                <Markdown>{aiInsight}</Markdown>
              </div>
            )}
          </div>

          <div className="mt-8 relative rounded-2xl overflow-hidden h-64 border border-zinc-200 dark:border-zinc-800 group shadow-sm bg-zinc-100 dark:bg-zinc-900">
             <img src={activeStep.socialVideo.image} alt="Visual aid" className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-[1.02]" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                 <h4 className="text-white font-semibold text-lg leading-tight mb-1">
                   {activeStep.title[lang as 'en' | 'hi']} Guide
                 </h4>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// REGISTRATION TAB (Redirecting to Official Portal)
// ------------------------------------------------------------
function RegisterTab({ lang, isDark, user, profile }: any) {
  
  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border-4 border-orange-500 bg-orange-500/10 mb-6 text-orange-500">
           <Users className="w-10 h-10" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2 theme-text-strong">
          {lang === 'en' ? 'Voter Registration' : 'मतदाता पंजीकरण'}
        </h2>
        <p className="text-sm theme-text-muted">
          {lang === 'en' 
            ? 'Access the secure Election Commission of India portal.' 
            : 'सुरक्षित भारत निर्वाचन आयोग पोर्टल तक पहुंचें।'}
        </p>
      </div>

        <div className={`p-8 rounded-[2.5rem] border shadow-xl relative overflow-hidden theme-card`}>
        <div className="flex flex-col gap-6 items-center text-center">
            
            <div className="grid grid-cols-2 gap-4 w-full mb-4">
               <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center bg-transparent theme-border`}>
                 <Vote className="w-8 h-8 text-orange-500 mb-2" />
                 <span className="font-bold text-sm">Form 6</span>
               </div>
               <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center bg-transparent theme-border`}>
                 <Search className="w-8 h-8 text-green-500 mb-2" />
                 <span className="font-bold text-sm">Track Status</span>
               </div>
            </div>

            <div className="space-y-2">
               <h3 className="text-lg font-semibold theme-text-strong">
                 {lang === 'en' ? 'Get enrolled' : 'नामांकित हों'}
               </h3>
               <p className="text-sm theme-text-muted">
                  {lang === 'en' ? 'Redirecting to voters.eci.gov.in.' : 'voters.eci.gov.in पर जा रहे हैं'}
               </p>
            </div>

            <a 
              href="https://voters.eci.gov.in/" 
              target="_blank" 
              rel="noopener noreferrer"
              aria-label="Open ECI Portal in new tab"
              className="mt-4 w-full py-4 rounded-xl font-bold text-white text-base bg-orange-600 hover:bg-orange-700 transition-colors flex justify-center items-center gap-2"
            >
               {lang === 'en' ? 'Open ECI Portal' : 'ईसीआई पोर्टल खोलें'} 
               <ExternalLink className="w-4 h-4" />
            </a>

            <div className={`w-full mt-6 p-5 rounded-2xl border max-w-sm mx-auto text-sm text-left flex gap-4 ${isDark ? 'bg-zinc-950 border-orange-900/50 text-orange-200/80' : 'bg-orange-50/50 border-orange-200 text-orange-800'}`}>
               <ShieldAlert className="w-6 h-6 shrink-0 text-orange-500" />
               <p>
                 <strong>Note:</strong> We do not collect or store your critical Aadhar or identity data required for Form 6. We guide you safely to the actual secure source.
               </p>
            </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// RESULTS & REAL-TIME NEWS (Using Gemini Search Grounding)
// ------------------------------------------------------------
function ResultsTab({ lang, isDark, profile }: any) {
  const [news, setNews] = useState<string>('');
  const [loadingNews, setLoadingNews] = useState(false);

  useEffect(() => {
    const fetchRealNews = async () => {
      setLoadingNews(true);
      try {
        const prompt = `Use Google Search to find the latest real-world news regarding elections, politics, or recent polling data in ${profile.state}, India. Summarize 3 key recent points. Formatting: Bullet points. Style: professional, neutral, concise (50 words max). Language: ${lang === 'en' ? 'English' : 'Hindi'}.`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          tools: [{ googleSearch: {} }]
        } as any);
        
        setNews(response.text || "Actual live news unavailable at this moment.");
      } catch(e) {
        console.error(e);
        setNews("Live streams currently initializing...");
      } finally {
        setLoadingNews(false);
      }
    };
    fetchRealNews();
  }, [profile.state, lang]);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      
      <div className="p-8 rounded-[2rem] border shadow-xl relative overflow-hidden theme-card">
         <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />
         
         <div className="flex items-center gap-4 mb-6 relative z-10 border-b pb-6 dark:border-zinc-800">
            <div className="w-14 h-14 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center shrink-0">
              <Activity className="w-8 h-8" />
            </div>
            <div>
               <h2 className="text-xl font-bold theme-text-strong">
                 {lang === 'en' ? 'Live Tracking' : 'लाइव ट्रैकिंग'}
               </h2>
               <p className={`text-xs font-medium text-zinc-500 uppercase tracking-widest mt-1`}>
                 <Globe className="w-4 h-4" /> ${profile.state}
               </p>
            </div>
            <div className="ml-auto hidden sm:flex items-center gap-1.5 text-xs font-bold text-red-500 bg-red-500/10 px-3 py-1.5 rounded-full animate-pulse border border-red-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div> REAL-TIME LIVE
            </div>
         </div>

         <div className="relative z-10">
            <h3 className="font-semibold mb-4 flex items-center gap-2 theme-text-strong">
               <ShieldAlert className="w-5 h-5 text-blue-500" />
               {lang === 'en' ? 'Verified News via AI Search Grounding' : 'AI द्वारा सत्यापित समाचार'}
            </h3>
            
            <div className="p-6 rounded-2xl border min-h-[150px] flex text-lg shadow-sm bg-transparent theme-border">
               {loadingNews ? (
                 <div className="flex items-center w-full justify-center gap-3 flex-col text-zinc-500">
                    <Activity className="w-8 h-8 animate-spin text-orange-500" />
                    <span className="font-medium text-sm">Searching latest trusted sources for ${profile.state}...</span>
                 </div>
               ) : (
                 <div className="markdown-body text-base w-full space-y-4">
                   <Markdown>{news}</Markdown>
                 </div>
               )}
            </div>
         </div>
      </div>

      <div className={`p-8 rounded-[2rem] border shadow-xl relative overflow-hidden theme-card min-h-[300px] text-center flex flex-col items-center justify-center`}>
         {/* Live Results Mock UI block */}
         <Compass className={`w-16 h-16 opacity-20 mb-4`} />
         <h4 className={`text-lg font-bold mb-1`}>
           {lang === 'en' ? 'Result Maps' : 'परिणाम मानचित्र'}
         </h4>
         <p className={`max-w-xs mx-auto mb-6 text-sm theme-text-muted`}>
           {lang === 'en' ? 'Available during vote counting.' : 'मतगणना के दौरान उपलब्ध।'}
         </p>
         <button disabled className="px-6 py-3 rounded-full font-bold bg-zinc-800 text-zinc-400 cursor-not-allowed opacity-50">
           {lang === 'en' ? 'Awaiting Poll Dates' : 'प्रतीक्षारत'}
         </button>
      </div>
    </div>
  );
}

// Nav Button Component
function NavBtn({ active, icon, label, onClick, isDark }: any) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      role="tab"
      aria-selected={active}
      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all font-medium text-sm shrink-0 border outline-none
        ${active 
          ? 'bg-zinc-800 text-white border-zinc-700' 
          : (isDark ? 'bg-transparent text-zinc-400 border-transparent hover:bg-zinc-800/50' : 'bg-transparent text-zinc-600 border-transparent hover:bg-gray-100')
        }`}
    >
      {icon} <span className="md:block">{label}</span>
    </button>
  );
}

// ------------------------------------------------------------
// CHATBOT WIDGET
// ------------------------------------------------------------
function ChatBot({ user, profile, theme }: any) {
  const isDark = theme === 'dark';
  const lang = profile.language;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const toggleOpen = () => setIsOpen(!isOpen);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
       const systemPrompt = `You are a helpful election assistant for civic queries in India. The user is a ${profile.age} year old from ${profile.state}. Respond in ${lang === 'en' ? 'English' : 'Hindi'}. Keep answers concise and helpful.`;
       
       const response = await ai.models.generateContent({
         model: 'gemini-2.5-flash',
         contents: [
           { role: 'user', parts: [{ text: systemPrompt }] },
           { role: 'model', parts: [{ text: "Understood. I'm ready to answer election questions." }] },
           ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
           { role: 'user', parts: [{ text: userMsg }] }
         ]
       });
       setMessages(prev => [...prev, { role: 'model', text: response.text || "I'm unsure, please check eci.gov.in." }]);
    } catch (err) {
       setMessages(prev => [...prev, { role: 'model', text: "Error connecting to service." }]);
    } finally {
       setIsLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={toggleOpen} 
        aria-label="Open Chat Assist"
        className="fixed bottom-6 right-6 p-4 rounded-full bg-zinc-900 text-white shadow-xl hover:scale-105 transition-transform z-40 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-900"
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 h-96 rounded-2xl border shadow-2xl flex flex-col z-50 overflow-hidden theme-card">
           <div className={`p-4 border-b flex justify-between items-center bg-zinc-900 text-white`}>
             <span className="font-semibold text-sm flex items-center gap-2"><Sparkles className="w-4 h-4 text-orange-400"/> AI Assist</span>
             <button onClick={toggleOpen} aria-label="Close Chat" className="p-1 hover:bg-zinc-800 rounded"><X className="w-4 h-4"/></button>
           </div>
           
           <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
             {messages.length === 0 && (
               <div className="text-center text-sm text-zinc-500 mt-4">
                 {lang === 'en' ? `Hi ${profile.name}! Ask me any election doubts.` : `नमस्ते ${profile.name}! चुनाव से जुड़े सवाल पूछें।`}
               </div>
             )}
             {messages.map((m, i) => (
                <div key={i} className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'self-end bg-orange-600 text-white rounded-br-none' : 'self-start theme-card rounded-bl-none'}`}>
                  <Markdown>{m.text}</Markdown>
                </div>
             ))}
             {isLoading && (
              <div className="self-start p-3 rounded-2xl text-sm opacity-60 flex gap-1 bg-black/5 dark:bg-white/5">
                 <span className="animate-bounce">.</span><span className="animate-bounce" style={{animationDelay: '0.1s'}}>.</span><span className="animate-bounce" style={{animationDelay: '0.2s'}}>.</span>
               </div>
             )}
             <div ref={messagesEndRef} />
           </div>

           <form onSubmit={sendMessage} className={`p-2 border-t flex items-center bg-transparent`}>
              <input 
                 autoFocus
                 type="text" 
                 value={input} 
                 onChange={e=>setInput(e.target.value)} 
                 placeholder={lang === 'en' ? "Type a message..." : "संदेश टाइप करें..."}
                 className="flex-1 p-2 bg-transparent text-sm outline-none theme-text-strong placeholder:text-zinc-500"
              />
              <button type="submit" disabled={!input.trim() || isLoading} aria-label="Send Message" className="p-2 text-orange-500 disabled:opacity-50 hover:bg-orange-500/10 rounded-full transition-colors">
                <Send className="w-5 h-5"/>
              </button>
           </form>
        </div>
      )}
    </>
  );
}

// Custom Unique Logo representing an abstract Voter Mark / Ashoka Chakra blend
const Logo = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg">
    {/* Background Circle */}
    <circle cx="20" cy="20" r="18" fill="url(#bgGrad)" />
    {/* Inner Chakra Abstract Elements */}
    <circle cx="20" cy="20" r="14" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="2 2" />
    <path d="M20 6 L20 10 M20 30 L20 34 M6 20 L10 20 M30 20 L34 20" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.6"/>
    <path d="M10 10 L13 13 M27 27 L30 30 M10 30 L13 27 M27 10 L30 13" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.6"/>
    {/* Core Center Fingerprint / Tick Mark implying identity and voting */}
    <circle cx="20" cy="20" r="9" fill="#18181b" />
    <path d="M15 20.5 L18.5 24 L26 15" stroke="url(#markGrad)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="bgGrad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop stopColor="#f97316" />
        <stop offset="0.5" stopColor="#3f3f46" />
        <stop offset="1" stopColor="#22c55e" />
      </linearGradient>
      <linearGradient id="markGrad" x1="15" y1="15" x2="26" y2="24" gradientUnits="userSpaceOnUse">
        <stop stopColor="#ffffff" />
        <stop offset="1" stopColor="#cbd5e1" />
      </linearGradient>
    </defs>
  </svg>
);

const LogoIcon = ({size=64}: {size?: number}) => (
   <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg">
    <circle cx="20" cy="20" r="18" fill="url(#bgGradIcon)" />
    <circle cx="20" cy="20" r="14" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="2 2" />
    <circle cx="20" cy="20" r="9" fill="#ffffff" />
    <path d="M15 20.5 L18.5 24 L26 15" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="bgGradIcon" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop stopColor="#f97316" />
        <stop offset="0.5" stopColor="#fb923c" />
        <stop offset="1" stopColor="#22c55e" />
      </linearGradient>
    </defs>
  </svg>
);
