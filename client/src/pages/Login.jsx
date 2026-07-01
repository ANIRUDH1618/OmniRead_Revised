import { useCallback, useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TEXT_DEFAULT = "Join the Omniread network. Access millions of books, track your progress, and immerse yourself in a reading experience like no other.";
const TEXT_WARNING = "DO NOT DECEIVE ME, READER. VERIFY YOURSELF FIRST.";
const TEXT_APPRAISAL = "That is better, Reader. Proceed.";
const TEXT_STRANGER = "You are a stranger to these archives. You do not belong to this place... yet. Who are you?";

let googleClientInitialized = false;
let latestGoogleResponseHandler = null;

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialProvider, setSocialProvider] = useState('');
  const [authConfig, setAuthConfig] = useState({ googleClientId: '', githubEnabled: false });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Omni-Voice & Error States
  const [voiceText, setVoiceText] = useState(TEXT_DEFAULT);
  const [voiceStyle, setVoiceStyle] = useState("text-gray-500 dark:text-gray-400");
  const [isErrorState, setIsErrorState] = useState(false);
  const [inputErrors, setInputErrors] = useState({});
  const [bounceToggle, setBounceToggle] = useState(false);

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { checkUserStatus } = useAuth();
  const googleWrapperRef = useRef(null);
  const appraisalTimeoutRef = useRef(null);

  const setVoiceWarning = useCallback((text) => {
    setIsErrorState(true);
    setVoiceText(text);
    setVoiceStyle("text-red-500 font-serif italic font-bold");
  }, []);

  const handleGoogleResponse = useCallback(async (response) => {
    setSocialProvider('google');
    setLoading(true);
    try {
      const apiRes = await fetch('/api/google-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token: response.credential })
      });
      const data = await apiRes.json();

      if (apiRes.ok && data.success) {
        await checkUserStatus();
        navigate('/dashboard');
      } else {
        setVoiceWarning(data.message || "VERIFICATION FAILED");
      }
    } catch (error) {
      setVoiceWarning("CONNECTION ERROR: " + error.message);
    } finally {
      setLoading(false);
      setSocialProvider('');
    }
  }, [checkUserStatus, navigate, setVoiceWarning]);

  latestGoogleResponseHandler = handleGoogleResponse;

  useEffect(() => {
    let cancelled = false;

    const loadAuthConfig = async () => {
      try {
        const response = await fetch('/api/auth/config', { credentials: 'include' });
        const data = await response.json();
        if (!cancelled && data.success) setAuthConfig(data.data);
      } catch {
        if (!cancelled) setVoiceWarning('Unable to load social sign-in settings.');
      }
    };

    loadAuthConfig();
    return () => {
      cancelled = true;
    };
  }, [setVoiceWarning]);

  useEffect(() => {
    const authError = searchParams.get('authError');
    if (!authError) return;

    setVoiceWarning(authError);
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams, setVoiceWarning]);

  useEffect(() => {
    if (!authConfig.googleClientId) return;

    let retryTimer;
    const initGoogleAuth = () => {
      if (window.google && window.google.accounts && googleWrapperRef.current) {
        googleWrapperRef.current.innerHTML = '';
        if (!googleClientInitialized) {
          window.google.accounts.id.initialize({
            client_id: authConfig.googleClientId,
            callback: (response) => latestGoogleResponseHandler?.(response),
            ux_mode: 'popup'
          });
          googleClientInitialized = true;
        }
        
        const containerWidth = googleWrapperRef.current.parentElement.offsetWidth || 200;
        window.google.accounts.id.renderButton(
          googleWrapperRef.current,
          { theme: "outline", size: "large", width: containerWidth }
        );
      } else {
        retryTimer = setTimeout(initGoogleAuth, 200);
      }
    };
    initGoogleAuth();

    return () => {
      clearTimeout(retryTimer);
      if (window.google?.accounts?.id) window.google.accounts.id.cancel();
    };
  }, [authConfig.googleClientId, handleGoogleResponse, isLogin]);

  const handleGithubLogin = () => {
    if (!authConfig.githubEnabled) {
      setVoiceWarning('GitHub sign-in needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in the server environment.');
      return;
    }

    setSocialProvider('github');
    setLoading(true);
    window.location.assign('/api/auth/github/start');
  };

  const setVoiceStranger = () => {
    setIsErrorState(true);
    setVoiceText(TEXT_STRANGER + "\nWhy not become a part of us?");
    setVoiceStyle("text-red-500 font-serif italic font-bold whitespace-pre-line");
    triggerGlowEffect();
  };

  const setVoiceAppraisal = () => {
    if (!isErrorState) return;
    setVoiceText(TEXT_APPRAISAL);
    setVoiceStyle("text-accent font-serif font-semibold");
    
    if (appraisalTimeoutRef.current) clearTimeout(appraisalTimeoutRef.current);
    appraisalTimeoutRef.current = setTimeout(() => {
      setIsErrorState(false);
      setVoiceText(TEXT_DEFAULT);
      setVoiceStyle("text-gray-500 dark:text-gray-400");
    }, 2000);
  };

  const triggerGlowEffect = () => {
    setBounceToggle(true);
    setTimeout(() => setBounceToggle(false), 1000);
  };

  const handleInputChange = (field, value) => {
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);
    if (field === 'confirmPassword') setConfirmPassword(value);
    if (field === 'name') setName(value);

    setInputErrors(prev => ({ ...prev, [field]: false }));
    if (isErrorState) setVoiceAppraisal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let isValid = true;
    let newErrors = {};

    if (!email.trim()) { newErrors.email = true; isValid = false; }
    if (!password.trim()) { newErrors.password = true; isValid = false; }
    
    if (!isLogin) {
      if (!name.trim()) { newErrors.name = true; isValid = false; }
      if (!confirmPassword.trim()) { newErrors.confirmPassword = true; isValid = false; }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() && !emailRegex.test(email.trim())) {
      newErrors.email = true;
      setVoiceWarning("THAT DOES NOT LOOK LIKE AN EMAIL. TRY AGAIN.");
      isValid = false;
    }

    if (!isLogin && password.trim()) {
      const passRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
      if (!passRegex.test(password.trim())) {
        newErrors.password = true;
        setVoiceWarning("WEAK CREDENTIALS DETECTED. STRENGTHEN THEM.");
        isValid = false;
      } else if (password !== confirmPassword) {
        newErrors.password = true;
        newErrors.confirmPassword = true;
        setVoiceWarning("YOUR CREDENTIALS DO NOT ALIGN. RE-CALIBRATE.");
        isValid = false;
      }
    }

    setInputErrors(newErrors);

    if (!isValid && Object.keys(newErrors).length > 0 && !voiceText.includes("EMAIL") && !voiceText.includes("WEAK") && !voiceText.includes("ALIGN")) {
      setVoiceWarning(TEXT_WARNING);
      return;
    }

    if (!isValid) return;

    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/login' : '/api/signup';
      const payload = { email, password };
      if (!isLogin) payload.name = name;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        await checkUserStatus();
        navigate('/dashboard');
      } else {
        if (isLogin && response.status === 404) {
          setVoiceStranger();
        } else {
          setVoiceWarning(data.message || "ACCESS DENIED.");
        }
      }
    } catch {
      setVoiceWarning("CONNECTION ERROR. SYSTEM UNREACHABLE.");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setInputErrors({});
    setIsErrorState(false);
    setVoiceText(TEXT_DEFAULT);
    setVoiceStyle("text-gray-500 dark:text-gray-400");
  };

  return (
    <div className="bg-cream-50 dark:bg-ink-900 text-cream-900 dark:text-gray-200 font-sans h-screen w-full flex overflow-hidden selection:bg-accent selection:text-white">
      <div className="w-full h-full grid grid-cols-1 lg:grid-cols-2">
        
        {/* Left Panel */}
        <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-cream-100 dark:bg-ink-800 border-r border-cream-200 dark:border-ink-700">
          <div className="absolute inset-0 opacity-10 dark:opacity-5 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          
          <div className="relative z-10 flex items-center gap-3 animate-[manifest_1.2s_cubic-bezier(0.22,1,0.36,1)_forwards]">
            <svg className="w-10 h-10 text-vermilion shrink-0" viewBox="0 0 40 40" fill="none"><path d="M20 8C14 8 8 12 8 20C8 28 14 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><path d="M20 8C26 8 32 12 32 20C32 28 26 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7"/><path d="M20 8V32" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            <span className="text-2xl font-serif font-bold tracking-tight text-cream-900 dark:text-white">OmniRead</span>
          </div>

          <div className="relative z-10 max-w-md my-auto">
            <h1 className="text-5xl font-serif font-bold mb-8 leading-tight text-cream-900 dark:text-white">The Archive <br /> <span className="text-vermilion italic">Awaits You.</span></h1>
            <div className="pl-6 border-l-2 border-vermilion/30">
              <p className={`text-lg leading-relaxed min-h-[80px] font-medium transition-all ${voiceStyle}`}>{voiceText}</p>
            </div>
          </div>
          <div className="relative z-10"><p className="font-serif italic text-sm text-gray-400">"A room without books is like a body without a soul."</p></div>
        </div>

        {/* Right Panel */}
        <div className="flex flex-col items-center justify-center h-full w-full p-6 relative bg-white dark:bg-ink-900 overflow-y-auto">
          
          <div className="lg:hidden w-full max-w-md mb-8 flex flex-col items-center text-center">
              <div className="flex items-center gap-2 mb-4">
                  <svg className="w-8 h-8 text-vermilion shrink-0" viewBox="0 0 40 40" fill="none"><path d="M20 8C14 8 8 12 8 20C8 28 14 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><path d="M20 8C26 8 32 12 32 20C32 28 26 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7"/><path d="M20 8V32" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                  <span className="text-xl font-serif font-bold text-cream-900 dark:text-white">OmniRead</span>
              </div>
              <p className={`text-xs font-serif italic min-h-[20px] transition-all duration-300 ${isErrorState ? 'text-red-500' : 'text-vermilion'}`}>{isErrorState ? '! ' + voiceText.split('.')[0] : ''}</p>
          </div>

          <div className="w-full max-w-md p-4">
            <div className="mb-8">
              <h2 className="text-3xl font-serif font-bold mb-2 text-cream-900 dark:text-white">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{isLogin ? 'Enter your credentials to access your library.' : 'Join the future of reading today.'}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              
              {!isLogin && (
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Full Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <i className={`ri-user-line transition-colors ${inputErrors.name ? 'text-red-500' : 'text-gray-400 group-focus-within:text-vermilion'}`}></i>
                    </div>
                    <input type="text" value={name} onChange={(e) => handleInputChange('name', e.target.value)} placeholder="John Doe" className={`w-full bg-cream-50 dark:bg-ink-800 border rounded-lg py-3.5 pl-11 pr-4 text-sm text-cream-900 dark:text-white focus:outline-none focus:ring-1 transition-all placeholder-gray-400 ${inputErrors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10 animate-[shake_0.4s_both]' : 'border-cream-200 dark:border-ink-700 focus:border-vermilion focus:ring-vermilion'}`} />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <i className={`ri-mail-line transition-colors ${inputErrors.email ? 'text-red-500' : 'text-gray-400 group-focus-within:text-vermilion'}`}></i>
                  </div>
                  <input type="email" value={email} onChange={(e) => handleInputChange('email', e.target.value)} placeholder="alex@omniread.com" className={`w-full bg-cream-50 dark:bg-ink-800 border rounded-lg py-3.5 pl-11 pr-4 text-sm text-cream-900 dark:text-white focus:outline-none focus:ring-1 transition-all placeholder-gray-400 ${inputErrors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10 animate-[shake_0.4s_both]' : 'border-cream-200 dark:border-ink-700 focus:border-vermilion focus:ring-vermilion'}`} />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Password</label>
                  {isLogin && <button type="button" onClick={() => window.location.href = '/forgot-password'} className="text-xs text-vermilion hover:text-accent font-medium transition-colors">Forgot password?</button>}
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center cursor-pointer z-10" onClick={() => setShowPassword(!showPassword)}>
                    <i className={`${showPassword ? 'ri-lock-unlock-line' : 'ri-lock-line'} transition-colors text-lg ${inputErrors.password ? 'text-red-500' : 'text-gray-400 hover:text-vermilion'}`}></i>
                  </div>
                  <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => handleInputChange('password', e.target.value)} placeholder="********" className={`w-full bg-cream-50 dark:bg-ink-800 border rounded-lg py-3.5 pl-11 pr-4 text-sm text-cream-900 dark:text-white focus:outline-none focus:ring-1 transition-all placeholder-gray-400 ${inputErrors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10 animate-[shake_0.4s_both]' : 'border-cream-200 dark:border-ink-700 focus:border-vermilion focus:ring-vermilion'}`} />
                </div>
                {!isLogin && <p className="text-[10px] text-gray-400 mt-1.5 ml-1">Min 8 chars, 1 uppercase, 1 lowercase, 1 number.</p>}
              </div>

              {!isLogin && (
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Confirm Password</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center cursor-pointer z-10" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                      <i className={`${showConfirmPassword ? 'ri-lock-unlock-line' : 'ri-lock-check-line'} transition-colors text-lg ${inputErrors.confirmPassword ? 'text-red-500' : 'text-gray-400 hover:text-vermilion'}`}></i>
                    </div>
                    <input type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => handleInputChange('confirmPassword', e.target.value)} placeholder="********" className={`w-full bg-cream-50 dark:bg-ink-800 border rounded-lg py-3.5 pl-11 pr-4 text-sm text-cream-900 dark:text-white focus:outline-none focus:ring-1 transition-all placeholder-gray-400 ${inputErrors.confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10 animate-[shake_0.4s_both]' : 'border-cream-200 dark:border-ink-700 focus:border-vermilion focus:ring-vermilion'}`} />
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading} className="w-full bg-cream-900 dark:bg-white text-white dark:text-black font-bold py-4 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all mt-4 border border-transparent hover:border-vermilion dark:hover:border-transparent">
                {loading ? (isLogin ? 'Verifying with Omni Network...' : 'Creating Identity...') : (isLogin ? 'Sign In to Omniread' : 'Create Free Account')}
              </button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-cream-200 dark:border-ink-700"></div></div>
              <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold"><span className="px-3 bg-white dark:bg-ink-900 text-gray-400">Or continue with</span></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className={`relative group ${loading ? 'opacity-60 pointer-events-none' : ''}`}>
                <div className="w-full flex items-center justify-center gap-2 py-3 border border-cream-200 dark:border-ink-700 rounded-lg group-hover:bg-cream-50 dark:group-hover:bg-ink-800 transition-colors text-sm font-medium text-cream-900 dark:text-gray-300 cursor-pointer">
                  <i className="ri-google-fill text-lg"></i> {socialProvider === 'google' ? 'Google...' : 'Google'}
                </div>
                <div ref={googleWrapperRef} className="absolute inset-0 z-20 opacity-0 overflow-hidden cursor-pointer" aria-hidden="true"></div>
              </div>
              <button type="button" onClick={handleGithubLogin} disabled={loading} className="flex items-center justify-center gap-2 py-3 border border-cream-200 dark:border-ink-700 rounded-lg hover:bg-cream-50 dark:hover:bg-ink-800 transition-colors text-sm font-medium text-cream-900 dark:text-gray-300 disabled:opacity-60 disabled:cursor-not-allowed">
                <i className="ri-github-fill text-lg"></i> {socialProvider === 'github' ? 'GitHub...' : 'GitHub'}
              </button>
            </div>

            <div className={`text-center mt-10 text-sm text-gray-500 ${bounceToggle ? 'animate-bounce' : ''}`}>
              <span>{isLogin ? "Don't have an account?" : "Already have an account?"}</span>
              <button onClick={toggleMode} className={`font-bold ml-1 transition-all ${isErrorState && isLogin ? 'text-vermilion text-xl animate-pulse drop-shadow-lg' : 'text-vermilion hover:text-accent underline decoration-2 decoration-transparent hover:decoration-vermilion'}`}>
                {isLogin ? 'Create one' : 'Sign In'}
              </button>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
