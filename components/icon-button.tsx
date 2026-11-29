import type { ComponentProps } from "react";
import type { KubaiIconComponent } from "kubai-icons-react";

type Props = ComponentProps<"button"> & {
  icon: KubaiIconComponent;
  "aria-label": string;
};

export function IconButton({ icon: Icon, ...props }: Props) {
  return (
    <button type="button" {...props}>
      <Icon size={20} color="currentColor" variant="soft" trigger="none" hover={false} />
    </button>
  );
}
