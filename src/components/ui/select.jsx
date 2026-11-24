import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { Drawer } from "vaul"

const MOBILE_BREAKPOINT = 768

function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(
    () => typeof window !== "undefined" && window.innerWidth < MOBILE_BREAKPOINT
  )
  React.useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])
  return isMobile
}

const SelectMobileContext = React.createContext(null)

/**
 * Reads the <SelectItem> / <SelectValue> declared inside a <Select> so the
 * mobile bottom sheet can list every option without the screens having to
 * declare them a second time.
 */
function collectOptions(node, acc) {
  React.Children.forEach(node, (child) => {
    if (!React.isValidElement(child)) return
    if (child.type === SelectItem) {
      acc.items.push({
        value: child.props.value,
        label: child.props.children,
        disabled: child.props.disabled,
      })
      return
    }
    if (child.type === SelectValue) {
      if (child.props.placeholder) acc.placeholder = child.props.placeholder
      return
    }
    if (child.props && child.props.children) {
      collectOptions(child.props.children, acc)
    }
  })
  return acc
}

/**
 * Select — shadcn/Radix on desktop, native-feeling bottom sheet on mobile.
 * API is unchanged, so every existing screen benefits automatically.
 */
const Select = ({
  value,
  defaultValue,
  onValueChange,
  onOpenChange,
  disabled,
  children,
  ...props
}) => {
  const isMobile = useIsMobile()
  const [open, setOpen] = React.useState(false)
  const collected = collectOptions(children, { items: [], placeholder: undefined })
  const currentValue = value !== undefined ? value : defaultValue

  const handleOpenChange = React.useCallback(
    (next) => {
      setOpen(next)
      if (onOpenChange) onOpenChange(next)
    },
    [onOpenChange]
  )

  // Desktop, or a Select whose options are not declared inline: keep Radix.
  if (!isMobile || collected.items.length === 0) {
    return (
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
        disabled={disabled}
        {...props}
      >
        {children}
      </SelectPrimitive.Root>
    )
  }

  const selected = collected.items.find((item) => item.value === currentValue)

  return (
    <SelectMobileContext.Provider
      value={{
        open,
        setOpen: handleOpenChange,
        value: currentValue,
        onValueChange,
        disabled,
        placeholder: collected.placeholder || "Sélectionner…",
        selectedLabel: selected ? selected.label : null,
      }}
    >
      {children}
      <Drawer.Root open={open} onOpenChange={handleOpenChange}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-[9998] bg-black/40" />
          <Drawer.Content
            className="fixed bottom-0 left-0 right-0 z-[9999] flex flex-col rounded-t-2xl bg-card text-card-foreground outline-none"
            style={{ paddingBottom: "max(env(safe-area-inset-bottom), 8px)" }}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: "60vh" }}>
              {collected.items.map((item, index) => (
                <button
                  key={`${item.value}-${index}`}
                  type="button"
                  disabled={item.disabled}
                  onClick={() => {
                    if (onValueChange) onValueChange(item.value)
                    handleOpenChange(false)
                  }}
                  className="flex w-full items-center justify-between gap-3 border-b border-border px-5 py-4 text-left text-sm last:border-0 active:bg-muted disabled:opacity-50"
                >
                  <span
                    className={
                      item.value === currentValue
                        ? "font-semibold text-primary"
                        : "text-foreground"
                    }
                  >
                    {item.label}
                  </span>
                  {item.value === currentValue && (
                    <Check className="h-4 w-4 shrink-0 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </SelectMobileContext.Provider>
  )
}

const SelectGroup = SelectPrimitive.Group

const SelectValue = (props) => {
  const ctx = React.useContext(SelectMobileContext)
  if (ctx) return null
  return <SelectPrimitive.Value {...props} />
}

const SelectTrigger = React.forwardRef(({ className, children, onClick, ...props }, ref) => {
  const ctx = React.useContext(SelectMobileContext)

  if (ctx) {
    return (
      <button
        ref={ref}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={ctx.open}
        onClick={(event) => {
          if (onClick) onClick(event)
          if (!ctx.disabled) ctx.setOpen(true)
        }}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      >
        <span
          className={cn(
            "truncate text-left",
            ctx.selectedLabel ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {ctx.selectedLabel || ctx.placeholder}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
      </button>
    )
  }

  return (
    <SelectPrimitive.Trigger
      ref={ref}
      onClick={onClick}
      className={cn(
        "flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
})
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const SelectScrollUpButton = React.forwardRef(({ className, ...props }, ref) => {
  const ctx = React.useContext(SelectMobileContext)
  if (ctx) return null
  return (
    <SelectPrimitive.ScrollUpButton
      ref={ref}
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronUp className="h-4 w-4" />
    </SelectPrimitive.ScrollUpButton>
  )
})
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName

const SelectScrollDownButton = React.forwardRef(({ className, ...props }, ref) => {
  const ctx = React.useContext(SelectMobileContext)
  if (ctx) return null
  return (
    <SelectPrimitive.ScrollDownButton
      ref={ref}
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronDown className="h-4 w-4" />
    </SelectPrimitive.ScrollDownButton>
  )
})
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName

const SelectContent = React.forwardRef(
  ({ className, children, position = "popper", ...props }, ref) => {
    const ctx = React.useContext(SelectMobileContext)
    if (ctx) return null

    return (
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          ref={ref}
          className={cn(
            "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
            position === "popper" &&
              "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
            className
          )}
          position={position}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.Viewport
            className={cn(
              "p-1",
              position === "popper" &&
                "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"
            )}
          >
            {children}
          </SelectPrimitive.Viewport>
          <SelectScrollDownButton />
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    )
  }
)
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectLabel = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn("px-2 py-1.5 text-sm font-semibold", className)}
    {...props}
  />
))
SelectLabel.displayName = SelectPrimitive.Label.displayName

const SelectItem = React.forwardRef(({ className, children, ...props }, ref) => {
  const ctx = React.useContext(SelectMobileContext)
  if (ctx) return null

  return (
    <SelectPrimitive.Item
      ref={ref}
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="h-4 w-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
})
SelectItem.displayName = SelectPrimitive.Item.displayName

const SelectSeparator = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn("-mx-1 my-1 h-px bg-muted", className)}
    {...props}
  />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
}