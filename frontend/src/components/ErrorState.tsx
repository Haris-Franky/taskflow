import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function ErrorState({ message, backTo, backLabel }: {
  message: string;
  backTo: string;
  backLabel: string;
}) {
  return (
    <div className="space-y-4">
      <p className="text-destructive">{message}</p>
      <Button variant="outline" asChild><Link to={backTo}>{backLabel}</Link></Button>
    </div>
  );
}