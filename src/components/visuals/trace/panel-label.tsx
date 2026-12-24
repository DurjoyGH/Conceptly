export function PanelLabel({ children, id }: { children?: string; id?: string }) {
  return children ? (
    <p id={id} className="mb-1.5 text-sm font-medium text-muted">
      {children}
    </p>
  ) : null;
}
