import { Suspense } from 'react';
import SecretSantaApp from '../components/SecretSantaApp';

export default function Home() {
  return (
    <Suspense fallback={null}>
      <SecretSantaApp />
    </Suspense>
  );
}
