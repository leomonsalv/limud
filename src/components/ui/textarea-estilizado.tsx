import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from 'cn'

export type TextareaEstilizadoProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export const TextareaEstilizado = forwardRef<HTMLTextAreaElement, TextareaEstilizadoProps>(
  ({ className, disabled, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        disabled={disabled}
        className={cn(
          'w-full min-h-[80px] rounded-lg border border-input bg-background p-3 text-[13px] text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-50 dark:bg-input/20 placeholder:text-muted-foreground',
          className
        )}
        {...props}
      />
    )
  }
)

TextareaEstilizado.displayName = 'TextareaEstilizado'
