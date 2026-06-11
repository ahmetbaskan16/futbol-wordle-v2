import { useLocation } from 'wouter';
import { useEffect } from 'react';

/**
 * Home sayfası Game sayfasına yönlendir
 */
export default function Home() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    setLocation('/game');
  }, [setLocation]);

  return null;
}
