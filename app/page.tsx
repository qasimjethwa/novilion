import { KioskLayout } from '@/components/kiosk/KioskLayout';
import { TriageChat } from '@/components/kiosk/TriageChat';

export default function HomePage() {
  return (
    <KioskLayout>
      <TriageChat />
    </KioskLayout>
  );
}
