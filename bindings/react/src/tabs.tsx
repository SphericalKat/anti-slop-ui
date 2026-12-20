import type { ReactNode } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

export type TabsProps = Omit<TabsPrimitive.TabsProps, "asChild">;

export function Tabs({ className, children, ...props }: TabsProps) {
  return (
    <TabsPrimitive.Root data-component="tabs" className={className} {...props}>
      {children}
    </TabsPrimitive.Root>
  );
}

export type TabsListProps = Omit<TabsPrimitive.TabsListProps, "asChild" | "children"> & {
  label?: string;
  children?: ReactNode;
};

export function TabsList({ label, className, children, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List data-slot="list" aria-label={label} className={className} {...props}>
      {children}
    </TabsPrimitive.List>
  );
}

export type TabsTriggerProps = Omit<TabsPrimitive.TabsTriggerProps, "asChild" | "children"> & {
  children?: ReactNode;
};

export function TabsTrigger({ className, children, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger data-slot="tab" className={className} {...props}>
      {children}
    </TabsPrimitive.Trigger>
  );
}

export type TabsContentProps = Omit<TabsPrimitive.TabsContentProps, "asChild" | "children"> & {
  children?: ReactNode;
};

export function TabsContent({ className, children, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Content className={className} {...props}>
      {children}
    </TabsPrimitive.Content>
  );
}
