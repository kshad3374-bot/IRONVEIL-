import { Suspense } from 'react';
import { BatchPortalView } from '@/components/BatchPortalView';

export default function BatchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm uppercase tracking-widest text-on-surface-variant">
          Loading Batch Verification Portal...
        </div>
      }
    >
      <BatchPortalView />
    </Suspense>
  );
}
