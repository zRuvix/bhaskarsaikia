import { siteConfig } from "../config";
import type { ComponentProps } from "react";
import type { KubaiIconComponent } from "kubai-icons-react";

type Props = ComponentProps<"button"> & {
  icon: KubaiIconComponent;
  "aria-label": string;
};

export function IconButton({ icon: Icon, ...props }: Props) {
  return (
    <button type="button" {...props}>
      <Icon {...siteConfig.icons} trigger="parent" />
    </button>
  );
}

