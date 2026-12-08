import Markdown from "react-markdown";
export function FormattedText({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <div className={"formatted-content " + className}>
      <Markdown
        skipHtml
        allowedElements={[
          "p",
          "strong",
          "em",
          "h1",
          "h2",
          "h3",
          "h4",
          "ul",
          "ol",
          "li",
          "blockquote",
          "a",
          "br",
          "hr",
        ]}
        unwrapDisallowed
        components={{
          h1: ({ children }) => <h3>{children}</h3>,
          h2: ({ children }) => <h3>{children}</h3>,
          h4: ({ children }) => <h4>{children}</h4>,
        }}
        urlTransform={(url) =>
          /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(url) ? url : ""
        }
      >
        {children}
      </Markdown>
    </div>
  );
}
