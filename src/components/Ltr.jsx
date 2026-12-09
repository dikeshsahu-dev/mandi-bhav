export default function Ltr({ children, className = '' }) {
  return (
    <bdi dir="ltr" className={`bidi-ltr ${className}`.trim()}>
      {children}
    </bdi>
  )
}
