"use client"

import * as React from "react"
import { DayPicker } from "react-day-picker"
import { Card, CardContent } from "../../components/ui/card"
import { addDays } from "date-fns"
import { cn } from "../../utils/cn"

export function CalendarRange() {
  const [dateRange, setDateRange] = React.useState({
    from: new Date(new Date().getFullYear(), 0, 12),
    to: addDays(new Date(new Date().getFullYear(), 0, 12), 30),
  })

  return (
    <Card className="mx-auto w-fit p-0">
      <CardContent className="p-0">
        <DayPicker
          mode="range"
          defaultMonth={dateRange?.from}
          selected={dateRange}
          onSelect={setDateRange}
          numberOfMonths={2}
          disabled={(date) =>
            date > new Date() || date < new Date("1900-01-01")
          }
          className={cn("p-3")}
        />
      </CardContent>
    </Card>
  )
}
