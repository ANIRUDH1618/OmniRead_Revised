import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { checkUserStatus } = useAuth();
  const [message, setMessage] = useState('Completing sign in...');

  useEffect(() => {
    const finishSignIn = async () => {
      const success = searchParams.get('success') === 'true';
      const provider = searchParams.get('provider') || 'provider';
      const errorMessage = searchParams.get('message') || `${provider} sign-in failed.`;

      if (!success) {
        setMessage(errorMessage);
        navigate(`/login?authError=${encodeURIComponent(errorMessage)}`, { replace: true });
        return;
      }

      await checkUserStatus();
      navigate('/dashboard', { replace: true });
    };

    finishSignIn();
  }, [checkUserStatus, navigate, searchParams]);

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-cream-50 dark:bg-ink-900 text-vermilion font-serif font-bold">
      <i className="ri-loader-4-line animate-spin text-4xl mb-4"></i>
      <p>{message}</p>
    </div>
  );
}
