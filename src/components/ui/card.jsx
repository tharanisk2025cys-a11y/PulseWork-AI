import { cn } from "@/lib/utils"

function card({
  className,
  size = "default",
  ...props
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/Card mx-auto flex w-full max-w-md flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-[#F3CD97] py-(--card-spacing) text-[#49352B] ring-1 ring-[#E98B50]/40 shadow-lg [--card-spacing:--spacing(4)] has-data-[slot=CardFooter]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({
  className,
  ...props
}) {
  return (
    <div
      data-slot="CardHeader"
      className={cn(
        "group/CardHeader @container/CardHeader grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=CardAction]:grid-cols-[1fr_auto] has-data-[slot=CardDescription]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({
  className,
  ...props
}) {
  return (
    <div
      data-slot="CardTitle"
      className={cn(
        "font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({
  className,
  ...props
}) {
  return (
    <div
      data-slot="CardDescription"
     className={cn("text-sm text-[#755B48]", className)}
      {...props}
    />
  )
}

function CardAction({
  className,
  ...props
}) {
  return (
    <div
      data-slot="CardAction"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({
  className,
  ...props
}) {
  return (
    <div
      data-slot="CardContent"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({
  className,
  ...props
}) {
  return (
    <div
      data-slot="CardFooter"
      className={cn(
        "flex items-center rounded-b-xl border-t border-[#E98B50]/30 bg-[#E98B50]/15 p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  card as Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
