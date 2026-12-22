/**
 * Renders one or more schema.org JSON-LD blocks into the document. `<` is
 * escaped because the data carries text businesses typed: a "</script>" in a
 * description must not end the tag.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  const json = Array.isArray(data)
    ? { '@context': 'https://schema.org', '@graph': data }
    : data
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, '\\u003c') }}
    />
  )
}
