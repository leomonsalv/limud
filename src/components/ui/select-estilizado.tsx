import { forwardRef, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from 'cn'

export type SelectEstilizadoProps = SelectHTMLAttributes<HTMLSelectElement>

export const SelectEstilizado = forwardRef<HTMLSelectElement, SelectEstilizadoProps>(
  ({ className, children, disabled, ...props }, ref) => {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          disabled={disabled}
          className={cn(
            'h-9 w-full appearance-none rounded-lg border border-input bg-background px-3 py-1.5 pr-8 text-[13px] text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-50 dark:bg-input/20',
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
      </div>
    )
  }
)

SelectEstilizado.displayName = 'SelectEstilizado'
