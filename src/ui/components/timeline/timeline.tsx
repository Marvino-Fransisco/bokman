import { forwardRef } from "react";
import { cn } from "../../util";

import type { TimelineProps } from "./type";

export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(
  ({ events, empty = "No events", className, ...props }, ref) => {
    return (
      <ol ref={ref} className={cn("space-y-4 border-s border-border ps-4", className)} {...props}>
        {events.map((event) => (
          <li key={event.id}>
            <time className="text-xs text-muted" dateTime={event.date}>
              {event.date}
            </time>
            <div className="font-medium">{event.title}</div>
            {event.description}
          </li>
        ))}
        {!events.length && <li>{empty}</li>}
      </ol>
    );
  },
);
Timeline.displayName = "Timeline";
