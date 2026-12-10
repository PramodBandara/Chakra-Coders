import { ViewTransition } from "react";

const enter = {
  "nav-forward": "page-forward",
  "nav-back": "page-back",
  default: "page-default",
};

const exit = {
  "nav-forward": "page-forward",
  "nav-back": "page-back",
  default: "page-default",
};

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={enter} exit={exit} default="none">
      {children}
    </ViewTransition>
  );
}
