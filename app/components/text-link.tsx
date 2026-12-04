import type { ReactNode } from "react";

type TextLinkProps = {
  href: string;
  children: ReactNode;
};

export default function TextLink({ href, children }: TextLinkProps) {
  return <a className="inline-link" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}
