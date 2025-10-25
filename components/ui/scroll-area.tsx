"use client"

import * as React from "react"
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"

import { cn } from "@/lib/utils"

// 为 ScrollArea 组件添加 React.memo 以防止不必要的重渲染
const ScrollArea = React.memo(
  React.forwardRef<
    React.ElementRef<typeof ScrollAreaPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>
  >(({ className, children, ...props }, ref) => (
    <ScrollAreaPrimitive.Root 
      ref={ref} 
      className={cn("relative overflow-hidden", className)} 
      {...props}
    >
      <ScrollAreaPrimitive.Viewport className="h-full w-full rounded-[inherit]">
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )),
  (prevProps, nextProps) => {
    // 更严格的比较函数，避免无限循环
    if (prevProps.className !== nextProps.className) return false;
    
    // 对于children，我们只比较其类型和关键属性，而不是深度比较
    // 这可以防止当children是复杂组件树时导致的无限循环
    if (React.Children.count(prevProps.children) !== React.Children.count(nextProps.children)) {
      return false;
    }
    
    // 检查其他props是否相等
    const prevPropKeys = Object.keys(prevProps);
    const nextPropKeys = Object.keys(nextProps);
    
    if (prevPropKeys.length !== nextPropKeys.length) return false;
    
    for (const key of prevPropKeys) {
      if (key === 'children' || key === 'className') continue;
      if (prevProps[key as keyof typeof prevProps] !== nextProps[key as keyof typeof nextProps]) {
        return false;
      }
    }
    
    return true;
  }
)
ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName

// 为 ScrollBar 组件添加 React.memo 以防止不必要的重渲染
const ScrollBar = React.memo(
  React.forwardRef<
    React.ElementRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
    React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>
  >(({ className, orientation = "vertical", ...props }, ref) => (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      ref={ref}
      orientation={orientation}
      className={cn(
        "flex touch-none select-none transition-colors",
        orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent p-[1px]",
        orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent p-[1px]",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb className="relative flex-1 rounded-full bg-border" />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )),
  (prevProps, nextProps) => {
    // 更严格的比较函数
    return (
      prevProps.className === nextProps.className &&
      prevProps.orientation === nextProps.orientation
    );
  }
)
ScrollBar.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName

export { ScrollArea, ScrollBar }