import { useState } from 'react';
import { LifeBuoy, PlusCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  PRIORITY_OPTIONS,
  TICKET_TYPES,
  getPriorityLabel,
  getTitleOptionsByType,
  getTypeLabel,
} from './supportData';

const defaultFormState = {
  description: '',
  type: 'bug',
  priority: 'medium',
  title: 'System Error',
};

export default function TicketForm({ onCreateTicket, isSubmitting = false }) {
  const [formData, setFormData] = useState(defaultFormState);
  const titleOptions = getTitleOptionsByType(formData.type);

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedTitle = formData.title.trim();
    const trimmedDescription = formData.description.trim();

    if (!trimmedTitle || !trimmedDescription) {
      return;
    }

    onCreateTicket({
      title: trimmedTitle,
      description: trimmedDescription,
      type: formData.type,
      priority: formData.priority,
    });

    setFormData(defaultFormState);
  };

  return (
    <Card className="border-0 shadow-lg shadow-slate-200/60">
      <CardHeader className="space-y-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <LifeBuoy className="h-6 w-6" />
        </div>
        <div>
          <CardTitle>Create Support Ticket</CardTitle>
          <CardDescription>
            Log a maintenance issue or share a product improvement request with the support team.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Request type</label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData((current) => ({
                    ...current,
                    type: value,
                    title: getTitleOptionsByType(value)[0]?.value || '',
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {TICKET_TYPES.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="ticket-title">
                Ticket title
              </label>
              <Select
                value={formData.title}
                onValueChange={(value) => setFormData((current) => ({ ...current, title: value }))}
              >
                <SelectTrigger id="ticket-title">
                  <SelectValue placeholder="Select title" />
                </SelectTrigger>
                <SelectContent>
                  {titleOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Priority</label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData((current) => ({ ...current, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              New ticket will be created as <span className="font-semibold">{getTypeLabel(formData.type)}</span>{' '}
              with title <span className="font-semibold">{formData.title}</span>.
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="ticket-description">
              Description
            </label>
            <Textarea
              id="ticket-description"
              className="min-h-[140px]"
              placeholder="Share steps to reproduce, expected behavior, or the workflow improvement you need."
              value={formData.description}
              onChange={(event) =>
                setFormData((current) => ({ ...current, description: event.target.value }))
              }
            />
          </div>

          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            Priority set to <span className="font-semibold">{getPriorityLabel(formData.priority)}</span>.
          </div>

          <Button className="w-full sm:w-auto" type="submit" disabled={isSubmitting}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {isSubmitting ? 'Submitting...' : 'Submit ticket'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
