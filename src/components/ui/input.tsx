import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        {...props}
        className={cn(
          "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
          "focus:outline-none focus:border-2 focus:border-primary",
          className
        )}
      />
    );
  }
);

Input.displayName = "Input";
export { Input };
