const SURFACE_VARIANTS = {
  default:
    "rounded-2xl border border-slate-200/70 bg-white/85 p-6 shadow-sm backdrop-blur-md",
  flat: "rounded-2xl border border-slate-200/70 bg-white/70 p-5 shadow-sm",
  subtle: "rounded-2xl border border-slate-200/70 bg-slate-50 p-5",
};

export default function Surface({
  as: Tag = "section",
  variant = "default",
  className = "",
  children,
  ...props
}) {
  return (
    <Tag className={`${SURFACE_VARIANTS[variant] ?? SURFACE_VARIANTS.default} ${className}`} {...props}>
      {children}
    </Tag>
  );
}