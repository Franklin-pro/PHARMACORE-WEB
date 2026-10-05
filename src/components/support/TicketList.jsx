import { Inbox } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import TicketRow from './TicketRow';

export default function TicketList({ tickets, emptyMessage, title, description }) {
  return (
    <Card className="border-0 shadow-lg shadow-slate-200/60">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {tickets.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
              <Inbox className="h-5 w-5" />
            </div>
            <p className="font-medium text-slate-900">No tickets yet</p>
            <p className="mt-2 max-w-sm text-sm text-slate-500">{emptyMessage}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <TicketRow key={ticket.id} ticket={ticket} compact />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
