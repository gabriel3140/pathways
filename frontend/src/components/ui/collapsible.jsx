"use client"

import { createContext, useContext, useState } from "react"

const CollapsibleContext = createContext({
  isOpen: false,
  toggle: () => {},
})

export function Collapsible({ children, open, onOpenChange, ...props }) {
  const [isOpen, setIsOpen] = useState(open || false)

  const toggle = () => {
    const newState = !isOpen
    setIsOpen(newState)
    if (onOpenChange) {
      onOpenChange(newState)
    }
  }

  return (
    <CollapsibleContext.Provider value={{ isOpen, toggle }}>
      <div {...props}>{children}</div>
    </CollapsibleContext.Provider>
  )
}

export function CollapsibleTrigger({ children, asChild, onClick, ...props }) {
  const { toggle } = useContext(CollapsibleContext)

  const handleClick = (e) => {
    toggle()
    if (onClick) {
      onClick(e)
    }
  }

  if (asChild) {
    // Clone the child element and add the click handler
    const child = children
    return (
      <div onClick={handleClick} {...props}>
        {child}
      </div>
    )
  }

  return (
    <button onClick={handleClick} {...props}>
      {children}
    </button>
  )
}

export function CollapsibleContent({ children, className = "", ...props }) {
  const { isOpen } = useContext(CollapsibleContext)

  if (!isOpen) {
    return null
  }

  return (
    <div className={`overflow-hidden transition-all duration-200 ease-in-out ${className}`} {...props}>
      {children}
    </div>
  )
}
