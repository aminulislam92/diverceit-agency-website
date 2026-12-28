"use client";

export const PrintButton = ({ children }: { children: string }) => (
  <button type="button" onClick={() => window.print()} className="btn-red min-h-11 text-base">{children}</button>
);
