import "./tools.css";
export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="vt n-wrap">{children}</div>;
}
