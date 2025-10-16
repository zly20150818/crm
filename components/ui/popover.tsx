"use client"

import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"

import { cn } from "@/lib/utils"

const Popover = PopoverPrimitive.Root

const PopoverTrigger = PopoverPrimitive.Trigger

// 为 PopoverContent 组件添加 React.memo 以防止不必要的重渲染
const PopoverContent = React.memo(
  React.forwardRef<
    React.ElementRef<typeof PopoverPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
  >(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )),
  (prevProps, nextProps) => {
    // 更严格的比较函数，避免无限循环
    // 只比较基本属性，避免深度比较复杂对象
    if (prevProps.className !== nextProps.className) return false;
    if (prevProps.align !== nextProps.align) return false;
    if (prevProps.sideOffset !== nextProps.sideOffset) return false;
    
    // 对于children，我们只比较其数量，而不是深度比较
    if (React.Children.count(prevProps.children) !== React.Children.count(nextProps.children)) {
      return false;
    }
    
    // 检查其他props是否相等
    const prevPropKeys = Object.keys(prevProps);
    const nextPropKeys = Object.keys(nextProps);
    
    if (prevPropKeys.length !== nextPropKeys.length) return false;
    
    for (const key of prevPropKeys) {
      if (key === 'children' || key === 'className' || key === 'align' || key === 'sideOffset') continue;
      if (prevProps[key as keyof typeof prevProps] !== nextProps[key as keyof typeof nextProps]) {
        return false;
      }
    }
    
    return true;
  }
)
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export { Popover, PopoverTrigger, PopoverContent }