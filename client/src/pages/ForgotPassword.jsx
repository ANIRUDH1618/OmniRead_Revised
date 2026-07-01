import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceText, setVoiceText] = useState("It happens to the best of scholars. Provide your email, and we shall send a cipher to restore your access.");
  const [isError, setIsError] = useState(false);
  
  const navigate = useNavigate();
  const { checkUserStatus } = useAuth();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) { setIsError(true); setVoiceText("Silence will not open these gates. I need an address."); return; }
    
    setLoading(true);
    setIsError(false);
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        setVoiceText("The courier has been dispatched. Seek the cipher in your inbox.");
        setStep(2);
      } else {
        setIsError(true);
        setVoiceText("I cannot find that address in the archives.");
      }
    } catch {
      setIsError(true); setVoiceText("System Unreachable.");
    } finally { setLoading(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!otp || !newPassword || !confirmPassword) { setIsError(true); setVoiceText("Do not leave fields empty."); return; }
    if (newPassword !== confirmPassword) { setIsError(true); setVoiceText("These keys do not match. Focus, Reader."); return; }
    
    setLoading(true);
    setIsError(false);
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword })
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        setVoiceText("Identity Verified. Access Granted.");
        await checkUserStatus(); // Update global state
        setTimeout(() => navigate('/dashboard'), 1000);
      } else {
        setIsError(true); setVoiceText(data.message || "That cipher is incorrect.");
      }
    } catch {
      setIsError(true); setVoiceText("Internal Reset Error.");
    } finally { setLoading(false); }
  };

  return (
    <div className="bg-cream-50 dark:bg-ink-900 text-cream-900 dark:text-gray-200 font-sans h-screen w-full flex overflow-hidden">
      <div className="w-full h-full grid grid-cols-1 lg:grid-cols-2">
        
        {/* Left Side Branding */}
        <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-cream-100 dark:bg-ink-800 border-r border-cream-200 dark:border-ink-700">
          <div className="relative z-10 flex items-center gap-3">
            <svg className="w-10 h-10 text-vermilion shrink-0" viewBox="0 0 40 40" fill="none"><path d="M20 8C14 8 8 12 8 20C8 28 14 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><path d="M20 8C26 8 32 12 32 20C32 28 26 32 20 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7"/><path d="M20 8V32" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            <span className="text-2xl font-serif font-bold tracking-tight text-cream-900 dark:text-white">OmniRead</span>
          </div>

          <div className="relative z-10 max-w-md my-auto">
            <h1 className="text-5xl font-serif font-bold mb-8 leading-tight text-cream-900 dark:text-white">Lost Your <br /> <span className="text-vermilion italic">Way?</span></h1>
            <div className="pl-6 border-l-2 border-vermilion/30">
              <p className={`text-lg leading-relaxed min-h-[80px] font-medium transition-colors ${isError ? 'text-red-500 font-serif italic' : step === 2 ? 'text-vermilion font-serif italic font-bold' : 'text-gray-500'}`}>
                {voiceText}
              </p>
            </div>
          </div>
          <Link to="/login" className="relative z-10 text-sm font-bold tracking-widest uppercase text-gray-400 hover:text-vermilion flex items-center gap-2"><i className="ri-arrow-left-line"></i> Return to Login</Link>
        </div>

        {/* Right Side Form */}
        <div className="flex flex-col items-center justify-center h-full w-full p-6 relative bg-white dark:bg-ink-900 overflow-y-auto">
          <div className="w-full max-w-md p-4">
            
            {step === 1 ? (
              <div className="animate-[fadeIn_0.5s_ease-out]">
                <div className="mb-10">
                  <h2 className="text-3xl font-serif font-bold mb-3 dark:text-white">Reset Password</h2>
                  <p className="text-gray-500 text-sm">Enter the email associated with your account.</p>
                </div>
                <form onSubmit={handleSendOtp} className="space-y-6">
                  <div>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@omniread.com" className="w-full bg-cream-50 dark:bg-ink-800 border border-cream-200 dark:border-ink-700 rounded-lg py-3.5 px-4 text-sm dark:text-white focus:border-vermilion focus:ring-1 outline-none transition-all" />
                  </div>
                  <button type="submit" disabled={loading} className="w-full bg-cream-900 dark:bg-white text-white dark:text-black font-bold py-4 rounded-lg shadow-lg hover:-translate-y-0.5 transition-all">
                    {loading ? 'Summoning...' : 'Dispatch Cipher Courier'}
                  </button>
                </form>
                <div className="mt-6 text-center lg:hidden">
                    <Link to="/login" className="text-sm font-bold text-gray-500 hover:text-vermilion">← Return to Login</Link>
                </div>
              </div>
            ) : (
              <div className="animate-[fadeIn_0.5s_ease-out]">
                <div className="mb-8">
                  <h2 className="text-3xl font-serif font-bold mb-3 dark:text-white">Verify Identity</h2>
                  <p className="text-gray-500 text-sm">Enter the 6-digit code sent to your email.</p>
                </div>
                <form onSubmit={handleReset} className="space-y-5">
                  <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" maxLength="6" className="w-full bg-cream-50 dark:bg-ink-800 border border-cream-200 dark:border-ink-700 rounded-lg py-3.5 px-4 text-sm dark:text-white focus:border-vermilion focus:ring-1 outline-none transition-all tracking-[0.5em] font-bold text-center" />
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password" className="w-full bg-cream-50 dark:bg-ink-800 border border-cream-200 dark:border-ink-700 rounded-lg py-3.5 px-4 text-sm dark:text-white focus:border-vermilion focus:ring-1 outline-none transition-all" />
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm New Password" className="w-full bg-cream-50 dark:bg-ink-800 border border-cream-200 dark:border-ink-700 rounded-lg py-3.5 px-4 text-sm dark:text-white focus:border-vermilion focus:ring-1 outline-none transition-all" />
                  <button type="submit" disabled={loading} className="w-full bg-vermilion text-white font-bold py-4 rounded-lg shadow-lg hover:-translate-y-0.5 transition-all mt-4">
                    {loading ? 'Forging Key...' : 'Reset Password & Login'}
                  </button>
                </form>
                <button onClick={() => setStep(1)} className="mt-4 text-xs text-gray-400 hover:text-white underline w-full text-center">Wrong email? Start over.</button>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
}
