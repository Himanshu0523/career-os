import PageHeader from "../core/PageHeader";

export default function Header({
  backTo,
  backLabel = "Back",
  eyebrow,
  title,
  description,
  actions,
  children,
  className = "",
}) {
  const hasHeader = Boolean(
    backTo || eyebrow || title || description || actions
  );

  return (
    <div className={`mb-8 ${className}`}>
      {hasHeader && (
        <PageHeader
          backTo={backTo}
          backLabel={backLabel}
          eyebrow={eyebrow}
          title={title}
          description={description}
          actions={actions}
        />
      )}

      {children}
    </div>
  );
}